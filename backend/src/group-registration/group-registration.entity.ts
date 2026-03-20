import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../users/user.entity';
import { Branch } from '../branches/branch.entity';

@Entity('group_registrations')
export class GroupRegistration {
    @PrimaryGeneratedColumn()
    id: number;

    // Part 1 — Group Info
    @Column() groupName: string;
    @Column({ nullable: true }) groupLocation: string;
    @Column({ nullable: true }) date: string;
    @Column({ nullable: true }) centre: string;

    // Member Details — stored as JSON array
    // Each item: { name, age, business, loanRequested }
    @Column({ type: 'text' })
    membersJson: string;

    // Bottom section
    @Column({ nullable: true }) loanOfficer: string;
    @Column({ type: 'decimal', precision: 15, scale: 2, nullable: true })
    agreedSavingsContribution: number;

    @Column({ type: 'text', nullable: true })
    signaturesJson: string;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    createdAt: Date;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'created_by_id' })
    createdBy: User;

    @Column()
    created_by_id: number;

    @ManyToOne(() => Branch)
    @JoinColumn({ name: 'branch_id' })
    branch: Branch;

    @Column({ nullable: true })
    branch_id: number;
}
