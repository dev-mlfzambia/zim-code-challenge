import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../users/user.entity';
import { Branch } from '../branches/branch.entity';

@Entity('loan_utilisation_checks')
export class LoanUtilisationCheck {
    @PrimaryGeneratedColumn()
    id: number;

    // Client & Group Info
    @Column() clientName: string;
    @Column({ nullable: true }) groupName: string;
    @Column({ nullable: true }) centreName: string;
    @Column({ nullable: true }) location: string;
    @Column({ nullable: true }) typeOfBusiness: string;
    @Column({ nullable: true }) areaOfOperation: string;
    @Column({ nullable: true }) businessCycle: string;
    @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true }) amountBorrowed: number;
    @Column({ nullable: true }) usedForBusiness: string; // yes / no

    // Financial Snapshot
    @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true }) ecocashBalance: number;
    @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true }) cashAtHand: number;
    @Column({ nullable: true }) customersSellingTo: string;
    @Column({ nullable: true }) salesToDate: string;
    @Column({ nullable: true }) nextRepaymentDate: string;

    // LTO Section
    @Column({ nullable: true }) ltoOfficerName: string;
    @Column({ type: 'text', nullable: true }) ltoComments: string;

    // Signatures & Dates
    @Column({ nullable: true }) clientSignatureDate: string;
    @Column({ nullable: true }) ltoSignatureDate: string;

    @Column({ type: 'text', nullable: true }) signaturesJson: string;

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
