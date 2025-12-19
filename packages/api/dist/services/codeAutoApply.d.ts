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
interface AutoApplyRequest {
    domain: string;
    cartValue?: number;
    country?: string;
    userId?: string;
}
interface AutoApplyResponse {
    codes: Array<{
        id: string;
        code: string;
        discountType: string;
        discountValue: number;
        description?: string;
        successRate: number;
        isFirstTimeOnly: boolean;
        terms?: string;
    }>;
    merchant: {
        id: string;
        name: string;
        hasAffiliateProgram: boolean;
    } | null;
    affiliateInfo: {
        isAffiliate: boolean;
        disclosure: string;
        trackingUrl?: string;
    };
}
/**
 * Get codes for auto-apply at checkout
 */
export declare function getCodesForAutoApply(request: AutoApplyRequest): Promise<AutoApplyResponse>;
/**
 * Report code apply result (for tracking success rates)
 */
export declare function reportCodeApplyResult(codeId: string, success: boolean, savings?: number, userId?: string): Promise<void>;
export {};
//# sourceMappingURL=codeAutoApply.d.ts.map