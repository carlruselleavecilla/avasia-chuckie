import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';

import { DatabaseService } from '../../database/database.service.js';

import { hashSessionToken } from '../utilities/session.hash.js';
import type { AuthenticatedRequest } from '../types/authentication.request.js';

@Injectable()
export class SessionGuard implements CanActivate {
    constructor(private readonly databaseService: DatabaseService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
        const authorization = request.headers.authorization;
        const match = authorization?.match(/^Bearer\s+(.+)$/i);

        const token = match?.[1];

        if (!token) {
            throw new UnauthorizedException('Session token is required.');
        }

        const tokenHash = hashSessionToken(token);
        const session = await this.databaseService.db.orm.public.UserSession.where({ tokenHash }).first();

        if (!session) {
            throw new UnauthorizedException('Invalid session.');
        }

        if (session.expiresAt <= new Date()) {
            throw new UnauthorizedException('Session has expired.');
        }

        const user = await this.databaseService.db.orm.public.UserCredential.where({ id: session.userCredentialId }).include('userData').first();

        if (!user || user.userData?.status !== 1) {
            throw new UnauthorizedException('This account is inactive.');
        }

        request.user = {
            userCredentialId: session.userCredentialId,
            sessionId: session.id,
        };

        return true;
    }
}
