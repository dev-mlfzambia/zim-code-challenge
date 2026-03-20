import { Controller, Get, Post, Body } from '@nestjs/common';
import { SyncQueueService } from './sync-queue.service';

@Controller('sync-queue')
export class SyncQueueController {
    constructor(private readonly service: SyncQueueService) { }

    @Get()
    findAll() {
        return this.service.findAll();
    }

    @Post()
    enqueue(@Body() body: { type: string; payload: object }) {
        return this.service.enqueue(body.type, body.payload);
    }
}
