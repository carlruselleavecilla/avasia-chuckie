import { ConflictException, Injectable, InternalServerErrorException, NotFoundException, UnauthorizedException } from '@nestjs/common';

import { randomUUID } from 'node:crypto';

import { CentralDatabaseService } from '../database/central/central.database.service.js';
import { UserDatabaseService } from '../database/user/user.database.service.js';

import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { ResetDto } from './dto/reset.dto.js';

import { verifyPassword, hashPassword } from '../common/utilities/password.hash.js';

import { hashSessionToken } from '../common/utilities/session.hash.js';
import { generateSessionToken } from '../common/utilities/session.token.js';

@Injectable()
export class AuthService {
    constructor(
        private readonly centralDatabase: CentralDatabaseService,
        private readonly userDatabase: UserDatabaseService
    ) {}

    async login(body: LoginDto) {
        const user = await this.centralDatabase.db.orm.public.CentralAccount.where({ username: body.username }).first();

        if (!user) {
            throw new UnauthorizedException('Invalid username or password.');
        }

        if (user.status !== 1) {
            throw new UnauthorizedException('This account is inactive.');
        }

        const isPasswordValid = await verifyPassword(body.password, user.passwordHash);

        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid username or password.');
        }

        const session = generateSessionToken();
        const tokenHash = hashSessionToken(session.token);

        await this.centralDatabase.db.orm.public.CentralSession.create({
            userId: user.id,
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
        const existingUsername = await this.centralDatabase.db.orm.public.CentralAccount.where({ username: body.username }).first();

        if (existingUsername) {
            throw new ConflictException('Username is already taken.');
        }

        const existingEmail = await this.centralDatabase.db.orm.public.CentralAccount.where({ email: body.email }).first();

        if (existingEmail) {
            throw new ConflictException('Email is already registered.');
        }

        const userId = randomUUID();
        const databaseName = `${userId}-database`;
        const passwordHash = await hashPassword(body.password);

        await this.centralDatabase.db.orm.public.CentralAccount.create({
            id: userId,
            username: body.username,
            email: body.email,
            passwordHash,
            status: 0,
            databaseName,
        });

        let databaseCreated = false;

        try {
            await this.userDatabase.createDatabase(databaseName);
            databaseCreated = true;

            const userDb = this.userDatabase.getDatabase(databaseName);

            await userDb.orm.public.UserData.create({
                userId,
                fullName: body.fullName,
                nickname: body.nickname,
                birthDate: body.birthDate,
                mobileNumber: body.mobileNumber,
                address: body.address,
            });

            await this.centralDatabase.db.orm.public.CentralAccount.where({ id: userId }).update({
                status: 1,
            });

            return {
                message: 'Registration successful!',
            };
        } catch (error) {
            console.error('Registration failed:', error instanceof Error ? error.message : 'Unknown error');

            if (databaseCreated) {
                try {
                    await this.userDatabase.removeDatabase(databaseName);
                } catch {
                    // Keep the account inactive if database cleanup fails.
                }
            }

            try {
                await this.centralDatabase.db.orm.public.CentralAccount.where({ id: userId }).delete();
            } catch {
                // The inactive account remains if central cleanup fails.
            }

            throw new InternalServerErrorException('Registration failed. Please try again.');
        }
    }

    async reset(body: ResetDto) {
        const user = await this.centralDatabase.db.orm.public.CentralAccount.where({ email: body.email }).first();

        if (!user) {
            throw new NotFoundException('Account with this email was not found.');
        }

        const passwordHash = await hashPassword(body.password);

        await this.centralDatabase.db.orm.public.CentralAccount.where({ id: user.id }).update({
            passwordHash,
        });

        return {
            message: 'Password reset successful!',
        };
    }

    async logout(sessionId: string) {
        await this.centralDatabase.db.orm.public.CentralSession.where({ id: sessionId }).delete();

        return {
            message: 'Logout successful!',
        };
    }
}
