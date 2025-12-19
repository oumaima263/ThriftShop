/**
 * Rate Limiter Middleware
 * Simple in-memory rate limiting
 */
import type { Request, Response, NextFunction } from 'express';
export declare function rateLimiter(req: Request, res: Response, next: NextFunction): void | Response<any, Record<string, any>>;
//# sourceMappingURL=rateLimiter.d.ts.map