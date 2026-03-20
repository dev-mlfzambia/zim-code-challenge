import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { FieldReportsService } from './field-reports.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('field-reports')
@UseGuards(JwtAuthGuard)
export class FieldReportsController {
    constructor(private readonly service: FieldReportsService) { }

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
