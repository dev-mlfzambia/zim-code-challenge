import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BusinessValuation } from './valuation.entity';
import { ValuationService } from './valuation.service';
import { ValuationController } from './valuation.controller';

@Module({
    imports: [TypeOrmModule.forFeature([BusinessValuation])],
    controllers: [ValuationController],
    providers: [ValuationService],
    exports: [ValuationService],
})
export class ValuationModule { }
