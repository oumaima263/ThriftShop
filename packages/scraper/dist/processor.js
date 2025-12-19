"use strict";
/**
 * Code Processor
 *
 * Processes discovered codes through the pipeline:
 * DISCOVER -> EVALUATE -> TEST -> PUBLISH
 *
 * Goal: Get codes published within MINUTES of discovery
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.CodeProcessor = void 0;
const database_1 = require("@dealdrop/database");
class CodeProcessor {
    /**
     * Process a discovered code
     */
    async processCode(code) {
        try {
            // Step 1: Find or infer merchant
            const merchant = await this.findMerchant(code);
            if (!merchant) {
                return { approved: false, published: false, reason: 'Could not identify merchant' };
            }
            // Step 2: Check for duplicates (case-insensitive)
            const normalizedCode = code.code.toUpperCase().trim();
            const existing = await database_1.prisma.promoCode.findFirst({
                where: {
                    merchantId: merchant.id,
                    OR: [
                        { code: normalizedCode },
                        { code: code.code }, // Also check original case
                    ],
                },
            });
            if (existing) {
                // Update existing code if this source is more reliable
                if (this.isMoreReliableSource(code.source, existing.source)) {
                    await database_1.prisma.promoCode.update({
                        where: { id: existing.id },
                        data: {
                            sourceUrl: code.sourceUrl,
                            sourceInfluencer: code.sourceInfluencer,
                            lastVerified: new Date(),
                        },
                    });
                }
                return { approved: false, published: false, reason: 'Duplicate code' };
            }
            // Step 3: Quick quality check
            const qualityCheck = this.quickQualityCheck(code);
            if (!qualityCheck.passed) {
                return { approved: false, published: false, reason: qualityCheck.reason };
            }
            // Step 4: Create code entry (normalize code to uppercase)
            const newCode = await database_1.prisma.promoCode.create({
                data: {
                    code: normalizedCode,
                    merchantId: merchant.id,
                    source: code.source,
                    sourceUrl: code.sourceUrl,
                    sourceInfluencer: code.sourceInfluencer,
                    sourceContext: code.sourceContext,
                    discountType: code.discountType || 'PERCENTAGE',
                    discountValue: code.discountValue || 0,
                    description: code.description,
                    validUntil: code.validUntil,
                    isExclusive: code.isExclusive || false,
                    isDirectFromMerchant: code.isDirectFromMerchant || false,
                    emailSource: code.emailSource,
                    processingStatus: 'DISCOVERED',
                    verificationStatus: 'PENDING',
                    discoveredAt: new Date(),
                },
            });
            // Step 5: Fast-track trusted sources
            const trustedSources = [
                'MERCHANT_DIRECT',
                'AFFILIATE_NETWORK',
                'PARTNERSHIP',
                'BRAND_WEBSITE',
            ];
            if (trustedSources.includes(code.source)) {
                // Publish immediately
                await database_1.prisma.promoCode.update({
                    where: { id: newCode.id },
                    data: {
                        processingStatus: 'PUBLISHED',
                        verificationStatus: 'VERIFIED',
                        publishedAt: new Date(),
                        qualityScore: 75, // Start with decent score
                    },
                });
                return { approved: true, published: true };
            }
            // Step 6: Queue for testing (but approve quickly)
            await database_1.prisma.promoCode.update({
                where: { id: newCode.id },
                data: {
                    processingStatus: 'APPROVED',
                    publishedAt: new Date(),
                    qualityScore: 50, // Default score until tested
                },
            });
            // Publish with pending verification
            await database_1.prisma.promoCode.update({
                where: { id: newCode.id },
                data: { processingStatus: 'PUBLISHED' },
            });
            return { approved: true, published: true };
        }
        catch (error) {
            console.error('Code processing error:', error);
            return { approved: false, published: false, reason: 'Processing error' };
        }
    }
    /**
     * Find merchant from code data
     */
    async findMerchant(code) {
        // Try domain first
        if (code.merchantDomain) {
            const merchant = await database_1.prisma.merchant.findFirst({
                where: {
                    OR: [
                        { domain: code.merchantDomain },
                        { alternativeDomains: { has: code.merchantDomain } },
                    ],
                },
            });
            if (merchant)
                return merchant;
        }
        // Try hint
        if (code.merchantHint) {
            const merchant = await database_1.prisma.merchant.findFirst({
                where: {
                    OR: [
                        { name: { contains: code.merchantHint, mode: 'insensitive' } },
                        { slug: { contains: code.merchantHint.toLowerCase() } },
                    ],
                },
            });
            if (merchant)
                return merchant;
        }
        // Try extracting from source URL
        if (code.sourceUrl) {
            try {
                const url = new URL(code.sourceUrl);
                const domain = url.hostname.replace('www.', '');
                const merchant = await database_1.prisma.merchant.findFirst({
                    where: {
                        OR: [
                            { domain },
                            { alternativeDomains: { has: domain } },
                        ],
                    },
                });
                if (merchant)
                    return merchant;
            }
            catch (e) {
                // Invalid URL
            }
        }
        return null;
    }
    /**
     * Quick quality check before processing
     */
    quickQualityCheck(code) {
        // Normalize code first
        const normalized = code.code.toUpperCase().trim();
        // Code format check
        if (normalized.length < 3) {
            return { passed: false, reason: 'Code too short' };
        }
        if (normalized.length > 20) {
            return { passed: false, reason: 'Code too long' };
        }
        if (!/^[A-Z0-9_-]+$/.test(normalized)) {
            return { passed: false, reason: 'Invalid code format' };
        }
        // Expiry check
        if (code.validUntil && new Date(code.validUntil) < new Date()) {
            return { passed: false, reason: 'Code already expired' };
        }
        return { passed: true };
    }
    /**
     * Check if new source is more reliable than existing
     */
    isMoreReliableSource(newSource, existingSource) {
        const reliability = {
            'MERCHANT_DIRECT': 10,
            'PARTNERSHIP': 9,
            'AFFILIATE_NETWORK': 8,
            'BRAND_WEBSITE': 7,
            'BRAND_BLOG': 6,
            'EMAIL_NEWSLETTER': 5,
            'YOUTUBE': 4,
            'TIKTOK': 3,
            'INSTAGRAM': 3,
            'WEBSITE_SCRAPE': 2,
            'USER_SUBMITTED': 1,
            'COMMUNITY_FORUM': 1,
        };
        return (reliability[newSource] || 0) > (reliability[existingSource] || 0);
    }
}
exports.CodeProcessor = CodeProcessor;
//# sourceMappingURL=processor.js.map