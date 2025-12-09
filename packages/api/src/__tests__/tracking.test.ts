/**
 * Tracking API Tests
 * 
 * Tests for merchant visit logging and error tracking
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';

const API_URL = 'http://localhost:3001';

describe('Tracking API', () => {
  describe('POST /api/tracking/visit', () => {
    it('should log a merchant visit', async () => {
      const response = await fetch(`${API_URL}/api/tracking/visit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain: 'zalando.fr',
          platform: 'CHROME_EXTENSION',
          country: 'FR',
          locale: 'fr-FR',
          pageType: 'CHECKOUT',
          promoFieldDetected: true,
          codeApplied: false,
        }),
      });

      expect(response.status).toBe(200);
      const data = await response.json() as { success: boolean };
      expect(data.success).toBe(true);
    });

    it('should reject visit without required fields', async () => {
      const response = await fetch(`${API_URL}/api/tracking/visit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          // Missing domain and platform
          country: 'FR',
        }),
      });

      expect(response.status).toBe(400);
    });

    it('should normalize domain correctly', async () => {
      const response = await fetch(`${API_URL}/api/tracking/visit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain: 'https://www.zalando.fr/checkout',
          platform: 'CHROME_EXTENSION',
        }),
      });

      expect(response.status).toBe(200);
    });
  });

  describe('POST /api/tracking/error', () => {
    it('should log an error', async () => {
      const response = await fetch(`${API_URL}/api/tracking/error`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'CODE_INJECTION_FAILED',
          message: 'Could not find promo code input field',
          platform: 'CHROME_EXTENSION',
          domain: 'example.com',
          browser: 'Chrome',
          os: 'Windows',
        }),
      });

      expect(response.status).toBe(200);
      const data = await response.json() as { success: boolean };
      expect(data.success).toBe(true);
    });

    it('should reject error without required fields', async () => {
      const response = await fetch(`${API_URL}/api/tracking/error`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          // Missing type and message
          platform: 'CHROME_EXTENSION',
        }),
      });

      expect(response.status).toBe(400);
    });
  });

  describe('POST /api/tracking/batch', () => {
    it('should process batch of visits and errors', async () => {
      const response = await fetch(`${API_URL}/api/tracking/batch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          visits: [
            { domain: 'amazon.fr', platform: 'CHROME_EXTENSION' },
            { domain: 'nike.com', platform: 'CHROME_EXTENSION' },
          ],
          errors: [
            { type: 'TIMEOUT', message: 'Request timed out', platform: 'CHROME_EXTENSION' },
          ],
        }),
      });

      expect(response.status).toBe(200);
      const data = await response.json() as { success: boolean; processed: { visits: number; errors: number } };
      expect(data.success).toBe(true);
      expect(data.processed.visits).toBe(2);
      expect(data.processed.errors).toBe(1);
    });
  });
});







