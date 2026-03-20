import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ValuationService } from './valuation.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('valuations')
@UseGuards(JwtAuthGuard)
export class ValuationController {
    constructor(private readonly service: ValuationService) { }

    @Post()
    create(@Body() body: any, @Request() req) {
        return this.service.create(body, req.user);
    }

    @Get()
    findAll(@Request() req) {
        return this.service.findAll(req.user);
    }

    @Get('client/:clientId')
    findByClient(@Param('clientId') clientId: string, @Request() req) {
        return this.service.findByClient(+clientId, req.user);
    }
}
