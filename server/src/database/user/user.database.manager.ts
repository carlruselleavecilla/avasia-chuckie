import { Injectable, OnModuleDestroy } from '@nestjs/common';

import { createUserDatabase } from '../../prisma/user/db.js';

@Injectable()
export class UserDatabaseManager implements OnModuleDestroy {
    private readonly databases = new Map<string, ReturnType<typeof createUserDatabase>>();

    getDatabase(databaseName: string) {
        if (!/^[a-zA-Z0-9_-]{1,63}$/.test(databaseName)) {
            throw new Error('Invalid database name.');
        }

        const existingDatabase = this.databases.get(databaseName);

        if (existingDatabase) {
            return existingDatabase;
        }

        const url = new URL(process.env['DATABASE_URL']!);

        url.pathname = `/${databaseName}`;

        const database = createUserDatabase(url.toString());

        this.databases.set(databaseName, database);

        return database;
    }

    async closeDatabase(databaseName: string): Promise<void> {
        const database = this.databases.get(databaseName);

        if (!database) {
            return;
        }

        this.databases.delete(databaseName);

        await database.close();
    }

    async onModuleDestroy() {
        await Promise.all(Array.from(this.databases.values(), (database) => database.close()));

        this.databases.clear();
    }
}
