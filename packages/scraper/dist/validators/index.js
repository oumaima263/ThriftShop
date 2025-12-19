"use strict";
/**
 * Code Validator
 *
 * Validates codes every minute to ensure freshness
 * Quickly removes expired codes
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.CodeValidator = void 0;
const database_1 = require("@dealdrop/database");
class CodeValidator {
    /**
     * Validate all active codes
     */
    async validateAllActive() {
        const stats = { validated: 0, expired: 0, failed: 0 };
        try {
            // Get codes that need validation
            const codes = await database_1.prisma.promoCode.findMany({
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
                    await database_1.prisma.promoCode.update({
                        where: { id: code.id },
                        data: { lastVerified: new Date() },
                    });
                    stats.validated++;
                }
                catch (error) {
                    stats.failed++;
                }
            }
        }
        catch (error) {
            console.error('Validation error:', error);
        }
        return stats;
    }
    /**
     * Mark a code as expired
     */
    async markExpired(codeId) {
        await database_1.prisma.promoCode.update({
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
exports.CodeValidator = CodeValidator;
//# sourceMappingURL=index.js.map