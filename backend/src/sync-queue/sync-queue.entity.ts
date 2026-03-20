import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class SyncQueueItem {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    type: string; // e.g. 'client', 'assessment', 'valuation', 'field-report'

    @Column({ type: 'text' })
    payload: string; // JSON stringified data

    @Column({ default: 'pending' })
    status: string; // 'pending' | 'synced' | 'failed'

    @Column({ nullable: true })
    errorMessage: string;

    @Column({ nullable: true })
    syncedAt: Date;

    @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
    createdAt: Date;
}
