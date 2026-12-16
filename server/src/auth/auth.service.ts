import { ConflictException, Injectable, UnauthorizedException, NotFoundException } from '@nestjs/common';

import { DatabaseService } from '../database/database.service.js';

import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { ResetDto } from './dto/reset.dto.js';

import { verifyPassword, hashPassword } from '../common/utilities/password.hash.js';
import { hashSessionToken } from '../common/utilities/session.hash.js';
import { generateSessionToken } from '../common/utilities/session.token.js';

@Injectable()
export class AuthService {
    constructor(private readonly databaseService: DatabaseService) {}

    async login(body: LoginDto) {
        const user = await this.databaseService.db.orm.public.UserCredential.where({ username: body.username }).include('userData').first();

        if (!user) {
            throw new UnauthorizedException('Invalid username or password.');
        }

        if (user.userData?.status !== 1) {
            throw new UnauthorizedException('This account is inactive.');
        }

        const isPasswordValid = await verifyPassword(body.password, user.passwordHash);

        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid username or password.');
        }

        const session = generateSessionToken();
        const tokenHash = hashSessionToken(session.token);

        await this.databaseService.db.orm.public.UserSession.create({
            userCredentialId: user.id,
            tokenHash,
            expiresAt: session.expiresAt,
        });

        return {
            message: 'Login successful!',
            token: session.token,
            expiresAt: session.expiresAt,
        };
    }

    async register(body: RegisterDto) {
        const existingUsername = await this.databaseService.db.orm.public.UserCredential.where({ username: body.username }).first();

        if (existingUsername) {
            throw new ConflictException('Username is already taken.');
        }

        const existingEmail = await this.databaseService.db.orm.public.UserCredential.where({ email: body.email }).first();

        if (existingEmail) {
            throw new ConflictException('Email is already registered.');
        }

        const passwordHash = await hashPassword(body.password);

        await this.databaseService.db.transaction(async (tx) => {
            await tx.orm.public.UserCredential.create({
                username: body.username,
                email: body.email,
                passwordHash,

                userData: (userData) =>
                    userData.create([
                        {
                            fullName: body.fullName,
                            nickname: body.nickname,
                            birthDate: body.birthDate,
                            mobileNumber: body.mobileNumber,
                            address: body.address,
                        },
                    ]),
            });
        });

        return {
            message: 'Registration successful!',
        };
    }

    async reset(body: ResetDto) {
        const user = await this.databaseService.db.orm.public.UserCredential.where({ email: body.email }).first();

        if (!user) {
            throw new NotFoundException('Account with this email was not found.');
        }

        const passwordHash = await hashPassword(body.password);

        await this.databaseService.db.orm.public.UserCredential.where({ id: user.id }).update({
            passwordHash,
        });

        return {
            message: 'Password reset successful!',
        };
    }

    async logout(sessionId: number) {
        await this.databaseService.db.orm.public.UserSession.where({ id: sessionId }).delete();

        return {
            message: 'Logout successful!',
        };
    }
}
