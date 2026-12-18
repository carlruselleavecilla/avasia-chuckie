import { Module } from '@nestjs/common';

import { CentralDatabaseModule } from '../database/central/central.database.module.js';
import { UserDatabaseModule } from '../database/user/user.database.module.js';
import { AuthModule } from '../auth/auth.module.js';

import { UserController } from './user.controller.js';
import { UserService } from './user.service.js';

import { UserGuard } from '../common/guards/user.guard.js';

@Module({
    imports: [CentralDatabaseModule, UserDatabaseModule, AuthModule],
    controllers: [UserController],
    providers: [UserService, UserGuard],
})
export class UserModule {}
