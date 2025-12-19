"use strict";
/**
 * Conversion Tracking API Routes
 *
 * Endpoints for reporting conversions (payments) from extension/mobile
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.conversionRouter = void 0;
const express_1 = require("express");
const loggingService_1 = require("../services/loggingService");
const database_1 = require("@dealdrop/database");
exports.conversionRouter = (0, express_1.Router)();
/**
 * POST /api/conversion/report
 * Report a conversion (payment) event
 * Called by extension/mobile when a user completes a purchase
 */
exports.conversionRouter.post('/report', async (req, res, next) => {
    try {
        const { merchantId, domain, codeId, orderValue, savings, hadAffiliateCookie, affiliateNetworkId, cookieDetectedAt, detectionMethod, platform, sessionId, metadata, } = req.body;
        const userId = req.headers['x-user-id'];
        // Validate required fields
        if (!domain || !platform || !detectionMethod) {
            return res.status(400).json({
                success: false,
                error: 'Missing required fields: domain, platform, detectionMethod',
            });
        }
        // Find merchant if not provided
        let finalMerchantId = merchantId;
        if (!finalMerchantId && domain) {
            const merchant = await database_1.prisma.merchant.findFirst({
                where: {
                    OR: [
                        { domain: domain },
                        { domain: `www.${domain}` },
                        { alternativeDomains: { has: domain } },
                    ],
                },
                select: { id: true },
            });
            finalMerchantId = merchant?.id;
        }
        // Log the conversion
        await (0, loggingService_1.logConversion)({
            merchantId: finalMerchantId,
            domain,
            userId,
            sessionId,
            platform: platform,
            codeId,
            orderValue,
            savings,
            hadAffiliateCookie: hadAffiliateCookie === true,
            affiliateNetworkId,
            cookieDetectedAt: cookieDetectedAt ? new Date(cookieDetectedAt) : undefined,
            detectionMethod: detectionMethod,
            metadata,
            req,
        });
        res.json({
            success: true,
            message: 'Conversion logged successfully',
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * GET /api/conversion/check-cookie
 * Check if affiliate cookie is present for a domain
 * Called by extension/mobile before reporting conversion
 */
exports.conversionRouter.get('/check-cookie', async (req, res, next) => {
    try {
        const { domain, platform } = req.query;
        if (!domain) {
            return res.status(400).json({
                success: false,
                error: 'Missing domain parameter',
            });
        }
        // Find merchant
        const merchant = await database_1.prisma.merchant.findFirst({
            where: {
                OR: [
                    { domain: domain },
                    { domain: `www.${domain}` },
                    { alternativeDomains: { has: domain } },
                ],
            },
            include: {
                merchantNetworks: {
                    where: { isActive: true, isPrimary: true },
                    include: {
                        network: {
                            select: { name: true, id: true },
                        },
                    },
                },
            },
        });
        if (!merchant || !merchant.hasAffiliateProgram) {
            return res.json({
                success: true,
                data: {
                    hasAffiliateProgram: false,
                    hasCookie: false,
                },
            });
        }
        // Return network info for cookie detection
        const primaryNetwork = merchant.merchantNetworks[0];
        res.json({
            success: true,
            data: {
                hasAffiliateProgram: true,
                networkId: primaryNetwork?.networkId,
                networkName: primaryNetwork?.network.name,
                cookieName: getCookieNameForNetwork(primaryNetwork?.network.name || ''),
                // Note: Actual cookie detection must be done client-side
            },
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * Get cookie name for a network (for client-side detection)
 */
function getCookieNameForNetwork(networkName) {
    const cookieNames = {
        'AWIN': 'awin',
        'CJ': 'cje',
        'Amazon Associates': 'session-id',
        'TradeDoubler': 'TDID',
    };
    return cookieNames[networkName] || '';
}
//# sourceMappingURL=conversion.js.map