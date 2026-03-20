import { Controller, Get, Post, Body, Param, UseGuards, Request, BadRequestException } from '@nestjs/common';
import { GroupRegistrationService } from './group-registration.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('group-registrations')
@UseGuards(JwtAuthGuard)
export class GroupRegistrationController {
    constructor(private readonly service: GroupRegistrationService) { }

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
        const parsedId = +id;
        if (isNaN(parsedId)) {
             throw new BadRequestException('Invalid ID');
        }
        return this.service.findOne(parsedId, req.user);
    }
}
