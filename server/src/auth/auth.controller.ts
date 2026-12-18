import { Body, Controller, Delete, Post, Req, UseGuards } from '@nestjs/common';

import { AuthService } from './auth.service.js';

import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { ResetDto } from './dto/reset.dto.js';

import { SessionGuard } from '../common/guards/session.guard.js';
import type { AuthenticatedRequest } from '../common/types/authentication.request.js';

@Controller('auth')
export class AuthController {
    constructor(private readonly authService: AuthService) {}

    @Post('login')
    login(@Body() body: LoginDto) {
        return this.authService.login(body);
    }

    @Post('register')
    register(@Body() body: RegisterDto) {
        console.log('[AUTH] Registration request received.');

        return this.authService.register(body);
    }

    @Post('reset')
    resetPassword(@Body() body: ResetDto) {
        return this.authService.reset(body);
    }

    @Delete('logout')
    @UseGuards(SessionGuard)
    logout(@Req() request: AuthenticatedRequest) {
        return this.authService.logout(request.user!.sessionId);
    }
}
