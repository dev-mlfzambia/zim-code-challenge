import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BusinessValuation } from './valuation.entity';
import { Role } from '../auth/enums/role.enum';

@Injectable()
export class ValuationService {
    constructor(
        @InjectRepository(BusinessValuation)
        private repo: Repository<BusinessValuation>,
    ) { }

    create(data: any, user: any) {
        const valuation = {
            ...data,
            created_by_id: user.userId,
            branch_id: user.branch_id,
        };
        return this.repo.save(valuation);
    }

    findByClient(clientId: number, user: any) {
        const where: any = { clientId };
        if (user.role === Role.BranchManager) {
            where.branch_id = user.branch_id;
        } else if (user.role === Role.LoanOfficer) {
            where.created_by_id = user.userId;
        } else if (user.role !== Role.Admin) {
            return [];
        }
        return this.repo.find({ where });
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
}
