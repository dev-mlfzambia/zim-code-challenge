import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/user.entity';
import { Repository } from 'typeorm';
import { Role } from '../auth/enums/role.enum';
import { GroupRegistration } from '../group-registration/group-registration.entity';
import { LoanApplication } from '../loan-application/loan-application.entity';
import { Client } from '../clients/client.entity';
import { GroupLoanApplication } from '../group-loan-application/group-loan-application.entity';

@Injectable()
export class DashboardService {
    constructor(
        @InjectRepository(User) private userRepo: Repository<User>,
        @InjectRepository(GroupRegistration) private groupRepo: Repository<GroupRegistration>,
        @InjectRepository(LoanApplication) private loanRepo: Repository<LoanApplication>,
        @InjectRepository(Client) private clientRepo: Repository<Client>,
        @InjectRepository(GroupLoanApplication) private groupLoanRepo: Repository<GroupLoanApplication>,
    ) {}

    async getBranchStats(branchId: number) {
        const totalGroups = await this.groupRepo.count({ where: { branch_id: branchId } });
        const totalClients = await this.clientRepo.count({ where: { branch_id: branchId } });
        const activeLoans = await this.loanRepo.count({ where: { branch_id: branchId, status: 'approved' } });
        const pendingApprovals = await this.loanRepo.count({ where: { branch_id: branchId, status: 'pending' } });

        return { totalGroups, totalClients, activeLoans, pendingApprovals };
    }

    async getBranchGroups(branchId: number) {
        return this.groupRepo.find({ where: { branch_id: branchId }, relations: ['createdBy'] });
    }

    async getBranchLoanOfficers(branchId: number) {
        return this.userRepo.find({ where: { branch_id: branchId, role: Role.LoanOfficer } });
    }

    async getBranchPendingLoans(branchId: number) {
        const individualLoans = await this.loanRepo.find({ where: { branch_id: branchId, status: 'pending' } });
        const groupLoans = await this.groupLoanRepo.find({ where: { branch_id: branchId, status: 'pending' } });
        return [...individualLoans, ...groupLoans];
    }
}
