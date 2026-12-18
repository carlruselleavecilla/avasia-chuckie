import { Module } from '@nestjs/common';

import { CentralDatabaseModule } from '../database/central/central.database.module.js';
import { UserDatabaseModule } from '../database/user/user.database.module.js';

import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

import { SessionGuard } from '../common/guards/session.guard.js';

@Module({
    imports: [CentralDatabaseModule, UserDatabaseModule],
    controllers: [AuthController],
    providers: [AuthService, SessionGuard],
    exports: [SessionGuard],
})
export class AuthModule {}
