import { Controller, Get, Post, Body, Param, UseGuards, Request, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentsController {
    constructor(private readonly paymentsService: PaymentsService) { }

    @Post()
    recordPayment(@Body() paymentData: any, @Request() req) {
        return this.paymentsService.recordPayment(paymentData, req.user);
    }

    @Post('bulk-upload')
    @UseInterceptors(FileInterceptor('file'))
    async bulkUpload(@UploadedFile() file: Express.Multer.File, @Request() req) {
        return this.paymentsService.processBulkUpload(file, req.user);
    }

    @Get('arrears/:branchId')
    getArrears(@Param('branchId') branchId: string) {
        return this.paymentsService.getArrears(Number(branchId));
    }
}
