import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LoanUtilisationCheck } from './loan-utilisation.entity';
import { Role } from '../auth/enums/role.enum';

@Injectable()
export class LoanUtilisationService {
    constructor(
        @InjectRepository(LoanUtilisationCheck)
        private repo: Repository<LoanUtilisationCheck>,
    ) { }

    create(data: any, user: any) {
        const check = {
            ...data,
            created_by_id: user.userId,
            branch_id: user.branch_id,
        };
        return this.repo.save(check);
    }

    findAll(user: any) {
        const where: any = {};
        if (user.role === Role.BranchManager) {
            where.branch_id = user.branch_id;
        } else if (user.role === Role.LoanOfficer) {
            where.created_by_id = user.userId;
        } else if (user.role !== Role.Admin) {
            return [];
        }
        return this.repo.find({ where, order: { createdAt: 'DESC' } });
    }

    async findOne(id: number, user: any) {
        const check = await this.repo.findOne({ where: { id } });
        if (!check) {
            return null;
        }
        if (user.role === Role.Admin) {
            return check;
        }
        if (user.role === Role.BranchManager && check.branch_id === user.branch_id) {
            return check;
        }
        if (user.role === Role.LoanOfficer && check.created_by_id === user.userId) {
            return check;
        }
        throw new UnauthorizedException();
    }
}
