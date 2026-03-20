import { Controller, Get, Post, Body, Param, UseGuards, Request } from '@nestjs/common';
import { AssessmentService } from './assessment.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('assessments')
@UseGuards(JwtAuthGuard)
export class AssessmentController {
    constructor(private readonly service: AssessmentService) { }

    @Post()
    create(@Body() body: any, @Request() req) {
        return this.service.create(body, req.user);
    }

    @Get('client/:clientId')
    findByClient(@Param('clientId') clientId: string, @Request() req) {
        return this.service.findByClient(+clientId, req.user);
    }
}
