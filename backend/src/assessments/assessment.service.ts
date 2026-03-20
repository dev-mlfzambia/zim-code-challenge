import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Assessment } from './assessment.entity';
import { User } from '../users/user.entity';
import { Role } from '../auth/enums/role.enum';

@Injectable()
export class AssessmentService {

    constructor(
        @InjectRepository(Assessment)
        private repo: Repository<Assessment>,
    ) { }

    create(data: any, user: any) {
        const assessment = {
            ...data,
            created_by_id: user.userId,
            branch_id: user.branch_id,
        }
        return this.repo.save(assessment);
    }

    findByClient(clientId: number, user: any) {
        if (user.role === Role.Admin) {
            return this.repo.find({ where: { clientId } });
        }
        if (user.role === Role.BranchManager) {
            return this.repo.find({ where: { clientId, branch_id: user.branch_id } });
        }
        if (user.role === Role.LoanOfficer) {
            return this.repo.find({ where: { clientId, created_by_id: user.userId } });
        }
        return [];
    }
}
