import { randomBytes } from 'crypto';

export function generateSessionToken() {
    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    return {
        token,
        expiresAt,
    };
}
