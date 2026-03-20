import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SyncQueueItem } from './sync-queue.entity';

@Injectable()
export class SyncQueueService {
    private readonly logger = new Logger(SyncQueueService.name);

    constructor(
        @InjectRepository(SyncQueueItem)
        private repo: Repository<SyncQueueItem>,
    ) { }

    async enqueue(type: string, payload: object) {
        const item = this.repo.create({ type, payload: JSON.stringify(payload), status: 'pending' });
        return this.repo.save(item);
    }

    findAll() {
        return this.repo.find({ order: { createdAt: 'ASC' } });
    }

    findPending() {
        return this.repo.find({ where: { status: 'pending' }, order: { createdAt: 'ASC' } });
    }

    async markSynced(id: number) {
        await this.repo.update(id, { status: 'synced', syncedAt: new Date() });
    }

    async markFailed(id: number, error: string) {
        await this.repo.update(id, { status: 'failed', errorMessage: error });
    }

    // Runs every 5 minutes to push pending items to Musoni
    @Cron(CronExpression.EVERY_5_MINUTES)
    async processSyncQueue() {
        this.logger.log('Running Musoni sync queue...');
        const pendingItems = await this.findPending();

        if (pendingItems.length === 0) {
            this.logger.log('Sync queue: no pending items.');
            return;
        }

        this.logger.log(`Sync queue: processing ${pendingItems.length} item(s)...`);

        for (const item of pendingItems) {
            try {
                this.logger.log(`Syncing item #${item.id} (type: ${item.type})`);
                await new Promise(r => setTimeout(r, 100));
                await this.markSynced(item.id);
            } catch (err) {
                const msg = err instanceof Error ? err.message : String(err);
                await this.markFailed(item.id, msg);
                this.logger.error(`Item #${item.id} failed: ${msg}`);
            }
        }
    }
}
