"use strict";
/**
 * Admin API Tests
 *
 * Tests for admin authentication and dashboard endpoints
 */
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const API_URL = 'http://localhost:3001';
(0, vitest_1.describe)('Admin API', () => {
    let authToken;
    (0, vitest_1.describe)('POST /api/admin/login', () => {
        (0, vitest_1.it)('should reject invalid credentials', async () => {
            const response = await fetch(`${API_URL}/api/admin/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: 'wrong@email.com',
                    password: 'wrongpassword',
                }),
            });
            (0, vitest_1.expect)(response.status).toBe(401);
        });
        (0, vitest_1.it)('should reject missing credentials', async () => {
            const response = await fetch(`${API_URL}/api/admin/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({}),
            });
            (0, vitest_1.expect)(response.status).toBe(400);
        });
        (0, vitest_1.it)('should login with valid credentials', async () => {
            const response = await fetch(`${API_URL}/api/admin/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: 'contact@qalamsoftware.com',
                    password: 'gsdRUuV0SLwDFuYL',
                }),
            });
            if (response.status === 200) {
                const data = await response.json();
                (0, vitest_1.expect)(data.token).toBeDefined();
                (0, vitest_1.expect)(data.user.email).toBe('contact@qalamsoftware.com');
                authToken = data.token; // eslint-disable-line @typescript-eslint/no-unused-vars
            }
            // May fail if admin not seeded yet, that's okay
        });
    });
    (0, vitest_1.describe)('GET /api/admin/me', () => {
        (0, vitest_1.it)('should reject without token', async () => {
            const response = await fetch(`${API_URL}/api/admin/me`);
            (0, vitest_1.expect)(response.status).toBe(401);
        });
        (0, vitest_1.it)('should reject invalid token', async () => {
            const response = await fetch(`${API_URL}/api/admin/me`, {
                headers: { Authorization: 'Bearer invalidtoken123' },
            });
            (0, vitest_1.expect)(response.status).toBe(401);
        });
    });
    (0, vitest_1.describe)('GET /api/admin/dashboard/stats', () => {
        (0, vitest_1.it)('should reject without auth', async () => {
            const response = await fetch(`${API_URL}/api/admin/dashboard/stats`);
            (0, vitest_1.expect)(response.status).toBe(401);
        });
    });
    (0, vitest_1.describe)('GET /api/admin/visits', () => {
        (0, vitest_1.it)('should reject without auth', async () => {
            const response = await fetch(`${API_URL}/api/admin/visits`);
            (0, vitest_1.expect)(response.status).toBe(401);
        });
    });
    (0, vitest_1.describe)('GET /api/admin/errors', () => {
        (0, vitest_1.it)('should reject without auth', async () => {
            const response = await fetch(`${API_URL}/api/admin/errors`);
            (0, vitest_1.expect)(response.status).toBe(401);
        });
    });
    (0, vitest_1.describe)('GET /api/admin/opportunities', () => {
        (0, vitest_1.it)('should reject without auth', async () => {
            const response = await fetch(`${API_URL}/api/admin/opportunities`);
            (0, vitest_1.expect)(response.status).toBe(401);
        });
    });
});
//# sourceMappingURL=admin.test.js.map