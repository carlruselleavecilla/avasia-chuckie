import type { Request } from 'express';

export interface AuthenticatedRequest extends Request {
    user?: {
        userCredentialId: number;
        sessionId: number;
    };
}
