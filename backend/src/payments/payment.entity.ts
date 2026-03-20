import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../users/user.entity';
import { Branch } from '../branches/branch.entity';

@Entity('payments')
export class Payment {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    loanType: string; // 'individual' | 'group'

    @Column()
    loanId: number;

    @Column()
    clientOrGroupName: string;

    @Column({ type: 'decimal', precision: 15, scale: 2 })
    amount: number;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    paymentDate: Date;

    @Column({ nullable: true })
    receiptUrl: string;

    @ManyToOne(() => User)
    @JoinColumn({ name: 'recorded_by_id' })
    recordedBy: User;

    @Column()
    recorded_by_id: number;

    @ManyToOne(() => Branch)
    @JoinColumn({ name: 'branch_id' })
    branch: Branch;

    @Column()
    branch_id: number;
}
