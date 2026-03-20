import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Client } from './client.entity';
import { User } from '../users/user.entity';
import { Role } from '../auth/enums/role.enum';

@Injectable()
export class ClientService {

    constructor(
        @InjectRepository(Client)
        private clientRepo: Repository<Client>,
    ) { }

    create(data: any, user: any) {
        const client = {
            ...data,
            created_by_id: user.userId || user.id,
            branch_id: user.branch_id || null,
        }
        return this.clientRepo.save(client);
    }

    findAll(user: any) {
        if (user.role === Role.Admin) {
            return this.clientRepo.find();
        }
        if (user.role === Role.BranchManager) {
            return this.clientRepo.find({ where: { branch_id: user.branch_id } });
        }
        if (user.role === Role.LoanOfficer) {
            return this.clientRepo.find({ where: { created_by_id: user.userId } });
        }
        return [];
    }

}
