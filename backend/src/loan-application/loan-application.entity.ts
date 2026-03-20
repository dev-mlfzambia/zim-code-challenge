import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../users/user.entity';
import { Branch } from '../branches/branch.entity';

@Entity('loan_applications')
export class LoanApplication {
    @PrimaryGeneratedColumn()
    id: number;

    // Client type
    @Column({ default: 'new' }) clientType: string; // new | returning | previous_loan

    // Personal Details
    @Column() name: string;
    @Column({ nullable: true }) address: string;
    @Column({ nullable: true }) centreName: string;
    @Column({ nullable: true }) groupName: string;
    @Column({ nullable: true }) loanCycle: string;
    @Column({ nullable: true }) noOfOrphans: string;
    @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true }) savingBalance: number;
    @Column({ nullable: true }) phoneNo: string;
    @Column({ nullable: true }) dateOfBirth: string;
    @Column({ nullable: true }) businessAddress: string;
    @Column({ nullable: true }) memberRefNo: string;
    @Column({ nullable: true }) vulnerable: string; // Yes / No

    // Business Plan — 10 questions stored as JSON
    // { q1, q2, q3, q4, q5, q6, q7, q8, q9, q10 }
    @Column({ type: 'text', nullable: true }) businessPlanAnswersJson: string;

    // Loan Details Agreed After Negotiation
    @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true }) loanAmountAgreed: number;
    @Column({ nullable: true }) interestRate: string;
    @Column({ nullable: true }) repaymentPeriod: string;
    @Column({ nullable: true }) noOfInstallments: string;
    @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true }) interestAmount: number;
    @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true }) loanAmountWithInterest: number;

    @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) amountPaid: number;
    @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 }) balance: number;
    // Recommended by (JSON array of { position, name })
    @Column({ type: 'text', nullable: true }) recommendedByJson: string;

    @Column({ nullable: true }) signedDate: string;

    // Signatures from recommenders + client (stored as base64 JSON)
    @Column({ type: 'text', nullable: true }) signaturesJson: string;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    createdAt: Date;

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
