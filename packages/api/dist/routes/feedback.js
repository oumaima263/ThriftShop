"use strict";
/**
 * User Feedback API Routes
 *
 * TRANSPARENCY: All feedback is publicly visible to help other shoppers
 * make informed decisions about which codes to use.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.feedbackRouter = void 0;
const express_1 = require("express");
const database_1 = require("@dealdrop/database");
exports.feedbackRouter = (0, express_1.Router)();
/**
 * POST /api/feedback
 * Submit feedback on a code (publicly visible)
 */
exports.feedbackRouter.post('/', async (req, res, next) => {
    try {
        const { codeId, worked, discountReceived, comment, orderValue, country, } = req.body;
        // Validate code exists
        const code = await database_1.prisma.promoCode.findUnique({
            where: { id: codeId },
        });
        if (!code) {
            return res.status(404).json({
                success: false,
                error: 'Code not found',
            });
        }
        // Get or create anonymous user for tracking
        const anonymousId = req.headers['x-anonymous-id'] ||
            `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        let user = await database_1.prisma.user.findFirst({
            where: { anonymousId },
        });
        if (!user) {
            user = await database_1.prisma.user.create({
                data: {
                    anonymousId,
                    locale: req.headers['accept-language']?.split(',')[0] || 'en',
                },
            });
        }
        // Create feedback
        const feedback = await database_1.prisma.codeFeedback.create({
            data: {
                promoCodeId: codeId,
                userId: user.id,
                feedbackType: worked ? 'WORKED' : 'DID_NOT_WORK',
                worked,
                discountReceived,
                comment,
                orderValue,
                country,
            },
        });
        // Update code success rate
        const allFeedback = await database_1.prisma.codeFeedback.findMany({
            where: { promoCodeId: codeId },
            select: { worked: true },
        });
        const workedCount = allFeedback.filter((f) => f.worked).length;
        const successRate = allFeedback.length > 0
            ? workedCount / allFeedback.length
            : 0;
        await database_1.prisma.promoCode.update({
            where: { id: codeId },
            data: {
                successRate,
                successCount: workedCount,
                failCount: allFeedback.length - workedCount,
            },
        });
        // Update user stats
        await database_1.prisma.user.update({
            where: { id: user.id },
            data: {
                points: { increment: 5 }, // Reward for feedback
                reputation: { increment: 1 },
            },
        });
        res.status(201).json({
            success: true,
            data: feedback,
            message: 'Thank you for your feedback! It helps other shoppers make better decisions.',
            userReward: {
                pointsEarned: 5,
                message: 'You earned 5 points for helping the community!',
            },
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * POST /api/feedback/quick
 * Quick feedback from extension/mobile (supports anonymous, includes domain/error tracking)
 * Used by extension and mobile apps to report code success/failure
 */
exports.feedbackRouter.post('/quick', async (req, res, next) => {
    try {
        const { codeId, worked, domain, country, errorMessage, platform, // 'EXTENSION', 'MOBILE_IOS', 'MOBILE_ANDROID'
        appVersion, } = req.body;
        const userAgent = req.headers['user-agent'];
        const userId = req.headers['x-user-id'];
        // Validate code exists
        const code = await database_1.prisma.promoCode.findUnique({
            where: { id: codeId },
        });
        if (!code) {
            return res.status(404).json({
                success: false,
                error: 'Code not found',
            });
        }
        // Create feedback (anonymous allowed)
        const feedback = await database_1.prisma.codeFeedback.create({
            data: {
                promoCodeId: codeId,
                userId: userId || null,
                feedbackType: worked ? 'WORKED' : 'DID_NOT_WORK',
                worked,
                domain,
                country,
                errorMessage,
                platform: platform || 'EXTENSION',
                appVersion,
                userAgent,
            },
        });
        // Update success rate
        const allFeedback = await database_1.prisma.codeFeedback.findMany({
            where: { promoCodeId: codeId },
            select: { worked: true },
        });
        const workedCount = allFeedback.filter((f) => f.worked).length;
        const successRate = allFeedback.length > 0
            ? workedCount / allFeedback.length
            : 0;
        await database_1.prisma.promoCode.update({
            where: { id: codeId },
            data: {
                successRate,
                successCount: workedCount,
                failCount: allFeedback.length - workedCount,
                usageCount: { increment: 1 },
            },
        });
        // If failed on specific domain, log for analysis
        if (!worked && domain) {
            const domainFailures = await database_1.prisma.codeFeedback.count({
                where: { promoCodeId: codeId, domain, worked: false },
            });
            if (domainFailures >= 3) {
                // Log for admin review - potential geo-restriction
                await database_1.prisma.errorLog.create({
                    data: {
                        errorType: 'CODE_DOMAIN_FAILURE',
                        message: `Code consistently fails on ${domain}`,
                        details: { codeId, domain, failures: domainFailures, errorMessage },
                        severity: 'INFO',
                    },
                });
            }
        }
        res.json({
            success: true,
            data: { feedbackId: feedback.id },
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * GET /api/feedback/code/:codeId
 * Get all public feedback for a code
 */
exports.feedbackRouter.get('/code/:codeId', async (req, res, next) => {
    try {
        const { codeId } = req.params;
        const { page = '1', limit = '20' } = req.query;
        const pageNum = parseInt(page);
        const limitNum = Math.min(parseInt(limit), 100);
        const [feedback, total] = await Promise.all([
            database_1.prisma.codeFeedback.findMany({
                where: { promoCodeId: codeId },
                include: {
                    user: {
                        select: {
                            name: true,
                            reputation: true,
                            tier: true,
                        },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip: (pageNum - 1) * limitNum,
                take: limitNum,
            }),
            database_1.prisma.codeFeedback.count({ where: { promoCodeId: codeId } }),
        ]);
        // Calculate summary
        const allFeedback = await database_1.prisma.codeFeedback.findMany({
            where: { promoCodeId: codeId },
            select: { worked: true, discountReceived: true },
        });
        const workedCount = allFeedback.filter((f) => f.worked).length;
        const avgDiscount = allFeedback
            .filter((f) => f.discountReceived)
            .reduce((sum, f) => sum + (f.discountReceived || 0), 0) /
            (allFeedback.filter((f) => f.discountReceived).length || 1);
        res.json({
            success: true,
            data: {
                feedback: feedback.map((f) => ({
                    id: f.id,
                    worked: f.worked,
                    feedbackType: f.feedbackType,
                    comment: f.comment,
                    discountReceived: f.discountReceived,
                    helpfulCount: f.helpfulCount,
                    createdAt: f.createdAt,
                    user: f.user ? {
                        name: f.user.name || 'Anonymous Shopper',
                        reputation: f.user.reputation,
                        tier: f.user.tier,
                    } : null,
                })),
                summary: {
                    total: allFeedback.length,
                    worked: workedCount,
                    didNotWork: allFeedback.length - workedCount,
                    successRate: allFeedback.length > 0 ? workedCount / allFeedback.length : 0,
                    avgDiscountReceived: avgDiscount,
                },
            },
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages: Math.ceil(total / limitNum),
            },
            transparency: {
                note: 'All feedback is from real DealDrop users and is publicly visible to help you make informed decisions.',
            },
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * POST /api/feedback/:id/helpful
 * Vote feedback as helpful
 */
exports.feedbackRouter.post('/:id/helpful', async (req, res, next) => {
    try {
        const { id } = req.params;
        const { helpful } = req.body;
        await database_1.prisma.codeFeedback.update({
            where: { id },
            data: helpful
                ? { helpfulCount: { increment: 1 } }
                : { notHelpfulCount: { increment: 1 } },
        });
        res.json({ success: true });
    }
    catch (error) {
        next(error);
    }
});
/**
 * GET /api/feedback/stats
 * Get global feedback stats (transparency dashboard)
 */
exports.feedbackRouter.get('/stats', async (req, res, next) => {
    try {
        const [totalFeedback, recentFeedback, topContributors] = await Promise.all([
            database_1.prisma.codeFeedback.count(),
            database_1.prisma.codeFeedback.count({
                where: {
                    createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
                },
            }),
            database_1.prisma.user.findMany({
                where: { reputation: { gt: 0 } },
                orderBy: { reputation: 'desc' },
                take: 10,
                select: {
                    name: true,
                    reputation: true,
                    tier: true,
                    _count: { select: { feedback: true } },
                },
            }),
        ]);
        res.json({
            success: true,
            data: {
                totalFeedback,
                feedbackLast24h: recentFeedback,
                topContributors: topContributors.map((u) => ({
                    name: u.name || 'Anonymous',
                    reputation: u.reputation,
                    tier: u.tier,
                    feedbackCount: u._count.feedback,
                })),
            },
            transparency: {
                message: 'These stats show our community\'s contribution to keeping DealDrop accurate and helpful.',
            },
        });
    }
    catch (error) {
        next(error);
    }
});
//# sourceMappingURL=feedback.js.map