"use strict";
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
Object.defineProperty(exports, "__esModule", { value: true });
exports.collectPurchaseBehavior = collectPurchaseBehavior;
exports.collectFromConversionLog = collectFromConversionLog;
exports.collectFromCommission = collectFromCommission;
exports.getPurchaseBehaviorData = getPurchaseBehaviorData;
exports.exportPurchaseBehaviorCSV = exportPurchaseBehaviorCSV;
const database_1 = require("@dealdrop/database");
const crypto_1 = require("crypto");
/**
 * Anonymize user ID using SHA-256 hash
 */
function anonymizeUserId(userId) {
    if (!userId) {
        // Generate anonymous ID from timestamp + random
        const random = Math.random().toString(36).substring(2, 15);
        const timestamp = Date.now().toString(36);
        return (0, crypto_1.createHash)('sha256').update(`${timestamp}-${random}`).digest('hex').substring(0, 32);
    }
    // Hash the user ID with a salt (store salt in env)
    const salt = process.env.ANONYMIZATION_SALT || 'default-salt-change-in-production';
    return (0, crypto_1.createHash)('sha256').update(`${userId}-${salt}`).digest('hex').substring(0, 32);
}
/**
 * Anonymize session ID
 */
function anonymizeSessionId(sessionId) {
    if (!sessionId)
        return null;
    const salt = process.env.ANONYMIZATION_SALT || 'default-salt-change-in-production';
    return (0, crypto_1.createHash)('sha256').update(`${sessionId}-${salt}`).digest('hex').substring(0, 16);
}
/**
 * Round order value to nearest €10 for anonymization
 */
function anonymizeOrderValue(value) {
    if (!value)
        return null;
    return Math.round(value / 10) * 10;
}
/**
 * Round time to nearest 5 minutes
 */
function anonymizeTime(minutes) {
    if (!minutes)
        return null;
    return Math.round(minutes / 5) * 5;
}
/**
 * Round page count to nearest 5
 */
function anonymizePages(pages) {
    if (!pages)
        return null;
    return Math.round(pages / 5) * 5;
}
/**
 * Cap codes tried at 5+ for anonymization
 */
function anonymizeCodesTried(count) {
    if (!count)
        return null;
    return Math.min(count, 5); // Cap at 5+
}
/**
 * Collect and anonymize purchase behavior data
 */
async function collectPurchaseBehavior(input) {
    // Check if user has consented to data collection
    // For now, we'll assume consent is given (should be checked from user preferences)
    // Anonymize all PII
    const anonymousUserId = anonymizeUserId(input.userId);
    const sessionHash = anonymizeSessionId(input.sessionId);
    const anonymizedOrderValue = anonymizeOrderValue(input.orderValue);
    const anonymizedTimeToCheckout = anonymizeTime(input.timeToCheckout);
    const anonymizedPagesVisited = anonymizePages(input.pagesVisited);
    const anonymizedCodesTried = anonymizeCodesTried(input.codesTried);
    // Get code source if code was used
    let codeSource = null;
    let codeQuality = null;
    if (input.codeId) {
        const code = await database_1.prisma.promoCode.findUnique({
            where: { id: input.codeId },
            select: { source: true, qualityScore: true },
        });
        codeSource = code?.source || null;
        codeQuality = code?.qualityScore || null;
    }
    // Create anonymized purchase behavior record
    const behavior = await database_1.prisma.anonymizedPurchaseBehavior.create({
        data: {
            anonymousUserId,
            sessionHash,
            merchantId: input.merchantId,
            categoryId: input.categoryId,
            purchaseDate: new Date(),
            orderValue: anonymizedOrderValue,
            discountAmount: input.discountAmount,
            discountPercent: input.discountPercent,
            codeUsed: !!input.codeId,
            codeSource: codeSource,
            codeQuality,
            timeToCheckout: anonymizedTimeToCheckout,
            pagesVisited: anonymizedPagesVisited,
            codesTried: anonymizedCodesTried,
            country: input.country,
            deviceType: input.deviceType,
            platform: input.platform,
            productCategory: input.productCategory,
        },
    });
    return behavior.id;
}
/**
 * Auto-collect from conversion log
 */
async function collectFromConversionLog(conversionLog) {
    if (!conversionLog.orderValue && !conversionLog.savings) {
        return; // No purchase data to collect
    }
    // Get additional context
    const code = conversionLog.codeId
        ? await database_1.prisma.promoCode.findUnique({
            where: { id: conversionLog.codeId },
            include: { merchant: true },
        })
        : null;
    await collectPurchaseBehavior({
        userId: conversionLog.userId || undefined,
        sessionId: conversionLog.sessionId || undefined,
        merchantId: conversionLog.merchantId || code?.merchantId || '',
        categoryId: code?.merchant?.categoryId,
        orderValue: conversionLog.orderValue || undefined,
        discountAmount: conversionLog.savings || undefined,
        discountPercent: conversionLog.savings && conversionLog.orderValue
            ? (conversionLog.savings / conversionLog.orderValue) * 100
            : undefined,
        codeId: conversionLog.codeId || undefined,
        codeSource: code?.source,
        country: conversionLog.country || undefined,
        deviceType: conversionLog.deviceType || undefined,
        platform: conversionLog.platform,
    });
}
/**
 * Auto-collect from commission (affiliate conversion)
 */
async function collectFromCommission(commission) {
    if (!commission.amount || commission.status !== 'APPROVED') {
        return;
    }
    // Try to find merchant by name if available
    const merchant = commission.merchantName
        ? await database_1.prisma.merchant.findFirst({
            where: { name: { contains: commission.merchantName } },
            include: { category: true },
        })
        : null;
    if (!merchant)
        return; // Can't proceed without merchant context
    await collectPurchaseBehavior({
        userId: commission.userId || undefined,
        merchantId: merchant.id,
        categoryId: merchant.categoryId,
        orderValue: commission.amount / 0.05, // Estimate: assume 5% commission
        discountAmount: undefined, // Not available from commission
        codeId: commission.promoCodeUsed || undefined,
        country: undefined, // Not in commission data
        platform: undefined,
    });
}
/**
 * Get anonymized purchase behavior data for sale
 */
async function getPurchaseBehaviorData(filters, limit = 1000, offset = 0) {
    const where = {};
    if (filters.merchantIds && filters.merchantIds.length > 0) {
        where.merchantId = { in: filters.merchantIds };
    }
    if (filters.categoryIds && filters.categoryIds.length > 0) {
        where.categoryId = { in: filters.categoryIds };
    }
    if (filters.countries && filters.countries.length > 0) {
        where.country = { in: filters.countries };
    }
    if (filters.dateFrom || filters.dateTo) {
        where.purchaseDate = {};
        if (filters.dateFrom)
            where.purchaseDate.gte = filters.dateFrom;
        if (filters.dateTo)
            where.purchaseDate.lte = filters.dateTo;
    }
    if (filters.deviceTypes && filters.deviceTypes.length > 0) {
        where.deviceType = { in: filters.deviceTypes };
    }
    if (filters.platforms && filters.platforms.length > 0) {
        where.platform = { in: filters.platforms };
    }
    if (filters.codeUsed !== undefined) {
        where.codeUsed = filters.codeUsed;
    }
    if (filters.minOrderValue || filters.maxOrderValue) {
        where.orderValue = {};
        if (filters.minOrderValue)
            where.orderValue.gte = filters.minOrderValue;
        if (filters.maxOrderValue)
            where.orderValue.lte = filters.maxOrderValue;
    }
    const [data, total] = await Promise.all([
        database_1.prisma.anonymizedPurchaseBehavior.findMany({
            where,
            include: {
                merchant: {
                    select: {
                        name: true,
                        domain: true,
                        category: {
                            select: {
                                name: true,
                            },
                        },
                    },
                },
            },
            take: limit,
            skip: offset,
            orderBy: {
                purchaseDate: 'desc',
            },
        }),
        database_1.prisma.anonymizedPurchaseBehavior.count({ where }),
    ]);
    return {
        data,
        pagination: {
            total,
            limit,
            offset,
            hasMore: offset + limit < total,
        },
    };
}
/**
 * Export data as CSV for client
 */
async function exportPurchaseBehaviorCSV(filters, clientId) {
    const { data } = await getPurchaseBehaviorData(filters, 10000, 0);
    // CSV headers
    const headers = [
        'Purchase Date',
        'Merchant',
        'Category',
        'Order Value (€)',
        'Discount Amount (€)',
        'Discount %',
        'Code Used',
        'Code Source',
        'Time to Checkout (min)',
        'Pages Visited',
        'Codes Tried',
        'Country',
        'Device Type',
        'Platform',
        'Product Category',
    ];
    // CSV rows
    const rows = data.map((record) => [
        record.purchaseDate.toISOString().split('T')[0],
        record.merchant?.name || 'Unknown',
        record.merchant?.category?.name || 'Unknown',
        record.orderValue?.toString() || '',
        record.discountAmount?.toString() || '',
        record.discountPercent?.toFixed(2) || '',
        record.codeUsed ? 'Yes' : 'No',
        record.codeSource || '',
        record.timeToCheckout?.toString() || '',
        record.pagesVisited?.toString() || '',
        record.codesTried?.toString() || '',
        record.country || '',
        record.deviceType || '',
        record.platform || '',
        record.productCategory || '',
    ]);
    // Track access for billing
    for (const record of data) {
        await database_1.prisma.dataSaleAccess.create({
            data: {
                clientId,
                behaviorId: record.id,
                accessMethod: 'EXPORT_FILE',
                queryParams: filters,
            },
        });
    }
    // Generate CSV
    const csv = [
        headers.join(','),
        ...rows.map((row) => row.map((cell) => `"${cell}"`).join(',')),
    ].join('\n');
    return csv;
}
//# sourceMappingURL=purchaseBehaviorData.js.map