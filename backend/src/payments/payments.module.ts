import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Payment } from './payment.entity';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { LoanApplication } from '../loan-application/loan-application.entity';
import { GroupLoanApplication } from '../group-loan-application/group-loan-application.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Payment, LoanApplication, GroupLoanApplication])],
  providers: [PaymentsService],
  controllers: [PaymentsController],
  exports: [PaymentsService],
})
export class PaymentsModule {}
