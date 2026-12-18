import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';

import { CentralDatabaseService } from '../../database/central/central.database.service.js';

import type { AuthenticatedRequest } from '../types/authentication.request.js';

@Injectable()
export class UserGuard implements CanActivate {
    constructor(private readonly centralDatabase: CentralDatabaseService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
        const authenticatedUserId = request.user!.userId;

        const { id, username, email } = request.params;

        let requestedUser;

        if (typeof id === 'string') {
            requestedUser = await this.centralDatabase.db.orm.public.CentralAccount.where({ id }).first();
        } else if (typeof username === 'string') {
            requestedUser = await this.centralDatabase.db.orm.public.CentralAccount.where({ username }).first();
        } else if (typeof email === 'string') {
            requestedUser = await this.centralDatabase.db.orm.public.CentralAccount.where({ email }).first();
        }

        if (!requestedUser || requestedUser.id !== authenticatedUserId) {
            throw new ForbiddenException('You are not allowed to access this user.');
        }

        return true;
    }
}
