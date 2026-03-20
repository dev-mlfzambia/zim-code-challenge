import { Controller, Get } from '@nestjs/common';
import { SeedService } from './seed.service';

@Controller('seed')
export class SeedController {
    constructor(private readonly service: SeedService) {}

    @Get('admin')
    seedAdmin() {
        return this.service.seedAdmin();
    }

    @Get('branches')
    seedBranches() {
        return this.service.seedBranches();
    }
}
