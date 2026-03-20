import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';

import { Client } from './clients/client.entity';
import { ClientsModule } from './clients/clients.module';
import { MusoniModule } from './musoni/musoni.module';
import { Assessment } from './assessments/assessment.entity';
import { AssessmentsModule } from './assessments/assessments.module';
import { BusinessValuation } from './valuation/valuation.entity';
import { ValuationModule } from './valuation/valuation.module';
import { FieldReport } from './field-reports/field-report.entity';
import { FieldReportsModule } from './field-reports/field-reports.module';
import { SyncQueueItem } from './sync-queue/sync-queue.entity';
import { SyncQueueModule } from './sync-queue/sync-queue.module';
import { LoanUtilisationCheck } from './loan-utilisation/loan-utilisation.entity';
import { LoanUtilisationModule } from './loan-utilisation/loan-utilisation.module';
import { GroupRegistration } from './group-registration/group-registration.entity';
import { GroupRegistrationModule } from './group-registration/group-registration.module';
import { LoanApplication } from './loan-application/loan-application.entity';
import { LoanApplicationModule } from './loan-application/loan-application.module';
import { GroupLoanApplication } from './group-loan-application/group-loan-application.entity';
import { GroupLoanApplicationModule } from './group-loan-application/group-loan-application.module';
import { EcocashModule } from './ecocash/ecocash.module';
import { User } from './users/user.entity';
import { UsersModule } from './users/users.module';
import { Branch } from './branches/branch.entity';
import { BranchesModule } from './branches/branches.module';
import { AuthModule } from './auth/auth.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { SeedModule } from './seed/seed.module';
import { Payment } from './payments/payment.entity';
import { PaymentsModule } from './payments/payments.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'password',
      database: 'loanfield',
      entities: [
        Client,
        Assessment,
        BusinessValuation,
        FieldReport,
        SyncQueueItem,
        LoanUtilisationCheck,
        GroupRegistration,
        LoanApplication,
        GroupLoanApplication,
        User,
        Branch,
        Payment,
      ],
      synchronize: true,
    }),
    ScheduleModule.forRoot(),
    ClientsModule,
    MusoniModule,
    AssessmentsModule,
    ValuationModule,
    FieldReportsModule,
    SyncQueueModule,
    LoanUtilisationModule,
    GroupRegistrationModule,
    LoanApplicationModule,
    GroupLoanApplicationModule,
    EcocashModule,
    UsersModule,
    BranchesModule,
    AuthModule,
    DashboardModule,
    SeedModule,
    PaymentsModule,
  ],
})
export class AppModule {}
