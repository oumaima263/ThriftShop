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
interface AffiliateClickData {
    codeId?: string;
    merchantId: string;
    originalUrl: string;
    userId?: string;
    platform: 'WEB' | 'EXTENSION' | 'MOBILE';
}
/**
 * Generate affiliate link for a merchant URL
 */
/**
 * Generate affiliate link with Network Optimizer
 * Ensures we always use the best network (highest net commission)
 * AND that our link is the last clicked (cookie guarantee)
 */
export declare function generateAffiliateLink(merchantId: string, originalUrl: string, codeId?: string): Promise<{
    affiliateUrl: string;
    isAffiliate: boolean;
    shortCode: string;
    disclosure: string;
}>;
/**
 * Track affiliate click
 */
export declare function trackAffiliateClick(data: AffiliateClickData): Promise<string>;
/**
 * Get affiliate link for extension/mobile to redirect user
 */
export declare function getShopLink(merchantDomain: string, codeId?: string, userId?: string): Promise<{
    url: string;
    isAffiliate: boolean;
    disclosure: string | null;
}>;
/**
 * Get all available affiliate networks for registration
 */
export declare function getAffiliateNetworks(): Array<{
    name: string;
    signupUrl: string;
    regions: string[];
    description: string;
}>;
/**
 * Save affiliate network credentials after manual registration
 */
export declare function saveNetworkCredentials(networkName: string, credentials: {
    publisherId: string;
    apiKey?: string;
    apiSecret?: string;
}): Promise<void>;
/**
 * Link a merchant to an affiliate program
 */
export declare function linkMerchantToAffiliate(merchantId: string, networkName: string, programId: string): Promise<void>;
export {};
//# sourceMappingURL=affiliateService.d.ts.map