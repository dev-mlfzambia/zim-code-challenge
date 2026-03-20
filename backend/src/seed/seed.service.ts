import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/user.entity';
import { Branch } from '../branches/branch.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

@Injectable()
export class SeedService {
    constructor(
        @InjectRepository(User) private userRepo: Repository<User>,
        @InjectRepository(Branch) private branchRepo: Repository<Branch>,
    ) {}

    async seedAdmin() {
        const adminExists = await this.userRepo.findOne({ where: { email: 'admin@microloan.co.zw' } });
        if (adminExists) {
            // Update password to ensure it matches
            const salt = await bcrypt.genSalt();
            const password = await bcrypt.hash('password', salt);
            adminExists.password = password;
            adminExists.status = 'approved';
            await this.userRepo.save(adminExists);
            return { message: 'Admin user password reset successfully.' };
        }

        const salt = await bcrypt.genSalt();
        const password = await bcrypt.hash('password', salt);

        const admin = this.userRepo.create({
            name: 'Admin User',
            email: 'admin@microloan.co.zw',
            password,
            role: 'admin',
            status: 'approved',
        });

        await this.userRepo.save(admin);

        return { message: 'Admin user created successfully.' };
    }

    async seedBranches() {
        const names = ['Showground', 'Bindura', 'Chiweshe'];
        const results: string[] = [];
        for (const name of names) {
            const exists = await this.branchRepo.findOne({ where: { name } });
            if (!exists) {
                await this.branchRepo.save({ name, status: 'active' });
                results.push(`Created: ${name}`);
            } else {
                results.push(`Already exists: ${name}`);
            }
        }
        return { message: 'Branch seeding complete.', results };
    }
}
