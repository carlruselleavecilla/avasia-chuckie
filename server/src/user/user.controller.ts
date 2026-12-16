import { Body, Controller, Get, NotFoundException, Param, ParseIntPipe, Patch, Req, UseGuards } from '@nestjs/common';

import { UserService } from './user.service.js';

import { UpdateDto } from './dto/update.dto.js';

import { SessionGuard } from '../common/guards/session.guard.js';
import { UserGuard } from '../common/guards/user.guard.js';

import type { AuthenticatedRequest } from '../common/types/authentication.request.js';

@Controller('user')
@UseGuards(SessionGuard)
export class UserController {
    constructor(private readonly userService: UserService) {}

    @Get()
    getAll() {
        return this.userService.getAll();
    }

    @Get('me')
    async getMe(@Req() request: AuthenticatedRequest) {
        const user = await this.userService.getUserById(request.user!.userCredentialId);

        if (!user) {
            throw new NotFoundException('User not found.');
        }

        return user;
    }

    @Get('id/:id')
    @UseGuards(UserGuard)
    async getUserById(@Param('id', ParseIntPipe) id: number) {
        const user = await this.userService.getUserById(id);

        if (!user) {
            throw new NotFoundException('User not found.');
        }

        return user;
    }

    @Get('username/:username')
    @UseGuards(UserGuard)
    async getUserByUsername(@Param('username') username: string) {
        const user = await this.userService.getUserByUsername(username);

        if (!user) {
            throw new NotFoundException('User not found.');
        }

        return user;
    }

    @Get('email/:email')
    @UseGuards(UserGuard)
    async getUserByEmail(@Param('email') email: string) {
        const user = await this.userService.getUserByEmail(email);

        if (!user) {
            throw new NotFoundException('User not found.');
        }

        return user;
    }

    @Patch('update/me')
    async updateMe(@Req() request: AuthenticatedRequest, @Body() body: UpdateDto) {
        const user = await this.userService.updateUserById(request.user!.userCredentialId, body);

        if (!user) {
            throw new NotFoundException('User not found.');
        }

        return user;
    }

    @Patch('deactivate/me')
    deactivateMe(@Req() request: AuthenticatedRequest) {
        return this.userService.deactiveUserByUserId(request.user!.userCredentialId);
    }
}
