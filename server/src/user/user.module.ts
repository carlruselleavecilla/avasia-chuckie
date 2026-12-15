import { Module } from '@nestjs/common';

import { DatabaseModule } from '../database/database.module.js';
import { AuthModule } from '../auth/auth.module.js';

import { UserController } from './user.controller.js';
import { UserService } from './user.service.js';

import { UserGuard } from '../common/guards/user.guard.js';

@Module({
    imports: [DatabaseModule, AuthModule],
    controllers: [UserController],
    providers: [UserService, UserGuard],
})
export class UserModule {}
