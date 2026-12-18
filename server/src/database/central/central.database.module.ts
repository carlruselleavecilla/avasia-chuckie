import { Module } from '@nestjs/common';
import { CentralDatabaseService } from './central.database.service.js';

@Module({
    providers: [CentralDatabaseService],
    exports: [CentralDatabaseService],
})
export class CentralDatabaseModule {}
