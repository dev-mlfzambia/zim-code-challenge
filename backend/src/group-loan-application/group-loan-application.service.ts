import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GroupLoanApplication } from './group-loan-application.entity';
import { Role } from '../auth/enums/role.enum';

@Injectable()
export class GroupLoanApplicationService {
    constructor(
        @InjectRepository(GroupLoanApplication)
        private repo: Repository<GroupLoanApplication>,
    ) { }

    create(data: any, user: any) {
        const application = {
            ...data,
            created_by_id: user.userId,
            branch_id: user.branch_id,
        };
        return this.repo.save(application);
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
        const application = await this.repo.findOne({ where: { id } });
        if (!application) {
            return null;
        }
        if (user.role === Role.Admin) {
            return application;
        }
        if (user.role === Role.BranchManager && application.branch_id === user.branch_id) {
            return application;
        }
        if (user.role === Role.LoanOfficer && application.created_by_id === user.userId) {
            return application;
        }
        throw new UnauthorizedException();
    }

    async updateStatus(id: number, status: string) {
        const application = await this.repo.findOne({ where: { id } });
        if (!application) {
            return null;
        }
        application.status = status;
        return this.repo.save(application);
    }
}
