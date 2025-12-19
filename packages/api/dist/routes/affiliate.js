"use strict";
/**
 * Affiliate Routes
 *
 * Handles affiliate link generation, tracking, and transparency.
 *
 * IMPORTANT: All affiliate links are clearly disclosed to users.
 * We NEVER hide that we earn commission - transparency is core to ThriftShop.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.affiliateRouter = void 0;
const express_1 = require("express");
const database_1 = require("@dealdrop/database");
const affiliateService_1 = require("../services/affiliateService");
exports.affiliateRouter = (0, express_1.Router)();
/**
 * POST /api/affiliate/click
 * Generate affiliate link and track click
 * Called when user clicks "Shop Now" or applies a code
 */
exports.affiliateRouter.post('/click', async (req, res, next) => {
    try {
        const { merchantId, originalUrl, codeId, platform } = req.body;
        const userId = req.headers['x-user-id'];
        const result = await (0, affiliateService_1.generateAffiliateLink)(merchantId, originalUrl, codeId);
        // Track the click
        if (result.isAffiliate) {
            await (0, affiliateService_1.trackAffiliateClick)({
                merchantId,
                originalUrl,
                codeId,
                userId,
                platform: platform || 'WEB',
            });
        }
        res.json({
            success: true,
            data: {
                url: result.affiliateUrl,
                isAffiliate: result.isAffiliate,
                shortCode: result.shortCode,
                // TRANSPARENCY: Always show disclosure
                disclosure: result.disclosure,
            },
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * GET /api/affiliate/auto-apply/:domain
 * Get affiliate link for auto-apply scenarios (used by extension)
 * Returns trackingUrl that guarantees affiliate cookie
 */
exports.affiliateRouter.get('/auto-apply/:domain', async (req, res, next) => {
    try {
        const { domain } = req.params;
        const { codeId } = req.query;
        const result = await (0, affiliateService_1.getShopLink)(domain, codeId);
        res.json({
            success: true,
            data: {
                trackingUrl: result.isAffiliate ? result.url : null,
                disclosure: result.disclosure,
            },
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * GET /api/affiliate/shop/:domain
 * Get shop link for a merchant domain (used by extension)
 */
exports.affiliateRouter.get('/shop/:domain', async (req, res, next) => {
    try {
        const { domain } = req.params;
        const { codeId } = req.query;
        const userId = req.headers['x-user-id'];
        const result = await (0, affiliateService_1.getShopLink)(domain, codeId, userId);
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
 * GET /api/affiliate/redirect/:shortCode
 * Redirect through affiliate link (short URL service)
 */
exports.affiliateRouter.get('/redirect/:shortCode', async (req, res, next) => {
    try {
        const { shortCode } = req.params;
        const link = await database_1.prisma.affiliateLink.findUnique({
            where: { shortCode },
        });
        if (!link) {
            return res.status(404).json({
                success: false,
                error: 'Link not found',
            });
        }
        // Track click
        await database_1.prisma.affiliateLink.update({
            where: { shortCode },
            data: { clicks: { increment: 1 } },
        });
        // Redirect to affiliate URL
        res.redirect(302, link.affiliateUrl);
    }
    catch (error) {
        next(error);
    }
});
/**
 * GET /api/affiliate/networks
 * List all affiliate networks for registration
 */
exports.affiliateRouter.get('/networks', async (req, res) => {
    const networks = (0, affiliateService_1.getAffiliateNetworks)();
    // Get our registration status for each
    const registeredNetworks = await database_1.prisma.affiliateNetwork.findMany({
        select: { name: true, isActive: true, publisherId: true },
    });
    const networksWithStatus = networks.map((network) => {
        const registered = registeredNetworks.find((n) => n.name === network.name);
        return {
            ...network,
            isRegistered: !!registered?.publisherId,
            isActive: registered?.isActive || false,
        };
    });
    res.json({
        success: true,
        data: networksWithStatus,
        instructions: {
            step1: 'Click signup URL to register with each network',
            step2: 'Once approved, save your Publisher ID using POST /api/affiliate/networks/:name/credentials',
            step3: 'Link merchants to their affiliate programs',
        },
    });
});
/**
 * POST /api/affiliate/networks/:name/credentials
 * Save affiliate network credentials after manual registration
 */
exports.affiliateRouter.post('/networks/:name/credentials', async (req, res, next) => {
    try {
        const { name } = req.params;
        const { publisherId, apiKey, apiSecret } = req.body;
        await (0, affiliateService_1.saveNetworkCredentials)(name, { publisherId, apiKey, apiSecret });
        res.json({
            success: true,
            message: `${name} credentials saved successfully`,
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * POST /api/affiliate/merchants/:id/link
 * Link a merchant to an affiliate program
 */
exports.affiliateRouter.post('/merchants/:id/link', async (req, res, next) => {
    try {
        const { id } = req.params;
        const { networkName, programId } = req.body;
        await (0, affiliateService_1.linkMerchantToAffiliate)(id, networkName, programId);
        res.json({
            success: true,
            message: 'Merchant linked to affiliate program',
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * GET /api/affiliate/disclosure
 * Full affiliate disclosure for transparency page
 */
exports.affiliateRouter.get('/disclosure', async (req, res) => {
    // Get stats for transparency
    const [totalCodes, affiliateCodes] = await Promise.all([
        database_1.prisma.promoCode.count({
            where: { isActive: true, processingStatus: 'PUBLISHED' },
        }),
        database_1.prisma.promoCode.count({
            where: {
                isActive: true,
                processingStatus: 'PUBLISHED',
                merchant: { hasAffiliateProgram: true },
            },
        }),
    ]);
    const nonAffiliatePercent = totalCodes > 0
        ? Math.round(((totalCodes - affiliateCodes) / totalCodes) * 100)
        : 100;
    res.json({
        success: true,
        data: {
            title: 'How ThriftShop Makes Money',
            lastUpdated: new Date().toISOString(),
            summary: {
                totalCodes,
                affiliateCodes,
                nonAffiliateCodes: totalCodes - affiliateCodes,
                nonAffiliatePercent,
                message: `${nonAffiliatePercent}% of our codes are non-affiliate, shared purely to save you money!`,
            },
            sections: [
                {
                    heading: '🤝 Affiliate Partnerships',
                    content: 'When you use certain codes and make a purchase, the store may pay us a small commission. This is how most coupon sites work.',
                },
                {
                    heading: '💰 No Extra Cost to You',
                    content: 'Affiliate commissions come from the store\'s marketing budget, NOT from your purchase. You pay the exact same price whether you use our link or go directly to the store.',
                },
                {
                    heading: '📊 Ranking is Fair',
                    content: 'We rank codes by SUCCESS RATE and DISCOUNT VALUE - not by how much commission we earn. A non-affiliate code with better feedback will always rank higher than an affiliate code with poor feedback.',
                },
                {
                    heading: '🏷️ Most Codes Are Non-Affiliate',
                    content: `Currently, ${nonAffiliatePercent}% of our codes are non-affiliate links. We include them because they save you money - that's our mission.`,
                },
                {
                    heading: '🔍 Clear Disclosure',
                    content: 'Every affiliate link is clearly marked. We never hide when we might earn a commission. Transparency builds trust.',
                },
                {
                    heading: '🚫 What We Don\'t Do',
                    content: 'We don\'t show worse codes just because they pay more. We don\'t hide affiliate status. We don\'t sell your personal data. We don\'t show ads.',
                },
            ],
            commitment: 'ThriftShop exists to save you money. If we help you find a great deal, everyone wins - you save money, stores get customers, and we earn a small commission. That\'s the model.',
        },
    });
});
/**
 * GET /api/affiliate/stats
 * Public transparency stats
 */
exports.affiliateRouter.get('/stats', async (req, res, next) => {
    try {
        const [totalLinks, totalClicks, totalConversions, totalRevenue,] = await Promise.all([
            database_1.prisma.affiliateLink.count(),
            database_1.prisma.affiliateLink.aggregate({ _sum: { clicks: true } }),
            database_1.prisma.affiliateLink.aggregate({ _sum: { conversions: true } }),
            database_1.prisma.commission.aggregate({
                _sum: { amount: true },
                where: { status: 'PAID' },
            }),
        ]);
        res.json({
            success: true,
            data: {
                totalAffiliateLinks: totalLinks,
                totalClicks: totalClicks._sum.clicks || 0,
                totalConversions: totalConversions._sum.conversions || 0,
                // Don't expose exact revenue publicly
                hasEarnings: (totalRevenue._sum.amount || 0) > 0,
            },
        });
    }
    catch (error) {
        next(error);
    }
});
//# sourceMappingURL=affiliate.js.map