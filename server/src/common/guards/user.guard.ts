import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';

import type { AuthenticatedRequest } from '../types/authentication.request.js';
import { UserService } from '../../user/user.service.js';

@Injectable()
export class UserGuard implements CanActivate {
    constructor(private readonly userService: UserService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
        const authenticatedUserId = request.user!.userCredentialId;

        const { id, username, email } = request.params;
        let requestedUser;

        if (typeof id === 'string') {
            requestedUser = await this.userService.getUserById(Number(id));
        } else if (typeof username === 'string') {
            requestedUser = await this.userService.getUserByUsername(username);
        } else if (typeof email === 'string') {
            requestedUser = await this.userService.getUserByEmail(email);
        }

        if (!requestedUser || requestedUser.id !== authenticatedUserId) {
            throw new ForbiddenException('You are not allowed to access this user.');
        }

        return true;
    }
}
