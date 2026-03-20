import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FieldReport } from './field-report.entity';
import { FieldReportsService } from './field-reports.service';
import { FieldReportsController } from './field-reports.controller';

@Module({
    imports: [TypeOrmModule.forFeature([FieldReport])],
    controllers: [FieldReportsController],
    providers: [FieldReportsService],
    exports: [FieldReportsService],
})
export class FieldReportsModule { }
