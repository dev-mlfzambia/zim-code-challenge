import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../users/user.entity';
import { Branch } from '../branches/branch.entity';

@Entity('group_loan_applications')
export class GroupLoanApplication {
    @PrimaryGeneratedColumn()
    id: number;

    // Header
    @Column({ nullable: true }) groupName: string;
    @Column({ nullable: true }) centreName: string;
    @Column({ nullable: true }) proposedDisbursementDate: string;

    // Member rows — stored as JSON array
    // Each: { name, memberRef, previousLoanAmount, vulnerable, noOfDependants,
    //         noOfOrphans, ecocashNo, clientLC, savingBalance, purposeOfLoan,
    //         loanAmountAgreed, noOfInstallments, interestRate, loanInterest,
    //         loanPlusInterest, repaymentInstallment, expectedSavingsInstallment }
    @Column({ type: 'text' }) membersJson: string;

    // Track total amount paid and balance for the entire group
    @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) amountPaid: number;
    @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) balance: number;
    // Approval Signatures
    @Column({ nullable: true }) centreChair: string;
    @Column({ nullable: true }) centreSecretary: string;
    @Column({ nullable: true }) centreTreasurer: string;
    @Column({ nullable: true }) branchManager: string;
    @Column({ nullable: true }) loanOfficer: string;
    @Column({ nullable: true }) regionalManager: string;

    // Approval dates (one per approver)
    @Column({ nullable: true }) centreChairDate: string;
    @Column({ nullable: true }) centreSecretaryDate: string;
    @Column({ nullable: true }) centreTreasurerDate: string;
    @Column({ nullable: true }) branchManagerDate: string;
    @Column({ nullable: true }) loanOfficerDate: string;
    @Column({ nullable: true }) regionalManagerDate: string;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    createdAt: Date;

    // Signatures from approvers (stored as base64 JSON)
    @Column({ type: 'text', nullable: true }) signaturesJson: string;

    @Column({ default: 'pending' })
    status: string; // pending | approved | rejected

    @ManyToOne(() => User)
    @JoinColumn({ name: 'created_by_id' })
    createdBy: User;

    @Column({ nullable: true })
    created_by_id: number;

    @ManyToOne(() => Branch, { nullable: true })
    @JoinColumn({ name: 'branch_id' })
    branch: Branch;

    @Column({ nullable: true })
    branch_id: number;
}
