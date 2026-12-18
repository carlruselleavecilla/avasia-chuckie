import { Injectable } from '@nestjs/common';

import { CentralDatabaseService } from '../database/central/central.database.service.js';
import { UserDatabaseService } from '../database/user/user.database.service.js';

import { UpdateDto } from './dto/update.dto.js';

@Injectable()
export class UserService {
    constructor(
        private readonly centralDatabase: CentralDatabaseService,
        private readonly userDatabase: UserDatabaseService
    ) {}

    async getUserById(id: string, databaseName: string) {
        const account = await this.centralDatabase.db.orm.public.CentralAccount.where({ id }).first();

        if (!account) {
            return null;
        }

        const userDb = this.userDatabase.getDatabase(databaseName);

        const userData = await userDb.orm.public.UserData.where({ userId: id }).first();

        if (!userData) {
            return null;
        }

        return {
            id: account.id,
            username: account.username,
            email: account.email,

            fullName: userData.fullName,
            nickname: userData.nickname,
            birthDate: userData.birthDate,
            mobileNumber: userData.mobileNumber,
            address: userData.address,

            createdAt: userData.createdAt,
            updatedAt: userData.updatedAt,
        };
    }

    async getUserByUsername(username: string, databaseName: string) {
        const account = await this.centralDatabase.db.orm.public.CentralAccount.where({ username }).first();

        if (!account) {
            return null;
        }

        return this.getUserById(account.id, databaseName);
    }

    async getUserByEmail(email: string, databaseName: string) {
        const account = await this.centralDatabase.db.orm.public.CentralAccount.where({ email }).first();

        if (!account) {
            return null;
        }

        return this.getUserById(account.id, databaseName);
    }

    async updateUserById(id: string, databaseName: string, body: UpdateDto) {
        const userDb = this.userDatabase.getDatabase(databaseName);

        await userDb.orm.public.UserData.where({ userId: id }).update({
            fullName: body.fullName,
            nickname: body.nickname,
            birthDate: body.birthDate,
            mobileNumber: body.mobileNumber,
            address: body.address,
        });

        return this.getUserById(id, databaseName);
    }

    async deactivateUserById(id: string) {
        await this.centralDatabase.db.orm.public.CentralAccount.where({ id }).update({
            status: 0,
        });

        await this.centralDatabase.db.orm.public.CentralSession.where({ userId: id }).delete();

        return {
            message: 'Account deactivated successfully.',
        };
    }
}
