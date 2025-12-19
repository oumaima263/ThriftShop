"use strict";
/**
 * Code Auto-Apply Service
 *
 * This service is called by the browser extension when:
 * 1. User lands on a checkout page
 * 2. Extension detects a promo code field
 * 3. Extension requests codes to try
 *
 * Returns codes sorted by likelihood of success AND wraps
 * the merchant link with affiliate tracking.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCodesForAutoApply = getCodesForAutoApply;
exports.reportCodeApplyResult = reportCodeApplyResult;
const database_1 = require("@dealdrop/database");
const affiliateService_1 = require("./affiliateService");
const codeRanking_1 = require("./codeRanking");
/**
 * Get codes for auto-apply at checkout
 */
async function getCodesForAutoApply(request) {
    const { domain, cartValue, country, userId } = request;
    // Clean domain
    const cleanDomain = domain.replace('www.', '').toLowerCase();
    // Find merchant
    const merchant = await database_1.prisma.merchant.findFirst({
        where: {
            OR: [
                { domain: cleanDomain },
                { domain: `www.${cleanDomain}` },
                { alternativeDomains: { has: cleanDomain } },
            ],
        },
    });
    if (!merchant) {
        return {
            codes: [],
            merchant: null,
            affiliateInfo: {
                isAffiliate: false,
                disclosure: '',
            },
        };
    }
    // Get active codes for this merchant
    const codes = await database_1.prisma.promoCode.findMany({
        where: {
            merchantId: merchant.id,
            isActive: true,
            processingStatus: 'PUBLISHED',
            verificationStatus: { in: ['VERIFIED', 'PENDING', 'PARTIAL'] },
            OR: [
                { validUntil: null },
                { validUntil: { gte: new Date() } },
            ],
            // Filter by country if provided
            ...(country && {
                OR: [
                    { applicableCountries: { isEmpty: true } },
                    { applicableCountries: { has: country } },
                ],
                NOT: { excludedCountries: { has: country } },
            }),
            // Filter by cart value if min purchase required
            ...(cartValue && {
                OR: [
                    { minPurchase: null },
                    { minPurchase: { lte: cartValue } },
                ],
            }),
        },
        orderBy: [
            { qualityScore: 'desc' },
            { successRate: 'desc' },
        ],
        take: 10, // Limit to top 10 codes
    });
    // Sort by user benefit (not affiliate commission!)
    const sortedCodes = (0, codeRanking_1.sortCodesByUserBenefit)(codes, 'quality');
    // IMPORTANT: Generate affiliate link with Network Optimizer
    // This ensures we use the BEST network (highest net commission)
    const affiliateResult = await (0, affiliateService_1.generateAffiliateLink)(merchant.id, `https://${merchant.domain}`, undefined);
    return {
        codes: sortedCodes.map(code => ({
            id: code.id,
            code: code.code,
            discountType: code.discountType,
            discountValue: code.discountValue,
            description: code.description || undefined,
            successRate: code.successRate,
            isFirstTimeOnly: code.isFirstTimeOnly ?? false,
            terms: code.terms || undefined,
        })),
        merchant: {
            id: merchant.id,
            name: merchant.name,
            hasAffiliateProgram: merchant.hasAffiliateProgram,
        },
        affiliateInfo: {
            isAffiliate: affiliateResult.isAffiliate,
            disclosure: affiliateResult.disclosure,
            // CRITICAL: Always provide trackingUrl when auto-applying
            // Extension/App must redirect user to this URL before checkout
            // to ensure our affiliate cookie is the last one
            trackingUrl: affiliateResult.isAffiliate ? affiliateResult.affiliateUrl : undefined,
        },
    };
}
/**
 * Report code apply result (for tracking success rates)
 */
async function reportCodeApplyResult(codeId, success, savings, userId) {
    // Update code success/fail count
    await database_1.prisma.promoCode.update({
        where: { id: codeId },
        data: success
            ? { successCount: { increment: 1 } }
            : { failCount: { increment: 1 } },
    });
    // Recalculate success rate
    const code = await database_1.prisma.promoCode.findUnique({
        where: { id: codeId },
        select: { successCount: true, failCount: true },
    });
    if (code) {
        const total = code.successCount + code.failCount;
        const successRate = total > 0 ? code.successCount / total : 0;
        await database_1.prisma.promoCode.update({
            where: { id: codeId },
            data: {
                successRate,
                qualityScore: await (0, codeRanking_1.calculateQualityScore)(codeId),
            },
        });
    }
    // Log usage
    if (userId) {
        await database_1.prisma.codeUsage.create({
            data: {
                promoCodeId: codeId,
                userId,
                platform: 'WEB_EXTENSION',
                usageType: 'APPLY',
                success,
                savings,
            },
        });
    }
    // If successful, track potential affiliate conversion
    if (success && savings && savings > 0) {
        const codeWithMerchant = await database_1.prisma.promoCode.findUnique({
            where: { id: codeId },
            include: { merchant: true },
        });
        if (codeWithMerchant?.merchant.hasAffiliateProgram) {
            // Log potential conversion (actual conversion tracked via affiliate network)
            await database_1.prisma.auditLog.create({
                data: {
                    action: 'affiliate.potential_conversion',
                    entityType: 'PromoCode',
                    entityId: codeId,
                    userId,
                    details: {
                        merchantId: codeWithMerchant.merchantId,
                        savings,
                        timestamp: new Date().toISOString(),
                    },
                },
            });
        }
    }
}
//# sourceMappingURL=codeAutoApply.js.map