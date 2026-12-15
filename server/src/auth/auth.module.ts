import { Module } from '@nestjs/common';

import { DatabaseModule } from '../database/database.module.js';

import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

import { SessionGuard } from '../common/guards/session.guard.js';

@Module({
    imports: [DatabaseModule],
    controllers: [AuthController],
    providers: [AuthService, SessionGuard],
    exports: [SessionGuard],
})
export class AuthModule {}
