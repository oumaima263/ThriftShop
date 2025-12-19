"use strict";
/**
 * Affiliate Service
 *
 * Handles affiliate link generation and tracking.
 * When a user clicks to use a coupon, we redirect through our affiliate link
 * so ThriftShop earns commission on successful purchases.
 *
 * Supported Networks:
 * - AWIN (Europe focused)
 * - CJ Affiliate (Commission Junction)
 * - ShareASale
 * - Rakuten
 * - TradeDoubler (Europe)
 * - Webgains (Europe)
 * - Amazon Associates
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateAffiliateLink = generateAffiliateLink;
exports.trackAffiliateClick = trackAffiliateClick;
exports.getShopLink = getShopLink;
exports.getAffiliateNetworks = getAffiliateNetworks;
exports.saveNetworkCredentials = saveNetworkCredentials;
exports.linkMerchantToAffiliate = linkMerchantToAffiliate;
const database_1 = require("@dealdrop/database");
const nanoid_1 = require("nanoid");
// Amazon Associates tags by locale/domain
const AMAZON_TAGS = {
    'amazon.fr': '1475147513505-21', // Amazon France
    'amazon.es': '1475147513585-21', // Amazon Spain
    'amazon.it': '147514751350b-21', // Amazon Italy
    'amazon.de': '147514751350d-21', // Amazon Germany
    'amazon.co.uk': '147514751350f-21', // Amazon UK
    'www.amazon.fr': '1475147513505-21',
    'www.amazon.es': '1475147513585-21',
    'www.amazon.it': '147514751350b-21',
    'www.amazon.de': '147514751350d-21',
    'www.amazon.co.uk': '147514751350f-21',
};
/**
 * Get Amazon Associates tag for a given URL
 */
function getAmazonTag(url) {
    try {
        const parsedUrl = new URL(url);
        const hostname = parsedUrl.hostname.toLowerCase().replace(/^www\./, '');
        // Check exact match first
        if (AMAZON_TAGS[hostname]) {
            return AMAZON_TAGS[hostname];
        }
        // Check with www prefix
        if (AMAZON_TAGS[`www.${hostname}`]) {
            return AMAZON_TAGS[`www.${hostname}`];
        }
        // Extract domain from hostname (e.g., amazon.fr from www.amazon.fr)
        const domainParts = hostname.split('.');
        if (domainParts.length >= 2) {
            const domain = domainParts.slice(-2).join('.');
            if (AMAZON_TAGS[domain]) {
                return AMAZON_TAGS[domain];
            }
        }
        // Default to UK tag if it's an Amazon domain but no specific match
        if (hostname.includes('amazon.')) {
            return AMAZON_TAGS['amazon.co.uk']; // Fallback to UK (English default)
        }
        return null;
    }
    catch {
        return null;
    }
}
// Affiliate network configurations
const NETWORK_CONFIGS = {
    AWIN: {
        name: 'AWIN',
        linkFormat: 'https://www.awin1.com/cread.php?awinmid={merchant_id}&awinaffid={publisher_id}&ued={encoded_url}',
        signupUrl: 'https://www.awin.com/gb/publishers',
        regions: ['EU', 'UK'],
    },
    CJ: {
        name: 'CJ Affiliate',
        linkFormat: 'https://www.anrdoezrs.net/links/{publisher_id}/type/dlg/{merchant_id}?u={encoded_url}',
        signupUrl: 'https://signup.cj.com/member/signup/publisher/',
        regions: ['US', 'EU'],
    },
    SHAREASALE: {
        name: 'ShareASale',
        linkFormat: 'https://shareasale.com/r.cfm?b={merchant_id}&u={publisher_id}&m={program_id}&urllink={encoded_url}',
        signupUrl: 'https://account.shareasale.com/newsignup.cfm',
        regions: ['US', 'EU'],
    },
    RAKUTEN: {
        name: 'Rakuten Advertising',
        linkFormat: 'https://click.linksynergy.com/deeplink?id={publisher_id}&mid={merchant_id}&murl={encoded_url}',
        signupUrl: 'https://rakutenadvertising.com/publishers/',
        regions: ['US', 'EU', 'APAC'],
    },
    TRADEDOUBLER: {
        name: 'TradeDoubler',
        linkFormat: 'https://clk.tradedoubler.com/click?p={publisher_id}&a={merchant_id}&url={encoded_url}',
        signupUrl: 'https://www.tradedoubler.com/en/publishers/',
        regions: ['EU'],
    },
    WEBGAINS: {
        name: 'Webgains',
        linkFormat: 'https://track.webgains.com/click.html?wgcampaignid={merchant_id}&wgprogramid={program_id}&wgtarget={encoded_url}',
        signupUrl: 'https://www.webgains.com/public/en/publishers/',
        regions: ['EU', 'UK'],
    },
    AMAZON: {
        name: 'Amazon Associates',
        linkFormat: '{encoded_url}{separator}tag={publisher_id}',
        signupUrl: 'https://affiliate-program.amazon.com/',
        regions: ['GLOBAL'],
    },
};
/**
 * Generate affiliate link for a merchant URL
 */
/**
 * Generate affiliate link with Network Optimizer
 * Ensures we always use the best network (highest net commission)
 * AND that our link is the last clicked (cookie guarantee)
 */
async function generateAffiliateLink(merchantId, originalUrl, codeId) {
    // IMPORTANT: Use Network Optimizer to find the BEST network
    // This ensures we get the highest net commission
    let bestNetwork = null;
    try {
        const { findBestNetwork } = await Promise.resolve().then(() => __importStar(require('./networkOptimizer')));
        bestNetwork = await findBestNetwork(merchantId);
    }
    catch (error) {
        console.warn('Network Optimizer not available, using merchant default network');
    }
    // Get merchant with affiliate info
    const merchant = await database_1.prisma.merchant.findUnique({
        where: { id: merchantId },
        include: { affiliateNetwork: true },
    });
    if (!merchant) {
        return {
            affiliateUrl: originalUrl,
            isAffiliate: false,
            shortCode: '',
            disclosure: '',
        };
    }
    // If no affiliate program, return original URL
    if (!merchant.hasAffiliateProgram || !merchant.affiliateNetwork) {
        return {
            affiliateUrl: originalUrl,
            isAffiliate: false,
            shortCode: '',
            disclosure: 'This is NOT an affiliate link. We share this deal purely because it saves you money!',
        };
    }
    // Use best network from Network Optimizer (if available)
    // Otherwise fallback to merchant's primary network
    const network = bestNetwork
        ? await database_1.prisma.affiliateNetwork.findUnique({ where: { id: bestNetwork.networkId } })
        : merchant.affiliateNetwork;
    if (!network) {
        return {
            affiliateUrl: originalUrl,
            isAffiliate: false,
            shortCode: '',
            disclosure: '',
        };
    }
    const networkConfig = NETWORK_CONFIGS[network.name];
    if (!networkConfig) {
        return {
            affiliateUrl: originalUrl,
            isAffiliate: false,
            shortCode: '',
            disclosure: '',
        };
    }
    // Generate affiliate URL
    let affiliateUrl = networkConfig.linkFormat
        .replace('{publisher_id}', network.publisherId || '')
        .replace('{merchant_id}', merchant.affiliateProgramId || '')
        .replace('{program_id}', merchant.affiliateProgramId || '')
        .replace('{encoded_url}', encodeURIComponent(originalUrl))
        .replace('{domain}', extractDomain(originalUrl));
    // Special handling for Amazon - use locale-specific tag based on URL domain
    if (network.name === 'Amazon Associates') {
        const amazonTag = getAmazonTag(originalUrl) || network.publisherId;
        if (amazonTag) {
            const separator = originalUrl.includes('?') ? '&' : '?';
            // Remove existing tag parameter if present
            const urlWithoutTag = originalUrl.replace(/[?&]tag=[^&]*/g, '');
            const newSeparator = urlWithoutTag.includes('?') ? '&' : '?';
            affiliateUrl = `${urlWithoutTag}${newSeparator}tag=${amazonTag}`;
        }
        else {
            affiliateUrl = originalUrl;
        }
    }
    // Generate short tracking code
    const shortCode = (0, nanoid_1.nanoid)(8);
    // Save affiliate link for tracking
    await database_1.prisma.affiliateLink.upsert({
        where: {
            shortCode,
        },
        create: {
            merchantId: merchant.id,
            networkId: network.id,
            originalUrl,
            affiliateUrl,
            shortCode,
        },
        update: {
            affiliateUrl,
        },
    });
    return {
        affiliateUrl,
        isAffiliate: true,
        shortCode,
        disclosure: `This is an affiliate link. If you make a purchase, ThriftShop may earn a small commission at NO extra cost to you. This doesn't affect the price you pay!`,
    };
}
/**
 * Track affiliate click
 */
async function trackAffiliateClick(data) {
    const { merchantId, originalUrl, codeId, userId, platform } = data;
    // Generate affiliate link
    const result = await generateAffiliateLink(merchantId, originalUrl, codeId);
    if (result.isAffiliate) {
        // Update click count
        await database_1.prisma.affiliateLink.update({
            where: { shortCode: result.shortCode },
            data: { clicks: { increment: 1 } },
        });
        // Log the click for analytics
        await database_1.prisma.auditLog.create({
            data: {
                action: 'affiliate.click',
                entityType: 'AffiliateLink',
                entityId: result.shortCode,
                userId,
                details: {
                    merchantId,
                    codeId,
                    platform,
                    timestamp: new Date().toISOString(),
                },
            },
        });
    }
    return result.affiliateUrl;
}
/**
 * Get affiliate link for extension/mobile to redirect user
 */
async function getShopLink(merchantDomain, codeId, userId) {
    // Find merchant by domain
    const merchant = await database_1.prisma.merchant.findFirst({
        where: {
            OR: [
                { domain: merchantDomain },
                { domain: `www.${merchantDomain}` },
                { alternativeDomains: { has: merchantDomain } },
            ],
        },
        include: { affiliateNetwork: true },
    });
    if (!merchant) {
        return {
            url: `https://${merchantDomain}`,
            isAffiliate: false,
            disclosure: null,
        };
    }
    const baseUrl = `https://${merchant.domain}`;
    const result = await generateAffiliateLink(merchant.id, baseUrl, codeId);
    // Track the click
    if (result.isAffiliate) {
        await trackAffiliateClick({
            merchantId: merchant.id,
            originalUrl: baseUrl,
            codeId,
            userId,
            platform: 'EXTENSION',
        });
    }
    return {
        url: result.affiliateUrl,
        isAffiliate: result.isAffiliate,
        disclosure: result.isAffiliate ? result.disclosure : null,
    };
}
/**
 * Get all available affiliate networks for registration
 */
function getAffiliateNetworks() {
    return [
        {
            name: 'AWIN',
            signupUrl: 'https://www.awin.com/gb/publishers',
            regions: ['EU', 'UK'],
            description: 'Largest European affiliate network with 21,000+ advertisers',
        },
        {
            name: 'CJ Affiliate',
            signupUrl: 'https://signup.cj.com/member/signup/publisher/',
            regions: ['US', 'EU'],
            description: 'Global network with major brands like Nike, Samsung, etc.',
        },
        {
            name: 'ShareASale',
            signupUrl: 'https://account.shareasale.com/newsignup.cfm',
            regions: ['US', 'EU'],
            description: 'Large network popular with fashion and lifestyle brands',
        },
        {
            name: 'Rakuten',
            signupUrl: 'https://rakutenadvertising.com/publishers/',
            regions: ['US', 'EU', 'APAC'],
            description: 'Premium network with luxury and tech brands',
        },
        {
            name: 'TradeDoubler',
            signupUrl: 'https://www.tradedoubler.com/en/publishers/',
            regions: ['EU'],
            description: 'European network strong in travel and retail',
        },
        {
            name: 'Webgains',
            signupUrl: 'https://www.webgains.com/public/en/publishers/',
            regions: ['EU', 'UK'],
            description: 'European network with focus on fashion and home',
        },
        {
            name: 'Amazon Associates',
            signupUrl: 'https://affiliate-program.amazon.com/',
            regions: ['GLOBAL'],
            description: 'Amazon\'s affiliate program - apply per country',
        },
    ];
}
/**
 * Save affiliate network credentials after manual registration
 */
async function saveNetworkCredentials(networkName, credentials) {
    await database_1.prisma.affiliateNetwork.upsert({
        where: { name: networkName },
        create: {
            name: networkName,
            slug: networkName.toLowerCase().replace(/\s+/g, '-'),
            publisherId: credentials.publisherId,
            apiKey: credentials.apiKey,
            apiSecret: credentials.apiSecret,
            isActive: true,
            registrationUrl: NETWORK_CONFIGS[networkName]?.signupUrl,
            linkFormat: NETWORK_CONFIGS[networkName]?.linkFormat,
        },
        update: {
            publisherId: credentials.publisherId,
            apiKey: credentials.apiKey,
            apiSecret: credentials.apiSecret,
            isActive: true,
        },
    });
}
/**
 * Link a merchant to an affiliate program
 */
async function linkMerchantToAffiliate(merchantId, networkName, programId) {
    const network = await database_1.prisma.affiliateNetwork.findUnique({
        where: { name: networkName },
    });
    if (!network) {
        throw new Error(`Network ${networkName} not configured`);
    }
    await database_1.prisma.merchant.update({
        where: { id: merchantId },
        data: {
            affiliateNetworkId: network.id,
            affiliateProgramId: programId,
            hasAffiliateProgram: true,
            affiliateStatus: 'APPROVED',
        },
    });
}
// Helper function
function extractDomain(url) {
    try {
        const parsed = new URL(url);
        return parsed.hostname.replace('www.', '').split('.').slice(-2).join('.');
    }
    catch {
        return 'com';
    }
}
//# sourceMappingURL=affiliateService.js.map