import { Controller, Get, UseGuards, Request, UnauthorizedException, Query } from '@nestjs/common';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { Role } from 'src/auth/enums/role.enum';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DashboardController {
    constructor(private readonly service: DashboardService) {}

    @Get('branch-stats')
    @Roles(Role.Admin, Role.BranchManager)
    getBranchStats(@Request() req, @Query('branchId') branchId?: string) {
        if (req.user.role === Role.Admin && !branchId) {
            throw new UnauthorizedException('Admin must provide a branchId');
        }
        const id = req.user.role === Role.Admin ? +(branchId as string) : req.user.branch_id;
        return this.service.getBranchStats(id);
    }

    @Get('branch-groups')
    @Roles(Role.Admin, Role.BranchManager)
    getBranchGroups(@Request() req, @Query('branchId') branchId?: string) {
        if (req.user.role === Role.Admin && !branchId) {
            throw new UnauthorizedException('Admin must provide a branchId');
        }
        const id = req.user.role === Role.Admin ? +(branchId as string) : req.user.branch_id;
        return this.service.getBranchGroups(id);
    }

    @Get('branch-loan-officers')
    @Roles(Role.Admin, Role.BranchManager)
    getBranchLoanOfficers(@Request() req, @Query('branchId') branchId?: string) {
        if (req.user.role === Role.Admin && !branchId) {
            throw new UnauthorizedException('Admin must provide a branchId');
        }
        const id = req.user.role === Role.Admin ? +(branchId as string) : req.user.branch_id;
        return this.service.getBranchLoanOfficers(id);
    }

    @Get('branch-pending-loans')
    @Roles(Role.Admin, Role.BranchManager)
    getBranchPendingLoans(@Request() req, @Query('branchId') branchId?: string) {
        if (req.user.role === Role.Admin && !branchId) {
            throw new UnauthorizedException('Admin must provide a branchId');
        }
        const id = req.user.role === Role.Admin ? +(branchId as string) : req.user.branch_id;
        return this.service.getBranchPendingLoans(id);
    }
}
