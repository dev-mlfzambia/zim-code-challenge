import { Module } from '@nestjs/common';
import { EcocashController } from './ecocash.controller';

@Module({
    controllers: [EcocashController],
})
export class EcocashModule { }
