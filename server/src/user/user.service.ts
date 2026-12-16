import { Injectable } from '@nestjs/common';

import { DatabaseService } from '../database/database.service.js';
import { UpdateDto } from './dto/update.dto.js';

@Injectable()
export class UserService {
    constructor(private readonly databaseService: DatabaseService) {}

    async getAll() {
        const users = await this.databaseService.db.orm.public.UserCredential.include('userData').all();
        return users.map((user) => this.formatUser(user));
    }

    async getUserById(id: number) {
        const user = await this.databaseService.db.orm.public.UserCredential.where({ id }).include('userData').first();
        return user ? this.formatUser(user) : null;
    }

    async getUserByUsername(username: string) {
        const user = await this.databaseService.db.orm.public.UserCredential.where({ username }).include('userData').first();
        return user ? this.formatUser(user) : null;
    }

    async getUserByEmail(email: string) {
        const user = await this.databaseService.db.orm.public.UserCredential.where({ email }).include('userData').first();
        return user ? this.formatUser(user) : null;
    }

    async updateUserById(id: number, body: UpdateDto) {
        await this.databaseService.db.orm.public.UserData.where({ userCredentialId: id }).update({
            fullName: body.fullName,
            nickname: body.nickname,
            birthDate: body.birthDate,
            mobileNumber: body.mobileNumber,
            address: body.address,
        });

        return this.getUserById(id);
    }

    async deactiveUserByUserId(id: number) {
        await this.databaseService.db.transaction(async (tx) => {
            await tx.orm.public.UserData.where({ userCredentialId: id }).update({
                status: 0,
            });

            await tx.orm.public.UserSession.where({ userCredentialId: id }).delete();
        });

        return {
            message: 'Account deactivated successfully.',
        };
    }

    private formatUser(user: {
        id: number;
        username: string;
        email: string;
        passwordHash: string;
        createdAt: Date;
        updatedAt: Date;
        userData: {
            fullName: string;
            nickname: string;
            birthDate: string;
            mobileNumber: string;
            address: string;
        } | null;
    }) {
        const { id, username, email, createdAt, updatedAt, userData } = user;

        return {
            id,
            username,
            email,

            fullName: userData?.fullName ?? null,
            nickname: userData?.nickname ?? null,
            birthDate: userData?.birthDate ?? null,
            mobileNumber: userData?.mobileNumber ?? null,
            address: userData?.address ?? null,

            createdAt,
            updatedAt,
        };
    }
}
