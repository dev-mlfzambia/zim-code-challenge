import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SyncQueueItem } from './sync-queue.entity';
import { SyncQueueService } from './sync-queue.service';
import { SyncQueueController } from './sync-queue.controller';

@Module({
    imports: [TypeOrmModule.forFeature([SyncQueueItem])],
    controllers: [SyncQueueController],
    providers: [SyncQueueService],
    exports: [SyncQueueService],
})
export class SyncQueueModule { }
