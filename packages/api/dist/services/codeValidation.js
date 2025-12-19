"use strict";
/**
 * Code Validation Service
 *
 * Swift testing and validation of promo codes
 * We recognize codes can expire quickly, so we:
 * 1. Validate codes within minutes of discovery
 * 2. Re-validate regularly (every minute for active codes)
 * 3. Remove expired codes promptly
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateCode = validateCode;
exports.processNewCode = processNewCode;
exports.batchValidateCodes = batchValidateCodes;
const database_1 = require("@dealdrop/database");
/**
 * Validate a promo code
 */
async function validateCode(code, merchantId, cartValue) {
    // Find the code
    const promoCode = await database_1.prisma.promoCode.findFirst({
        where: {
            code,
            merchantId,
        },
        include: {
            merchant: true,
            testResults: {
                orderBy: { testedAt: 'desc' },
                take: 1,
            },
        },
    });
    if (!promoCode) {
        return {
            valid: false,
            status: 'INVALID',
            message: 'Code not found',
        };
    }
    // Check expiry
    if (promoCode.validUntil && new Date(promoCode.validUntil) < new Date()) {
        await database_1.prisma.promoCode.update({
            where: { id: promoCode.id },
            data: {
                verificationStatus: 'EXPIRED',
                processingStatus: 'EXPIRED',
                expiryDetectedAt: new Date(),
            },
        });
        return {
            valid: false,
            status: 'EXPIRED',
            message: 'This code has expired',
        };
    }
    // Check minimum purchase
    if (promoCode.minPurchase && cartValue && cartValue < promoCode.minPurchase) {
        return {
            valid: false,
            status: 'CONDITIONAL',
            message: `Minimum purchase of €${promoCode.minPurchase} required`,
            details: {
                conditions: [`Minimum purchase: €${promoCode.minPurchase}`],
            },
        };
    }
    // Check first-time only
    if (promoCode.isFirstTimeOnly) {
        return {
            valid: true,
            status: 'CONDITIONAL',
            message: 'This code is for first-time customers only',
            details: {
                conditions: ['First-time customers only'],
            },
        };
    }
    // Return based on last test result
    const lastTest = promoCode.testResults[0];
    if (lastTest) {
        const hoursSinceTest = (Date.now() - new Date(lastTest.testedAt).getTime()) / (1000 * 60 * 60);
        if (hoursSinceTest < 1 && lastTest.result === 'SUCCESS') {
            return {
                valid: true,
                status: 'VERIFIED',
                message: 'Code verified and working',
                details: {
                    discountApplied: lastTest.discountApplied || undefined,
                },
            };
        }
    }
    // Return based on success rate
    if (promoCode.successRate >= 0.8) {
        return {
            valid: true,
            status: 'VERIFIED',
            message: `${Math.round(promoCode.successRate * 100)}% success rate from user feedback`,
        };
    }
    else if (promoCode.successRate >= 0.5) {
        return {
            valid: true,
            status: 'PARTIAL',
            message: 'This code works for some users. Results may vary.',
        };
    }
    else if (promoCode.successRate > 0) {
        return {
            valid: true,
            status: 'CONDITIONAL',
            message: 'This code has limited success. Check conditions carefully.',
        };
    }
    // Default to pending if no data
    return {
        valid: true,
        status: 'PENDING',
        message: 'This code has not been fully verified yet',
    };
}
/**
 * Process newly discovered codes
 * Goal: Get codes out within MINUTES of discovery
 */
async function processNewCode(codeId) {
    const code = await database_1.prisma.promoCode.findUnique({
        where: { id: codeId },
        include: { merchant: true },
    });
    if (!code)
        return;
    // Quick validation checks
    const issues = [];
    // Check for obviously expired codes
    if (code.validUntil && new Date(code.validUntil) < new Date()) {
        issues.push('Code appears to be expired');
    }
    // Check for duplicate codes
    const duplicates = await database_1.prisma.promoCode.count({
        where: {
            code: code.code,
            merchantId: code.merchantId,
            id: { not: code.id },
            processingStatus: 'PUBLISHED',
        },
    });
    if (duplicates > 0) {
        issues.push('Duplicate code already exists');
    }
    // If no issues, fast-track to publishing
    if (issues.length === 0) {
        await database_1.prisma.promoCode.update({
            where: { id: codeId },
            data: {
                processingStatus: 'APPROVED',
                publishedAt: new Date(),
                verificationStatus: 'PENDING',
            },
        });
        // Immediately publish if from trusted source
        const trustedSources = [
            'MERCHANT_DIRECT',
            'AFFILIATE_NETWORK',
            'PARTNERSHIP',
        ];
        if (trustedSources.includes(code.source)) {
            await database_1.prisma.promoCode.update({
                where: { id: codeId },
                data: {
                    processingStatus: 'PUBLISHED',
                    verificationStatus: 'VERIFIED',
                },
            });
        }
    }
    else {
        // Mark for manual review
        await database_1.prisma.promoCode.update({
            where: { id: codeId },
            data: {
                processingStatus: 'EVALUATING',
                rejectionReason: issues.join('; '),
            },
        });
    }
}
/**
 * Batch validate codes (run every minute)
 */
async function batchValidateCodes() {
    const stats = { validated: 0, expired: 0, failed: 0 };
    // Get codes that need validation
    const codesToValidate = await database_1.prisma.promoCode.findMany({
        where: {
            isActive: true,
            processingStatus: 'PUBLISHED',
            OR: [
                { lastVerified: null },
                { lastVerified: { lt: new Date(Date.now() - 60 * 1000) } }, // Not verified in last minute
            ],
        },
        take: 100, // Process in batches
        orderBy: { lastVerified: 'asc' },
    });
    for (const code of codesToValidate) {
        try {
            // Check if expired
            if (code.validUntil && new Date(code.validUntil) < new Date()) {
                await database_1.prisma.promoCode.update({
                    where: { id: code.id },
                    data: {
                        verificationStatus: 'EXPIRED',
                        processingStatus: 'EXPIRED',
                        isActive: false,
                        lastVerified: new Date(),
                    },
                });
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
    return stats;
}
//# sourceMappingURL=codeValidation.js.map