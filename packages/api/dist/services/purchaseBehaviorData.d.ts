/**
 * Purchase Behavior Data Service
 *
 * Collects and anonymizes purchase behavior data for B2B sales.
 *
 * GDPR COMPLIANCE:
 * - All data is anonymized (no PII)
 * - User consent is required
 * - Data can be deleted on request
 * - Only aggregated/anonymized data is sold
 */
import type { ConversionLog, Commission } from '@prisma/client';
interface PurchaseBehaviorInput {
    userId?: string;
    sessionId?: string;
    merchantId: string;
    categoryId?: string;
    orderValue?: number;
    discountAmount?: number;
    discountPercent?: number;
    codeId?: string;
    codeSource?: string;
    timeToCheckout?: number;
    pagesVisited?: number;
    codesTried?: number;
    country?: string;
    deviceType?: string;
    platform?: string;
    productCategory?: string;
}
/**
 * Collect and anonymize purchase behavior data
 */
export declare function collectPurchaseBehavior(input: PurchaseBehaviorInput): Promise<string>;
/**
 * Auto-collect from conversion log
 */
export declare function collectFromConversionLog(conversionLog: ConversionLog): Promise<void>;
/**
 * Auto-collect from commission (affiliate conversion)
 */
export declare function collectFromCommission(commission: Commission): Promise<void>;
/**
 * Get anonymized purchase behavior data for sale
 */
export declare function getPurchaseBehaviorData(filters: {
    merchantIds?: string[];
    categoryIds?: string[];
    countries?: string[];
    dateFrom?: Date;
    dateTo?: Date;
    deviceTypes?: string[];
    platforms?: string[];
    codeUsed?: boolean;
    minOrderValue?: number;
    maxOrderValue?: number;
}, limit?: number, offset?: number): Promise<{
    data: ({
        merchant: {
            name: string;
            category: {
                name: string;
            };
            domain: string;
        } | null;
    } & {
        id: string;
        merchantId: string | null;
        createdAt: Date;
        country: string | null;
        deviceType: string | null;
        platform: import("@dealdrop/database").$Enums.Platform | null;
        orderValue: number | null;
        categoryId: string | null;
        anonymousUserId: string;
        sessionHash: string | null;
        networkId: string | null;
        purchaseDate: Date;
        discountAmount: number | null;
        discountPercent: number | null;
        codeUsed: boolean;
        codeSource: import("@dealdrop/database").$Enums.CodeSource | null;
        codeQuality: number | null;
        timeToCheckout: number | null;
        pagesVisited: number | null;
        codesTried: number | null;
        productCategory: string | null;
        anonymizedAt: Date;
        dataVersion: number;
    })[];
    pagination: {
        total: number;
        limit: number;
        offset: number;
        hasMore: boolean;
    };
}>;
/**
 * Export data as CSV for client
 */
export declare function exportPurchaseBehaviorCSV(filters: Parameters<typeof getPurchaseBehaviorData>[0], clientId: string): Promise<string>;
export {};
//# sourceMappingURL=purchaseBehaviorData.d.ts.map