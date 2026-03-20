import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from './payment.entity';
import { LoanApplication } from '../loan-application/loan-application.entity';
import { GroupLoanApplication } from '../group-loan-application/group-loan-application.entity';
import * as xlsx from 'xlsx';

@Injectable()
export class PaymentsService {
    constructor(
        @InjectRepository(Payment)
        private paymentsRepository: Repository<Payment>,
        @InjectRepository(LoanApplication)
        private loanApplicationRepository: Repository<LoanApplication>,
        @InjectRepository(GroupLoanApplication)
        private groupLoanRepository: Repository<GroupLoanApplication>
    ) { }

    async recordPayment(paymentData: any, user: any) {
        const { loanType, loanId, amount, receiptUrl } = paymentData;

        if (!loanType || !loanId || !amount || amount <= 0) {
            throw new BadRequestException('Invalid payment details. Must include loanType, loanId, and amount > 0.');
        }

        const numericAmount = Number(amount);
        let clientOrGroupName = '';
        let branchId = user.branch_id;

        if (loanType === 'individual') {
            const loan = await this.loanApplicationRepository.findOne({ where: { id: loanId } });
            if (!loan) throw new NotFoundException('Individual loan not found.');

            // Set initial balance if it's 0 and there's a loanAmountWithInterest
            if (Number(loan.balance) === 0 && Number(loan.amountPaid) === 0 && Number(loan.loanAmountWithInterest) > 0) {
                loan.balance = Number(loan.loanAmountWithInterest);
            }

            loan.amountPaid = Number(loan.amountPaid || 0) + numericAmount;
            loan.balance = Math.max(0, Number(loan.balance) - numericAmount);

            await this.loanApplicationRepository.save(loan);
            clientOrGroupName = loan.name;
            branchId = loan.branch_id || branchId;
        } else if (loanType === 'group') {
            const groupLoan = await this.groupLoanRepository.findOne({ where: { id: loanId } });
            if (!groupLoan) throw new NotFoundException('Group loan not found.');

            // Calculate total expected from members if balance is not set
            if (Number(groupLoan.balance) === 0 && Number(groupLoan.amountPaid) === 0) {
                let totalExpected = 0;
                try {
                    const members = JSON.parse(groupLoan.membersJson || '[]');
                    members.forEach(m => {
                        totalExpected += Number(m.loanPlusInterest || 0);
                    });
                } catch (e) { }
                groupLoan.balance = totalExpected;
            }

            groupLoan.amountPaid = Number(groupLoan.amountPaid || 0) + numericAmount;
            groupLoan.balance = Math.max(0, Number(groupLoan.balance) - numericAmount);

            await this.groupLoanRepository.save(groupLoan);
            clientOrGroupName = groupLoan.groupName;
            branchId = groupLoan.branch_id || branchId;
        } else {
            throw new BadRequestException('Invalid loanType. Must be "individual" or "group".');
        }

        const newPayment = this.paymentsRepository.create({
            loanType,
            loanId,
            clientOrGroupName,
            amount: numericAmount,
            receiptUrl: receiptUrl || null,
            recorded_by_id: user.id,
            branch_id: branchId
        });

        return this.paymentsRepository.save(newPayment);
    }

    async getArrears(branchId: number) {
        const individualLoans = await this.loanApplicationRepository.find({
            where: { branch_id: branchId, status: 'approved' },
            relations: ['createdBy']
        });

        const activeIndividualStragglers = individualLoans.filter(loan => {
            // Check if it's an active loan with a balance, or if balance wasn't initialized yet
            const bal = Number(loan.balance) || 0;
            const expected = Number(loan.loanAmountWithInterest) || 0;
            if (bal > 0) return true;
            if (bal === 0 && Number(loan.amountPaid) === 0 && expected > 0) return true; // not initialized
            return false;
        }).map(loan => ({
            id: loan.id,
            type: 'individual',
            name: loan.name,
            officerName: loan.createdBy?.name || 'Unknown',
            totalAmount: Number(loan.loanAmountWithInterest) || 0,
            amountPaid: Number(loan.amountPaid) || 0,
            balance: (Number(loan.balance) === 0 && Number(loan.amountPaid) === 0) ? Number(loan.loanAmountWithInterest) : Number(loan.balance)
        }));

        const groupLoans = await this.groupLoanRepository.find({
            where: { branch_id: branchId, status: 'approved' },
            relations: ['createdBy']
        });

        const activeGroupStragglers = groupLoans.filter(loan => {
            let expected = 0;
            try {
                const members = JSON.parse(loan.membersJson || '[]');
                members.forEach(m => { expected += Number(m.loanPlusInterest || 0); });
            } catch (e) { }

            const bal = Number(loan.balance) || 0;
            if (bal > 0) return true;
            if (bal === 0 && Number(loan.amountPaid) === 0 && expected > 0) return true;
            return false;
        }).map(loan => {
            let expected = 0;
            try {
                const members = JSON.parse(loan.membersJson || '[]');
                members.forEach(m => { expected += Number(m.loanPlusInterest || 0); });
            } catch (e) { }
            return {
                id: loan.id,
                type: 'group',
                name: loan.groupName,
                officerName: loan.createdBy?.name || 'Unknown',
                totalAmount: expected,
                amountPaid: Number(loan.amountPaid) || 0,
                balance: (Number(loan.balance) === 0 && Number(loan.amountPaid) === 0) ? expected : Number(loan.balance)
            };
        });

        return [...activeIndividualStragglers, ...activeGroupStragglers];
    }

    async processBulkUpload(file: Express.Multer.File, user: any) {
        if (!file) throw new BadRequestException('No file uploaded.');

        let rows: any[] = [];
        try {
            const workbook = xlsx.read(file.buffer, { type: 'buffer' });
            const sheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[sheetName];
            rows = xlsx.utils.sheet_to_json(worksheet) as any[];
        } catch (error) {
            throw new BadRequestException('Failed to parse Excel file. Ensure it is a valid .xlsx or .csv format.');
        }

        let successful = 0;
        const failed: string[] = [];

        // Pre-fetch all active loans for the user's branch
        const branchId = user.branch_id;
        const individualLoans = await this.loanApplicationRepository.find({ where: { branch_id: branchId, status: 'approved' } });
        const groupLoans = await this.groupLoanRepository.find({ where: { branch_id: branchId, status: 'approved' } });

        for (const row of rows) {
            // Flexible keys for Name and Amount
            // Look for keys like 'Client', 'Name', 'Group', 'Identifier'
            const identifierKey = Object.keys(row).find(k => /name|client|group|identifier/i.test(k));
            const amountKey = Object.keys(row).find(k => /amount|paid|payment/i.test(k));

            if (!identifierKey || !amountKey) {
                failed.push(`Row missing Identifier or Amount columns. Included columns: ${Object.keys(row).join(', ')}`);
                continue;
            }

            const identifier = String(row[identifierKey]).trim();
            const amountStr = String(row[amountKey]).replace(/[^0-9.]/g, '');
            const amount = parseFloat(amountStr);

            if (!identifier || isNaN(amount) || amount <= 0) {
                failed.push(`Invalid data for identifier: ${identifier} (Amount: ${row[amountKey]})`);
                continue;
            }

            // Find matching loan (ignore case)
            let matchedLoanId: number | null = null;
            let loanType = '';

            const indMatch = individualLoans.find(l => l.name?.toLowerCase() === identifier.toLowerCase());
            if (indMatch) {
                matchedLoanId = indMatch.id;
                loanType = 'individual';
            } else {
                const grpMatch = groupLoans.find(l => l.groupName?.toLowerCase() === identifier.toLowerCase());
                if (grpMatch) {
                    matchedLoanId = grpMatch.id;
                    loanType = 'group';
                }
            }

            if (!matchedLoanId) {
                failed.push(`Could not find an approved active loan for client/group: ${identifier}`);
                continue;
            }

            try {
                // Reuse existing recordPayment logic
                await this.recordPayment({
                    loanType,
                    loanId: matchedLoanId,
                    amount,
                    receiptUrl: null
                }, user);
                successful++;
            } catch (err) {
                failed.push(`Failed to record payment for ${identifier}: ${err.message}`);
            }
        }

        return {
            message: `Processed ${rows.length} rows.`,
            successful,
            failed,
            totalRows: rows.length
        };
    }
}
