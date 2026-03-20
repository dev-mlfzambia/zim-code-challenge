import { Controller, Get, Post, Body, Param, UseGuards, Request, Patch } from '@nestjs/common';
import { GroupLoanApplicationService } from './group-loan-application.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/enums/role.enum';

@Controller('group-loan-applications')
@UseGuards(JwtAuthGuard)
export class GroupLoanApplicationController {
    constructor(private readonly service: GroupLoanApplicationService) { }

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

    @Patch(':id/approve')
    @UseGuards(RolesGuard)
    @Roles(Role.Admin, Role.BranchManager)
    approve(@Param('id') id: string) {
        return this.service.updateStatus(+id, 'approved');
    }

    @Patch(':id/reject')
    @UseGuards(RolesGuard)
    @Roles(Role.Admin, Role.BranchManager)
    reject(@Param('id') id: string) {
        return this.service.updateStatus(+id, 'rejected');
    }
}
