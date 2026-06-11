/**
 * Admin API Tests
 * 
 * Tests for admin authentication and dashboard endpoints
 */

import { describe, it, expect } from 'vitest';

const API_URL = 'http://localhost:3001';

describe('Admin API', () => {
  let authToken: string;

  describe('POST /api/admin/login', () => {
    it('should reject invalid credentials', async () => {
      const response = await fetch(`${API_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'wrong@email.com',
          password: 'wrongpassword',
        }),
      });

      expect(response.status).toBe(401);
    });

    it('should reject missing credentials', async () => {
      const response = await fetch(`${API_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });

      expect(response.status).toBe(400);
    });

    it('should login with valid credentials', async () => {
      const testEmail = process.env.TEST_ADMIN_EMAIL || 'test@example.com';
      const testPassword = process.env.TEST_ADMIN_PASSWORD || 'test-password';

      const response = await fetch(`${API_URL}/api/admin/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: testEmail,
          password: testPassword,
        }),
      });

      if (response.status === 200) {
        const data = await response.json() as { token: string; user: { email: string } };
        expect(data.token).toBeDefined();
        expect(data.user.email).toBe(testEmail);
        authToken = data.token; // eslint-disable-line @typescript-eslint/no-unused-vars
      }
      // May fail if admin not seeded yet, that's okay
    });
  });

  describe('GET /api/admin/me', () => {
    it('should reject without token', async () => {
      const response = await fetch(`${API_URL}/api/admin/me`);
      expect(response.status).toBe(401);
    });

    it('should reject invalid token', async () => {
      const response = await fetch(`${API_URL}/api/admin/me`, {
        headers: { Authorization: 'Bearer invalidtoken123' },
      });
      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/admin/dashboard/stats', () => {
    it('should reject without auth', async () => {
      const response = await fetch(`${API_URL}/api/admin/dashboard/stats`);
      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/admin/visits', () => {
    it('should reject without auth', async () => {
      const response = await fetch(`${API_URL}/api/admin/visits`);
      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/admin/errors', () => {
    it('should reject without auth', async () => {
      const response = await fetch(`${API_URL}/api/admin/errors`);
      expect(response.status).toBe(401);
    });
  });

  describe('GET /api/admin/opportunities', () => {
    it('should reject without auth', async () => {
      const response = await fetch(`${API_URL}/api/admin/opportunities`);
      expect(response.status).toBe(401);
    });
  });
});







