import { Injectable, OnModuleDestroy } from '@nestjs/common';

import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';

import { Pool } from 'pg';

const executeFile = promisify(execFile);

@Injectable()
export class UserDatabaseProvisioner implements OnModuleDestroy {
    private readonly pool = new Pool({
        connectionString: process.env['DATABASE_URL']!,
    });

    private readonly serverRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../../../');

    private readonly prismaCli = this.resolvePrismaCli();

    private resolvePrismaCli(): string {
        const packagePath = resolve(this.serverRoot, 'node_modules/prisma/package.json');

        const packageJson = JSON.parse(readFileSync(packagePath, 'utf8')) as {
            bin?: string | Record<string, string>;
        };

        const executable = typeof packageJson.bin === 'string' ? packageJson.bin : packageJson.bin?.prisma;

        if (!executable) {
            throw new Error('Could not locate the Prisma CLI executable.');
        }

        return resolve(dirname(packagePath), executable);
    }

    private validateDatabaseName(databaseName: string): void {
        if (!/^[a-zA-Z0-9_-]{1,63}$/.test(databaseName)) {
            throw new Error('Invalid database name.');
        }
    }

    async createDatabase(databaseName: string): Promise<void> {
        this.validateDatabaseName(databaseName);

        const existingDatabase = await this.pool.query('SELECT 1 FROM pg_database WHERE datname = $1', [databaseName]);

        if (existingDatabase.rowCount) {
            throw new Error('Database already exists.');
        }

        await this.pool.query(`CREATE DATABASE "${databaseName}"`);

        try {
            const databaseUrl = new URL(process.env['DATABASE_URL']!);
            databaseUrl.pathname = `/${databaseName}`;

            await executeFile(process.execPath, [this.prismaCli, 'db', 'init', '--config', resolve(this.serverRoot, 'prisma.user.config.ts'), '--db', databaseUrl.toString(), '--no-advance-ref', '--json'], {
                cwd: this.serverRoot,
                env: process.env,
                windowsHide: true,
            });
        } catch (error) {
            await this.dropDatabase(databaseName);
            throw error;
        }
    }

    async dropDatabase(databaseName: string): Promise<void> {
        this.validateDatabaseName(databaseName);

        await this.pool.query(`DROP DATABASE IF EXISTS "${databaseName}" WITH (FORCE)`);
    }

    async onModuleDestroy() {
        await this.pool.end();
    }
}
