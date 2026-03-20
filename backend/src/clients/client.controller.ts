import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ClientService } from './client.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('clients')
@UseGuards(JwtAuthGuard)
export class ClientController {
    constructor(private service: ClientService) { }

    @Post()
    createClient(@Body() body: any, @Request() req) {
        return this.service.create(body, req.user);
    }

    @Get()
    getClients(@Request() req) {
        return this.service.findAll(req.user);
    }
}
