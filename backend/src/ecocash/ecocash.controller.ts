import { Controller, Post, Body } from '@nestjs/common';

@Controller('ecocash')
export class EcocashController {
    @Post('ussd-push')
    triggerUssd(@Body() body: { clientId: string; phone: string; amount: number }) {
        return {
            success: true,
            message: `USSD push of $${body.amount} triggered for ${body.phone}. Awaiting client PIN.`,
            transactionId: `MCC-${Date.now()}`,
        };
    }
}
