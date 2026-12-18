import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { db } from '../../prisma/central/db.js';

@Injectable()
export class CentralDatabaseService implements OnModuleDestroy {
    readonly db = db;

    async onModuleDestroy() {
        await this.db.close();
    }
}
