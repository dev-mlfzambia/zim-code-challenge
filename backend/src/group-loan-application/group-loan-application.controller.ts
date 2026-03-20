import { Controller, Get, Post, Body, Param, UseGuards, Request, Patch } from '@nestjs/common';
import { GroupLoanApplicationService } from './group-loan-application.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../auth/enums/role.enum';

@Controller('group-loan-applications')
@UseGuards(JwtAuthGuard, RolesGuard)
export class GroupLoanApplicationController {
    constructor(private readonly service: GroupLoanApplicationService) {}

    @Post()
    @Roles(Role.Admin, Role.LoanOfficer)
    create(@Body() body: any, @Request() req) {
        return this.service.create(body, req.user);
    }

    @Get()
    @Roles(Role.Admin, Role.BranchManager, Role.LoanOfficer)
    findAll(@Request() req) {
        return this.service.findAll(req.user);
    }

    @Get(':id')
    @Roles(Role.Admin, Role.BranchManager, Role.LoanOfficer)
    findOne(@Param('id') id: string, @Request() req) {
        return this.service.findOne(+id, req.user);
    }

    @Patch(':id/approve')
    @Roles(Role.Admin, Role.BranchManager)
    approve(@Param('id') id: string) {
        return this.service.updateStatus(+id, 'approved');
    }

    @Patch(':id/reject')
    @Roles(Role.Admin, Role.BranchManager)
    reject(@Param('id') id: string) {
        return this.service.updateStatus(+id, 'rejected');
    }
}
