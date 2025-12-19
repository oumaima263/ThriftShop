/**
 * Code Ranking Service
 *
 * IMPORTANT: DealDrop ranks codes by USER BENEFIT, not affiliate commission.
 * This is a core principle of our transparency commitment.
 *
 * Ranking factors (in order of importance):
 * 1. Success Rate (from user feedback) - 35%
 * 2. Discount Value (actual savings) - 25%
 * 3. Freshness (recent codes prioritized) - 20%
 * 4. Verification Status (tested codes) - 15%
 * 5. Popularity (click/copy rate) - 5%
 *
 * NOTE: Affiliate status is NEVER a ranking factor.
 */
type CodeWithMetrics = {
    id: string;
    code: string;
    discountType: string;
    discountValue: number;
    currency?: string | null;
    minPurchase?: number | null;
    maxDiscount?: number | null;
    successRate: number;
    qualityScore: number;
    verificationStatus: string;
    clickCount: number;
    copyCount: number;
    viewCount: number;
    publishedAt: Date | null;
    discoveredAt: Date;
    validUntil: Date | null;
    validFrom?: Date | null;
    isExclusive: boolean;
    isStackable?: boolean;
    isFirstTimeOnly?: boolean;
    requiresAccount?: boolean;
    description?: string | null;
    terms?: string | null;
    source?: string;
    sourceInfluencer?: string | null;
    sourcePlatform?: string | null;
    lastVerified?: Date | null;
    feedback?: Array<{
        worked: boolean;
        createdAt?: Date;
    }>;
    merchant?: {
        id?: string;
        name?: string;
        slug?: string;
        domain?: string;
        logo?: string | null;
        hasAffiliateProgram?: boolean;
    };
    _count?: {
        feedback?: number;
        usages?: number;
    };
    [key: string]: unknown;
};
/**
 * Calculate quality score for a code
 * This score determines ranking position
 */
export declare function calculateQualityScore(codeId: string): Promise<number>;
/**
 * Sort codes by user benefit
 * Affiliate status is NEVER considered
 */
export declare function sortCodesByUserBenefit(codes: CodeWithMetrics[], sortBy?: string): CodeWithMetrics[];
/**
 * Get ranking explanation for transparency
 */
export declare function getRankingExplanation(): object;
export {};
//# sourceMappingURL=codeRanking.d.ts.map