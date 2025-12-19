/**
 * DealDrop Shared Types & Utilities
 * Used across web, extension, mobile, and API
 */
export interface PromoCode {
    id: string;
    code: string;
    merchantId: string;
    merchant?: Merchant;
    discountType: DiscountType;
    discountValue: number;
    currency?: string;
    minPurchase?: number;
    maxDiscount?: number;
    validFrom?: Date | string;
    validUntil?: Date | string;
    isActive: boolean;
    source: CodeSource;
    sourceUrl?: string;
    sourceInfluencer?: string;
    sourceContext?: string;
    lastVerified?: Date | string;
    verificationStatus: VerificationStatus;
    successCount: number;
    failCount: number;
    successRate: number;
    description?: string;
    terms?: string;
    isExclusive: boolean;
    isStackable: boolean;
    createdAt: Date | string;
    updatedAt: Date | string;
}
export type DiscountType = 'PERCENTAGE' | 'FIXED_AMOUNT' | 'FREE_SHIPPING' | 'BUY_X_GET_Y' | 'OTHER';
export type CodeSource = 'WEBSITE_SCRAPE' | 'YOUTUBE' | 'TIKTOK' | 'INSTAGRAM' | 'PARTNERSHIP' | 'USER_SUBMITTED' | 'NEWSLETTER' | 'HIDDEN' | 'AFFILIATE_NETWORK' | 'OTHER';
export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'EXPIRED' | 'INVALID';
export interface Merchant {
    id: string;
    name: string;
    slug: string;
    domain: string;
    logo?: string;
    description?: string;
    category?: Category;
    categoryId: string;
    countries: string[];
    isActive: boolean;
    affiliateNetworkId?: string;
    affiliateProgramId?: string;
    commissionRate?: number;
    cookieDuration?: number;
    promoCodes?: PromoCode[];
    createdAt: Date | string;
    updatedAt: Date | string;
}
export interface Category {
    id: string;
    name: string;
    slug: string;
    icon?: string;
    parentId?: string;
    parent?: Category;
    children?: Category[];
    translations?: CategoryTranslation[];
}
export interface CategoryTranslation {
    id: string;
    categoryId: string;
    locale: string;
    name: string;
}
export interface User {
    id: string;
    email?: string;
    anonymousId?: string;
    name?: string;
    avatar?: string;
    locale: string;
    country?: string;
    preferredCategories: string[];
    favoriteStores: string[];
    tier: UserTier;
    points: number;
    totalSavings: number;
    revenueShare: number;
    pendingCashback: number;
    paidCashback: number;
    createdAt: Date | string;
    updatedAt: Date | string;
}
export type UserTier = 'BRONZE' | 'SILVER' | 'GOLD' | 'PLATINUM';
export interface AffiliateNetwork {
    id: string;
    name: string;
    apiEndpoint?: string;
    isActive: boolean;
    registrationUrl?: string;
    autoRegister: boolean;
}
export interface AffiliateLink {
    id: string;
    merchantId: string;
    networkId: string;
    originalUrl: string;
    affiliateUrl: string;
    shortCode: string;
    clicks: number;
    conversions: number;
    revenue: number;
}
export interface Commission {
    id: string;
    networkId: string;
    transactionId: string;
    orderId?: string;
    amount: number;
    currency: string;
    status: CommissionStatus;
    userId?: string;
    userShare: number;
    platformShare: number;
    createdAt: Date | string;
    paidAt?: Date | string;
}
export type CommissionStatus = 'PENDING' | 'APPROVED' | 'PAID' | 'REJECTED';
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}
export interface PaginatedResponse<T> extends ApiResponse<T[]> {
    pagination: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
    };
}
export interface CodeSearchParams {
    merchantId?: string;
    domain?: string;
    category?: string;
    source?: CodeSource;
    isActive?: boolean;
    minDiscount?: number;
    page?: number;
    limit?: number;
}
export interface CodeUsageEvent {
    codeId: string;
    userId?: string;
    platform: Platform;
    deviceType?: string;
    country?: string;
    success: boolean;
    savings?: number;
    orderValue?: number;
    timestamp: Date | string;
}
export type Platform = 'WEB_EXTENSION' | 'MOBILE_APP' | 'WEBSITE';
export interface MerchantAnalytics {
    merchantId: string;
    date: Date | string;
    totalCodeViews: number;
    totalCodeUsages: number;
    successfulUsages: number;
    estimatedSavings: number;
    countryBreakdown?: Record<string, number>;
    deviceBreakdown?: Record<string, number>;
}
export declare const EU_LOCALES: readonly ["en", "fr", "de", "es", "it", "pt", "nl", "pl", "bg", "cs", "da", "el", "et", "fi", "hr", "hu", "ga", "lt", "lv", "mt", "ro", "sk", "sl", "sv"];
export type EULocale = typeof EU_LOCALES[number];
export declare const EU_COUNTRIES: readonly ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE"];
export type EUCountry = typeof EU_COUNTRIES[number];
export declare const LOCALE_NAMES: Record<EULocale, string>;
/**
 * Format discount for display
 */
export declare function formatDiscount(code: PromoCode): string;
/**
 * Check if a code is still valid
 */
export declare function isCodeValid(code: PromoCode): boolean;
/**
 * Calculate code quality score (for sorting)
 */
export declare function calculateCodeScore(code: PromoCode): number;
/**
 * Sort codes by quality
 */
export declare function sortCodesByQuality(codes: PromoCode[]): PromoCode[];
//# sourceMappingURL=index.d.ts.map