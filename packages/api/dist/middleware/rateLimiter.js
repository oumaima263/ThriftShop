"use strict";
/**
 * Rate Limiter Middleware
 * Simple in-memory rate limiting
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.rateLimiter = rateLimiter;
const requestCounts = new Map();
const WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS = 100; // 100 requests per minute
function rateLimiter(req, res, next) {
    const ip = req.ip || req.headers['x-forwarded-for'] || 'unknown';
    const key = `${ip}`;
    const now = Date.now();
    const record = requestCounts.get(key);
    if (!record || now > record.resetTime) {
        requestCounts.set(key, { count: 1, resetTime: now + WINDOW_MS });
        return next();
    }
    if (record.count >= MAX_REQUESTS) {
        return res.status(429).json({
            success: false,
            error: 'Too many requests. Please try again later.',
            retryAfter: Math.ceil((record.resetTime - now) / 1000),
        });
    }
    record.count++;
    next();
}
//# sourceMappingURL=rateLimiter.js.map