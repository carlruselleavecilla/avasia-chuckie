import { Injectable } from '@nestjs/common';

import { UserDatabaseManager } from './user.database.manager.js';
import { UserDatabaseProvisioner } from './user.database.provisioner.js';

@Injectable()
export class UserDatabaseService {
    constructor(
        private readonly manager: UserDatabaseManager,
        private readonly provisioner: UserDatabaseProvisioner
    ) {}

    getDatabase(databaseName: string) {
        return this.manager.getDatabase(databaseName);
    }

    async createDatabase(databaseName: string): Promise<void> {
        await this.provisioner.createDatabase(databaseName);
    }

    async removeDatabase(databaseName: string): Promise<void> {
        await this.manager.closeDatabase(databaseName);
        await this.provisioner.dropDatabase(databaseName);
    }
}
