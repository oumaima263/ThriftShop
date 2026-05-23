"use strict";
/**
 * Promo Codes API Routes
 *
 * IMPORTANT: Code ranking is based on USER BENEFIT, not affiliate commission.
 * Affiliate status is always disclosed transparently.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.codesRouter = void 0;
const express_1 = require("express");
const database_1 = require("@dealdrop/database");
const codeRanking_1 = require("../services/codeRanking");
const codeValidation_1 = require("../services/codeValidation");
const analytics_1 = require("../services/analytics");
exports.codesRouter = (0, express_1.Router)();
/**
 * GET /api/codes
 * Get all active promo codes with transparent affiliate disclosure
 */
exports.codesRouter.get('/', async (req, res, next) => {
    try {
        const { category, country, source, page = '1', limit = '20', sortBy = 'quality', // 'quality', 'newest', 'discount', 'popularity'
         } = req.query;
        const pageNum = parseInt(page);
        const limitNum = Math.min(parseInt(limit), 100);
        const where = {
            isActive: true,
            processingStatus: 'PUBLISHED',
            OR: [
                { validUntil: null },
                { validUntil: { gte: new Date() } },
            ],
        };
        if (category) {
            where.merchant = { category: { slug: category } };
        }
        if (country) {
            where.OR = [
                { applicableCountries: { isEmpty: true } },
                { applicableCountries: { has: country } },
            ];
            where.NOT = { excludedCountries: { has: country } };
        }
        if (source) {
            where.source = source;
        }
        const [codes, total] = await Promise.all([
            database_1.prisma.promoCode.findMany({
                where,
                include: {
                    merchant: {
                        select: {
                            id: true,
                            name: true,
                            slug: true,
                            domain: true,
                            logo: true,
                            hasAffiliateProgram: true, // TRANSPARENCY: Show if merchant has affiliate
                        },
                    },
                    feedback: {
                        select: {
                            worked: true,
                            createdAt: true,
                        },
                        orderBy: { createdAt: 'desc' },
                        take: 10,
                    },
                    _count: {
                        select: {
                            feedback: true,
                            usages: true,
                        },
                    },
                },
                skip: (pageNum - 1) * limitNum,
                take: limitNum,
            }),
            database_1.prisma.promoCode.count({ where }),
        ]);
        // Sort by USER BENEFIT, not affiliate status
        const sortedCodes = (0, codeRanking_1.sortCodesByUserBenefit)(codes, sortBy);
        // Transform with transparent affiliate disclosure
        const transformedCodes = sortedCodes.map(code => ({
            id: code.id,
            code: code.code,
            merchant: code.merchant ? {
                id: code.merchant.id,
                name: code.merchant.name,
                slug: code.merchant.slug,
                domain: code.merchant.domain,
                logo: code.merchant.logo,
            } : null,
            discount: {
                type: code.discountType,
                value: code.discountValue,
                currency: code.currency,
                minPurchase: code.minPurchase,
                maxDiscount: code.maxDiscount,
            },
            validity: {
                from: code.validFrom,
                until: code.validUntil,
                isExpiringSoon: code.validUntil
                    ? new Date(code.validUntil).getTime() - Date.now() < 24 * 60 * 60 * 1000
                    : false,
            },
            conditions: {
                isFirstTimeOnly: code.isFirstTimeOnly,
                isExclusive: code.isExclusive,
                isStackable: code.isStackable,
                requiresAccount: code.requiresAccount,
                terms: code.terms,
            },
            source: {
                type: code.source,
                influencer: code.sourceInfluencer,
                platform: code.sourcePlatform,
            },
            // TRANSPARENCY: Clear affiliate disclosure
            affiliate: {
                isAffiliateLink: code.merchant?.hasAffiliateProgram ?? false,
                disclosure: code.merchant?.hasAffiliateProgram
                    ? 'This is an affiliate link. DealDrop may earn a commission at no extra cost to you.'
                    : 'This is NOT an affiliate link. We share this code purely because it benefits you.',
            },
            // PUBLIC feedback visibility
            feedback: {
                successRate: code.successRate,
                totalReports: code._count?.feedback ?? 0,
                recentFeedback: (code.feedback ?? []).slice(0, 5).map((f) => ({
                    worked: f.worked,
                    when: f.createdAt ? getRelativeTime(f.createdAt) : 'unknown',
                })),
                usageCount: code._count?.usages ?? 0,
            },
            quality: {
                score: code.qualityScore,
                verificationStatus: code.verificationStatus,
                lastVerified: code.lastVerified,
            },
            description: code.description,
            publishedAt: code.publishedAt,
        }));
        res.json({
            success: true,
            data: transformedCodes,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages: Math.ceil(total / limitNum),
            },
            transparency: {
                affiliateCount: transformedCodes.filter(c => c.affiliate.isAffiliateLink).length,
                nonAffiliateCount: transformedCodes.filter(c => !c.affiliate.isAffiliateLink).length,
                note: 'Codes are ranked by quality and user benefit, not by affiliate status.',
            },
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * GET /api/codes/merchant/:domain
 * Get codes for a specific merchant (used by extension)
 */
exports.codesRouter.get('/merchant/:domain', async (req, res, next) => {
    try {
        const { domain } = req.params;
        const cleanDomain = domain.replace('www.', '').toLowerCase();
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
            return res.json({
                success: true,
                data: { codes: [], merchant: null },
                message: 'No codes found for this merchant',
            });
        }
        const codes = await database_1.prisma.promoCode.findMany({
            where: {
                merchantId: merchant.id,
                isActive: true,
                processingStatus: 'PUBLISHED',
                OR: [
                    { validUntil: null },
                    { validUntil: { gte: new Date() } },
                ],
                // Filter by applicable domains (if specified)
                AND: [
                    {
                        OR: [
                            { applicableDomains: { isEmpty: true } },
                            { applicableDomains: { has: cleanDomain } },
                        ],
                    },
                ],
            },
            include: {
                feedback: {
                    select: { worked: true, domain: true },
                    take: 100,
                },
            },
            orderBy: [
                { qualityScore: 'desc' },
                { successRate: 'desc' },
            ],
        });
        // Sort by user benefit
        const sortedCodes = (0, codeRanking_1.sortCodesByUserBenefit)(codes, 'quality');
        res.json({
            success: true,
            data: {
                codes: sortedCodes.map(code => ({
                    id: code.id,
                    code: code.code,
                    discountType: code.discountType,
                    discountValue: code.discountValue,
                    currency: code.currency,
                    description: code.description,
                    terms: code.terms,
                    successRate: code.successRate,
                    isFirstTimeOnly: code.isFirstTimeOnly,
                    isExclusive: code.isExclusive,
                    validUntil: code.validUntil,
                    // Transparent feedback
                    feedbackSummary: {
                        worked: (code.feedback ?? []).filter((f) => f.worked).length,
                        didNotWork: (code.feedback ?? []).filter((f) => !f.worked).length,
                    },
                })),
                merchant: {
                    id: merchant.id,
                    name: merchant.name,
                    domain: merchant.domain,
                    logo: merchant.logo,
                    hasAffiliateProgram: merchant.hasAffiliateProgram,
                    affiliateDisclosure: merchant.hasAffiliateProgram
                        ? 'DealDrop may earn a commission from purchases. This does not affect code quality or your price.'
                        : null,
                },
            },
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * GET /api/codes/:id
 * Get single code with full transparency
 */
exports.codesRouter.get('/:id', async (req, res, next) => {
    try {
        const { id } = req.params;
        const code = await database_1.prisma.promoCode.findUnique({
            where: { id },
            include: {
                merchant: true,
                feedback: {
                    orderBy: { createdAt: 'desc' },
                    take: 50,
                    include: {
                        user: {
                            select: { name: true, reputation: true },
                        },
                    },
                },
                testResults: {
                    orderBy: { testedAt: 'desc' },
                    take: 10,
                },
            },
        });
        if (!code) {
            return res.status(404).json({
                success: false,
                error: 'Code not found',
            });
        }
        // Track view
        await (0, analytics_1.trackUsage)(code.id, 'VIEW', req);
        res.json({
            success: true,
            data: {
                ...code,
                // Full transparency section
                transparency: {
                    isAffiliateLink: code.merchant.hasAffiliateProgram,
                    affiliateDisclosure: code.merchant.hasAffiliateProgram
                        ? 'This is an affiliate link. If you make a purchase, DealDrop may receive a small commission at no additional cost to you. This does not influence which codes we show or how we rank them.'
                        : 'This is NOT an affiliate link. We share this code solely because we believe it benefits you.',
                    howWeRank: 'Codes are ranked based on: 1) Success rate from user feedback, 2) Discount value, 3) Freshness, 4) Verification status. Affiliate status does NOT affect ranking.',
                    feedbackIsPublic: true,
                    lastVerified: code.lastVerified,
                },
                // Public feedback
                publicFeedback: {
                    summary: {
                        totalReports: code.feedback.length,
                        worked: code.feedback.filter((f) => f.worked).length,
                        didNotWork: code.feedback.filter((f) => !f.worked).length,
                        successRate: code.successRate,
                    },
                    recent: code.feedback.map((f) => ({
                        worked: f.worked,
                        comment: f.comment,
                        when: getRelativeTime(f.createdAt),
                        userReputation: f.user?.reputation || 0,
                    })),
                },
            },
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * POST /api/codes/verify
 * Verify a code works (for extension auto-testing)
 */
exports.codesRouter.post('/verify', async (req, res, next) => {
    try {
        const { code, merchantId, cartValue } = req.body;
        const result = await (0, codeValidation_1.validateCode)(code, merchantId, cartValue);
        res.json({
            success: true,
            data: result,
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * POST /api/codes/usage
 * Track code usage (privacy-respecting)
 */
exports.codesRouter.post('/usage', async (req, res, next) => {
    try {
        const { codeId, success, savings, platform, usageType } = req.body;
        // Privacy: We only track minimal, anonymized data
        await (0, analytics_1.trackUsage)(codeId, usageType || 'APPLY', req, {
            success,
            savings,
            platform,
        });
        // Update code success metrics
        if (success !== undefined) {
            await database_1.prisma.promoCode.update({
                where: { id: codeId },
                data: {
                    successCount: success ? { increment: 1 } : undefined,
                    failCount: !success ? { increment: 1 } : undefined,
                },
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
        }
        res.json({ success: true });
    }
    catch (error) {
        next(error);
    }
});
/**
 * POST /api/codes/submit
 * User-submitted codes (community contribution)
 */
exports.codesRouter.post('/submit', async (req, res, next) => {
    try {
        const { code, merchantDomain, discountType, discountValue, description, sourceUrl, } = req.body;
        // Find or create merchant
        let merchant = await database_1.prisma.merchant.findFirst({
            where: {
                OR: [
                    { domain: merchantDomain },
                    { alternativeDomains: { has: merchantDomain } },
                ],
            },
        });
        if (!merchant) {
            // Create basic merchant entry
            merchant = await database_1.prisma.merchant.create({
                data: {
                    name: merchantDomain.split('.')[0],
                    slug: merchantDomain.replace(/\./g, '-'),
                    domain: merchantDomain,
                    categoryId: 'default', // Will need a default category
                    isActive: true,
                },
            });
        }
        // Check for duplicate
        const existing = await database_1.prisma.promoCode.findUnique({
            where: {
                code_merchantId: {
                    code,
                    merchantId: merchant.id,
                },
            },
        });
        if (existing) {
            return res.status(409).json({
                success: false,
                error: 'This code already exists for this merchant',
            });
        }
        // Create submitted code (pending review)
        const newCode = await database_1.prisma.promoCode.create({
            data: {
                code,
                merchantId: merchant.id,
                discountType: discountType || 'PERCENTAGE',
                discountValue: discountValue || 0,
                description,
                source: 'USER_SUBMITTED',
                sourceUrl,
                processingStatus: 'DISCOVERED', // Needs review
                verificationStatus: 'PENDING',
                // submittedById: req.user?.id, // If authenticated
            },
        });
        res.status(201).json({
            success: true,
            data: newCode,
            message: 'Thank you! Your code has been submitted for review. We\'ll verify it shortly.',
        });
    }
    catch (error) {
        next(error);
    }
});
// Helper function
function getRelativeTime(date) {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    if (minutes < 1)
        return 'just now';
    if (minutes < 60)
        return `${minutes}m ago`;
    if (hours < 24)
        return `${hours}h ago`;
    if (days < 7)
        return `${days}d ago`;
    return new Date(date).toLocaleDateString();
}
//# sourceMappingURL=codes.js.map