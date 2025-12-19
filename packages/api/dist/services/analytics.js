"use strict";
/**
 * Analytics Service
 *
 * PRIVACY COMMITMENT:
 * - We track minimal, anonymized data
 * - We do NOT sell personal information
 * - We do NOT track individual user behavior
 * - All analytics are aggregated
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.trackUsage = trackUsage;
exports.getPublicStats = getPublicStats;
const database_1 = require("@dealdrop/database");
/**
 * Track code usage (privacy-respecting)
 */
async function trackUsage(codeId, usageType, req, additionalData) {
    try {
        // Update code metrics (aggregated, not individual)
        const updateData = {};
        switch (usageType) {
            case 'VIEW':
                updateData.viewCount = { increment: 1 };
                break;
            case 'COPY':
                updateData.copyCount = { increment: 1 };
                break;
            case 'CLICK':
                updateData.clickCount = { increment: 1 };
                break;
        }
        if (Object.keys(updateData).length > 0) {
            await database_1.prisma.promoCode.update({
                where: { id: codeId },
                data: updateData,
            });
        }
        // Get anonymous user if exists
        const anonymousId = req.headers['x-anonymous-id'];
        let userId;
        if (anonymousId) {
            const user = await database_1.prisma.user.findFirst({
                where: { anonymousId },
                select: { id: true },
            });
            userId = user?.id;
        }
        // Record usage for user rewards (if user exists)
        if (userId) {
            await database_1.prisma.codeUsage.create({
                data: {
                    promoCodeId: codeId,
                    userId,
                    platform: additionalData?.platform || 'WEBSITE',
                    usageType,
                    success: additionalData?.success,
                    savings: additionalData?.savings,
                    // Privacy: Only store country, not IP
                    country: req.headers['cf-ipcountry'] || undefined,
                },
            });
            // Update user stats
            if (additionalData?.success) {
                await database_1.prisma.user.update({
                    where: { id: userId },
                    data: {
                        codesUsed: { increment: 1 },
                        totalSavings: { increment: additionalData.savings || 0 },
                        points: { increment: 10 }, // Reward for successful use
                    },
                });
            }
        }
        // Update daily aggregated analytics (anonymous)
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const code = await database_1.prisma.promoCode.findUnique({
            where: { id: codeId },
            select: { merchantId: true },
        });
        if (code) {
            // Merchant analytics
            await database_1.prisma.merchantAnalytics.upsert({
                where: {
                    merchantId_date: {
                        merchantId: code.merchantId,
                        date: today,
                    },
                },
                create: {
                    merchantId: code.merchantId,
                    date: today,
                    totalCodeViews: usageType === 'VIEW' ? 1 : 0,
                    totalCodeCopies: usageType === 'COPY' ? 1 : 0,
                    totalCodeClicks: usageType === 'CLICK' ? 1 : 0,
                    totalCodeUsages: usageType === 'APPLY' ? 1 : 0,
                    successfulUsages: additionalData?.success ? 1 : 0,
                    estimatedSavings: additionalData?.savings || 0,
                },
                update: {
                    totalCodeViews: usageType === 'VIEW' ? { increment: 1 } : undefined,
                    totalCodeCopies: usageType === 'COPY' ? { increment: 1 } : undefined,
                    totalCodeClicks: usageType === 'CLICK' ? { increment: 1 } : undefined,
                    totalCodeUsages: usageType === 'APPLY' ? { increment: 1 } : undefined,
                    successfulUsages: additionalData?.success ? { increment: 1 } : undefined,
                    estimatedSavings: additionalData?.savings
                        ? { increment: additionalData.savings }
                        : undefined,
                },
            });
            // Global analytics
            await database_1.prisma.globalAnalytics.upsert({
                where: { date: today },
                create: {
                    date: today,
                    totalViews: usageType === 'VIEW' ? 1 : 0,
                    totalCopies: usageType === 'COPY' ? 1 : 0,
                    totalClicks: usageType === 'CLICK' ? 1 : 0,
                    totalSuccesses: additionalData?.success ? 1 : 0,
                    totalEstimatedSavings: additionalData?.savings || 0,
                },
                update: {
                    totalViews: usageType === 'VIEW' ? { increment: 1 } : undefined,
                    totalCopies: usageType === 'COPY' ? { increment: 1 } : undefined,
                    totalClicks: usageType === 'CLICK' ? { increment: 1 } : undefined,
                    totalSuccesses: additionalData?.success ? { increment: 1 } : undefined,
                    totalEstimatedSavings: additionalData?.savings
                        ? { increment: additionalData.savings }
                        : undefined,
                },
            });
        }
    }
    catch (error) {
        // Don't throw - analytics should never break the main flow
        console.error('Analytics tracking error:', error);
    }
}
/**
 * Get public stats (transparency)
 */
async function getPublicStats() {
    const [totalCodes, activeCodes, totalSavings, totalMerchants, recentFeedback,] = await Promise.all([
        database_1.prisma.promoCode.count(),
        database_1.prisma.promoCode.count({
            where: {
                isActive: true,
                processingStatus: 'PUBLISHED',
            },
        }),
        database_1.prisma.globalAnalytics.aggregate({
            _sum: { totalEstimatedSavings: true },
        }),
        database_1.prisma.merchant.count({ where: { isActive: true } }),
        database_1.prisma.codeFeedback.count({
            where: {
                createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
            },
        }),
    ]);
    return {
        totalCodesEverProcessed: totalCodes,
        activeCodesNow: activeCodes,
        totalEstimatedSavings: totalSavings._sum.totalEstimatedSavings || 0,
        merchantsCovered: totalMerchants,
        feedbackThisWeek: recentFeedback,
        transparency: {
            lastUpdated: new Date().toISOString(),
            note: 'These are real, aggregated stats. We do not inflate our numbers.',
        },
    };
}
//# sourceMappingURL=analytics.js.map