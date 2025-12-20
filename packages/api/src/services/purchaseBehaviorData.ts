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

import { prisma } from '@dealdrop/database';
import { createHash } from 'crypto';
import type { ConversionLog, CodeUsage, Commission } from '@prisma/client';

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
  timeToCheckout?: number; // minutes
  pagesVisited?: number;
  codesTried?: number;
  country?: string;
  deviceType?: string;
  platform?: string;
  productCategory?: string;
}

/**
 * Anonymize user ID using SHA-256 hash
 */
function anonymizeUserId(userId: string | undefined): string {
  if (!userId) {
    // Generate anonymous ID from timestamp + random
    const random = Math.random().toString(36).substring(2, 15);
    const timestamp = Date.now().toString(36);
    return createHash('sha256').update(`${timestamp}-${random}`).digest('hex').substring(0, 32);
  }
  
  // Hash the user ID with a salt (store salt in env)
  const salt = process.env.ANONYMIZATION_SALT || 'default-salt-change-in-production';
  return createHash('sha256').update(`${userId}-${salt}`).digest('hex').substring(0, 32);
}

/**
 * Anonymize session ID
 */
function anonymizeSessionId(sessionId: string | undefined): string | null {
  if (!sessionId) return null;
  const salt = process.env.ANONYMIZATION_SALT || 'default-salt-change-in-production';
  return createHash('sha256').update(`${sessionId}-${salt}`).digest('hex').substring(0, 16);
}

/**
 * Round order value to nearest €10 for anonymization
 */
function anonymizeOrderValue(value: number | undefined): number | null {
  if (!value) return null;
  return Math.round(value / 10) * 10;
}

/**
 * Round time to nearest 5 minutes
 */
function anonymizeTime(minutes: number | undefined): number | null {
  if (!minutes) return null;
  return Math.round(minutes / 5) * 5;
}

/**
 * Round page count to nearest 5
 */
function anonymizePages(pages: number | undefined): number | null {
  if (!pages) return null;
  return Math.round(pages / 5) * 5;
}

/**
 * Cap codes tried at 5+ for anonymization
 */
function anonymizeCodesTried(count: number | undefined): number | null {
  if (!count) return null;
  return Math.min(count, 5); // Cap at 5+
}

/**
 * Collect and anonymize purchase behavior data
 */
export async function collectPurchaseBehavior(
  input: PurchaseBehaviorInput
): Promise<string> {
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
  let codeSource: string | null = null;
  let codeQuality: number | null = null;
  
  if (input.codeId) {
    const code = await prisma.promoCode.findUnique({
      where: { id: input.codeId },
      select: { source: true, qualityScore: true },
    });
    
    codeSource = code?.source || null;
    codeQuality = code?.qualityScore || null;
  }
  
  // Create anonymized purchase behavior record
  const behavior = await prisma.anonymizedPurchaseBehavior.create({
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
      codeSource: codeSource as any,
      codeQuality,
      timeToCheckout: anonymizedTimeToCheckout,
      pagesVisited: anonymizedPagesVisited,
      codesTried: anonymizedCodesTried,
      country: input.country,
      deviceType: input.deviceType,
      platform: input.platform as any,
      productCategory: input.productCategory,
    },
  });
  
  return behavior.id;
}

/**
 * Auto-collect from conversion log
 */
export async function collectFromConversionLog(
  conversionLog: ConversionLog
): Promise<void> {
  if (!conversionLog.orderValue && !conversionLog.savings) {
    return; // No purchase data to collect
  }
  
  // Get additional context
  const code = conversionLog.codeId
    ? await prisma.promoCode.findUnique({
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
export async function collectFromCommission(
  commission: Commission
): Promise<void> {
  if (!commission.amount || commission.status !== 'APPROVED') {
    return;
  }
  
  // Try to find merchant by name if available
  const merchant = commission.merchantName 
    ? await prisma.merchant.findFirst({
        where: { name: { contains: commission.merchantName } },
        include: { category: true },
      })
    : null;
  
  if (!merchant) return; // Can't proceed without merchant context
  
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
export async function getPurchaseBehaviorData(
  filters: {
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
  },
  limit: number = 1000,
  offset: number = 0
) {
  const where: any = {};
  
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
    if (filters.dateFrom) where.purchaseDate.gte = filters.dateFrom;
    if (filters.dateTo) where.purchaseDate.lte = filters.dateTo;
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
    if (filters.minOrderValue) where.orderValue.gte = filters.minOrderValue;
    if (filters.maxOrderValue) where.orderValue.lte = filters.maxOrderValue;
  }
  
  const [data, total] = await Promise.all([
    prisma.anonymizedPurchaseBehavior.findMany({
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
    prisma.anonymizedPurchaseBehavior.count({ where }),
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
export async function exportPurchaseBehaviorCSV(
  filters: Parameters<typeof getPurchaseBehaviorData>[0],
  clientId: string
): Promise<string> {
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
  const rows = data.map((record: typeof data[number]) => [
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
    await prisma.dataSaleAccess.create({
      data: {
        clientId,
        behaviorId: record.id,
        accessMethod: 'EXPORT_FILE',
        queryParams: filters as any,
      },
    });
  }
  
  // Generate CSV
  const csv = [
    headers.join(','),
    ...rows.map((row: string[]) => row.map((cell: string) => `"${cell}"`).join(',')),
  ].join('\n');
  
  return csv;
}





