import 'dotenv/config';

import { contractFromJson } from '@prisma/orm-postgres/static';
import postgres from '@prisma/orm-postgres/runtime';

import contractJson from './contract.json' with { type: 'json' };
import type { Contract } from './contract.d.js';

export const contract = contractFromJson<Contract>(contractJson);

export const db = postgres({
    contract,
    url: process.env['DATABASE_URL']!,
});
