import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoanUtilisationCheck } from './loan-utilisation.entity';
import { LoanUtilisationService } from './loan-utilisation.service';
import { LoanUtilisationController } from './loan-utilisation.controller';

@Module({
    imports: [TypeOrmModule.forFeature([LoanUtilisationCheck])],
    controllers: [LoanUtilisationController],
    providers: [LoanUtilisationService],
    exports: [LoanUtilisationService],
})
export class LoanUtilisationModule { }
