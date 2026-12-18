import { Module } from '@nestjs/common';

import { UserDatabaseService } from './user.database.service.js';
import { UserDatabaseManager } from './user.database.manager.js';
import { UserDatabaseProvisioner } from './user.database.provisioner.js';

@Module({
    providers: [UserDatabaseService, UserDatabaseManager, UserDatabaseProvisioner],
    exports: [UserDatabaseService],
})
export class UserDatabaseModule {}
