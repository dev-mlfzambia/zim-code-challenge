import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Client } from '../clients/client.entity';
import { User } from '../users/user.entity';
import { Branch } from '../branches/branch.entity';

@Entity('business_valuations')
export class BusinessValuation {
    @PrimaryGeneratedColumn()
    id: number;

    @ManyToOne(() => Client)
    @JoinColumn({ name: 'clientId' })
    client: Client;

    @Column()
    clientId: number;

    // Business Info
    @Column()
    businessName: string;

    @Column()
    businessType: string;

    // Assets
    @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
    totalAssets: number;

    // Liabilities
    @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
    totalLiabilities: number;

    // Monthly Income
    @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
    monthlyRevenue: number;

    @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
    monthlyExpenses: number;

    // Loan request details
    @Column({ type: 'decimal', precision: 15, scale: 2, default: 0 })
    requestedLoanAmount: number;

    @Column({ nullable: true })
    loanPurpose: string;

    @Column({ nullable: true })
    notes: string;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    createdAt: Date;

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
