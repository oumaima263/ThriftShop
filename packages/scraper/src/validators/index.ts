/**
 * Code Validator
 * 
 * Validates codes every minute to ensure freshness
 * Quickly removes expired codes
 */

import { prisma } from '@dealdrop/database';

export class CodeValidator {
  /**
   * Validate all active codes
   */
  async validateAllActive(): Promise<{ validated: number; expired: number; failed: number }> {
    const stats = { validated: 0, expired: 0, failed: 0 };

    try {
      // Get codes that need validation
      const codes = await prisma.promoCode.findMany({
        where: {
          isActive: true,
          processingStatus: 'PUBLISHED',
          OR: [
            { lastVerified: null },
            { lastVerified: { lt: new Date(Date.now() - 60 * 1000) } },
          ],
        },
        take: 100,
        orderBy: { lastVerified: 'asc' },
      });

      for (const code of codes) {
        try {
          // Check expiry
          if (code.validUntil && new Date(code.validUntil) < new Date()) {
            await this.markExpired(code.id);
            stats.expired++;
            continue;
          }

          // Update last verified
          await prisma.promoCode.update({
            where: { id: code.id },
            data: { lastVerified: new Date() },
          });

          stats.validated++;
        } catch (error) {
          console.warn(`Validation failed for code ${code.id}:`, error instanceof Error ? error.message : error);
          stats.failed++;
        }
      }
    } catch (error) {
      console.error('Validation error:', error);
    }

    return stats;
  }

  /**
   * Mark a code as expired
   */
  async markExpired(codeId: string): Promise<void> {
    await prisma.promoCode.update({
      where: { id: codeId },
      data: {
        verificationStatus: 'EXPIRED',
        processingStatus: 'EXPIRED',
        isActive: false,
        expiryDetectedAt: new Date(),
      },
    });
  }
}

























