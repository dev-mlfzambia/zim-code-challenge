import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GroupRegistration } from './group-registration.entity';
import { GroupRegistrationService } from './group-registration.service';
import { GroupRegistrationController } from './group-registration.controller';
import { Client } from '../clients/client.entity';

@Module({
    imports: [TypeOrmModule.forFeature([GroupRegistration, Client])],
    controllers: [GroupRegistrationController],
    providers: [GroupRegistrationService],
    exports: [GroupRegistrationService],
})
export class GroupRegistrationModule { }
