import { Module } from '@nestjs/common';

import { DatabaseModule } from './database/database.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UserModule } from './user/user.module.js';

@Module({
    imports: [DatabaseModule, AuthModule, UserModule],
})
export class AppModule {}
