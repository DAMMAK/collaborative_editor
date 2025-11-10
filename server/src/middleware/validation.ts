import { Request, Response, NextFunction } from 'express';
import { AppError } from './errorHandler.js';

/**
 * Validation schemas
 */
const schemas = {
    pushSteps: {
        version: (val: any) => typeof val === 'number' && val >= 0,
        clientID: (val: any) => typeof val === 'string' && val.length > 0,
        steps: (val: any) => Array.isArray(val) && val.length > 0,
    },
    getSteps: {
        version: (val: any) =>
            val === undefined ||
            (typeof parseInt(val) === 'number' && parseInt(val) >= 0),
    },
};

/**
 * Validate request body against schema
 */
export const validateBody = (schemaName: keyof typeof schemas) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const schema = schemas[schemaName];
        const errors: string[] = [];

        for (const [field, validator] of Object.entries(schema)) {
            if (!validator(req.body[field])) {
                errors.push(`Invalid field: ${field}`);
            }
        }

        if (errors.length > 0) {
            throw new AppError(400, errors.join(', '));
        }

        next();
    };
};

/**
 * Validate query parameters
 */
export const validateQuery = (schemaName: keyof typeof schemas) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const schema = schemas[schemaName];
        const errors: string[] = [];

        for (const [field, validator] of Object.entries(schema)) {
            if (!validator(req.query[field])) {
                errors.push(`Invalid query parameter: ${field}`);
            }
        }

        if (errors.length > 0) {
            throw new AppError(400, errors.join(', '));
        }

        next();
    };
};

/**
 * Rate limiting per client
 */
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export const rateLimit = (maxRequests: number, windowMs: number) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const clientId = req.body.clientID || req.ip || 'unknown';
        const now = Date.now();

        const clientData = rateLimitMap.get(clientId);

        if (!clientData || now > clientData.resetTime) {
            rateLimitMap.set(clientId, {
                count: 1,
                resetTime: now + windowMs,
            });
            return next();
        }

        if (clientData.count >= maxRequests) {
            throw new AppError(429, 'Too many requests');
        }

        clientData.count++;
        next();
    };
};