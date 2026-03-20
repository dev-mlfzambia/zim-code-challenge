import { Module } from '@nestjs/common';
import { MusoniService } from './musoni.service';

@Module({
    providers: [MusoniService],
    exports: [MusoniService],
})
export class MusoniModule { }
