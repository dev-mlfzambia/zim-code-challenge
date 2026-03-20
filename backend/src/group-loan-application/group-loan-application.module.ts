import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GroupLoanApplication } from './group-loan-application.entity';
import { GroupLoanApplicationService } from './group-loan-application.service';
import { GroupLoanApplicationController } from './group-loan-application.controller';

@Module({
    imports: [TypeOrmModule.forFeature([GroupLoanApplication])],
    controllers: [GroupLoanApplicationController],
    providers: [GroupLoanApplicationService],
    exports: [GroupLoanApplicationService],
})
export class GroupLoanApplicationModule { }
