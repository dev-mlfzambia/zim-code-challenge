import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoanApplication } from './loan-application.entity';
import { LoanApplicationService } from './loan-application.service';
import { LoanApplicationController } from './loan-application.controller';

@Module({
    imports: [TypeOrmModule.forFeature([LoanApplication])],
    controllers: [LoanApplicationController],
    providers: [LoanApplicationService],
    exports: [LoanApplicationService],
})
export class LoanApplicationModule { }
