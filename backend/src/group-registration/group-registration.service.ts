import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { GroupRegistration } from './group-registration.entity';
import { Role } from '../auth/enums/role.enum';
import { Client } from '../clients/client.entity';

@Injectable()
export class GroupRegistrationService {
    constructor(
        @InjectRepository(GroupRegistration)
        private repo: Repository<GroupRegistration>,
        @InjectRepository(Client)
        private clientRepo: Repository<Client>,
    ) { }

    async create(data: any, user: any) {
        const registration = {
            ...data,
            created_by_id: user.userId,
            branch_id: user.branch_id,
        };
        const savedGroup = await this.repo.save(registration);

        try {
            if (data.membersJson) {
                const members = JSON.parse(data.membersJson);
                const clientEntities = members.map(m => this.clientRepo.create({
                    name: m.name,
                    idNumber: m.idNumber || '',
                    phone: m.phone || '',
                    address: m.address || '',
                    groupName: data.groupName,
                    created_by_id: user.userId,
                    branch_id: user.branch_id
                }));
                if (clientEntities.length > 0) {
                    await this.clientRepo.save(clientEntities);
                }
            }
        } catch {
            // syncing group members to clients is best-effort; registration still succeeds
        }

        return savedGroup;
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
        const registration = await this.repo.findOne({ where: { id } });
        if (!registration) {
            return null;
        }
        if (user.role === Role.Admin) {
            return registration;
        }
        if (user.role === Role.BranchManager && registration.branch_id === user.branch_id) {
            return registration;
        }
        if (user.role === Role.LoanOfficer && registration.created_by_id === user.userId) {
            return registration;
        }
        throw new UnauthorizedException();
    }
}
