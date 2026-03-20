import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { LoanUtilisationService } from './loan-utilisation.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('loan-utilisation-checks')
@UseGuards(JwtAuthGuard)
export class LoanUtilisationController {
    constructor(private readonly service: LoanUtilisationService) { }

    @Post()
    create(@Body() body: any, @Request() req) {
        return this.service.create(body, req.user);
    }

    @Get()
    findAll(@Request() req) {
        return this.service.findAll(req.user);
    }

    @Get(':id')
    findOne(@Param('id') id: string, @Request() req) {
        return this.service.findOne(+id, req.user);
    }
}
