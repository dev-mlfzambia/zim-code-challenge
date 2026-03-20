import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne } from 'typeorm';
import { Branch } from '../branches/branch.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column()
  role: string; // admin | loan_officer | branch_manager

  @ManyToOne(() => Branch)
  branch: Branch;

  @Column({nullable: true})
  branch_id: number;

  @Column({ default: 'pending' })
  status: string; // pending | approved | rejected

  @CreateDateColumn()
  created_at: Date;
}
