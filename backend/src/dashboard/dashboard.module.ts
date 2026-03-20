import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/user.entity';
import { GroupRegistration } from '../group-registration/group-registration.entity';
import { LoanApplication } from '../loan-application/loan-application.entity';
import { Client } from '../clients/client.entity';
import { GroupLoanApplication } from '../group-loan-application/group-loan-application.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, GroupRegistration, LoanApplication, Client, GroupLoanApplication])],
  controllers: [DashboardController],
  providers: [DashboardService]
})
export class DashboardModule {}
