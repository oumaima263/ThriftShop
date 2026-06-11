/**
 * Data Sales API Routes
 * 
 * API for selling anonymized purchase behavior data to B2B clients.
 * 
 * Authentication: API Key + Secret
 * Rate limiting: Based on contract quota
 * GDPR: All data is anonymized, no PII
 */

import { Router, Request, Response, NextFunction } from 'express';
import { logError } from '../services/loggingService';
import { prisma } from '@dealdrop/database';
import {
  getPurchaseBehaviorData,
  exportPurchaseBehaviorCSV,
} from '../services/purchaseBehaviorData';
import { createHash } from 'crypto';

const router: ReturnType<typeof Router> = Router();

/**
 * Middleware: Authenticate API client
 */
async function authenticateClient(
  req: Request,
  res: Response,
  next: NextFunction
) {
  const apiKey = req.headers['x-api-key'] as string;
  const apiSecret = req.headers['x-api-secret'] as string;

  if (!apiKey || !apiSecret) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'API key and secret required',
    });
  }

  // Find client by API key
  const client = await prisma.dataSaleClient.findUnique({
    where: { apiKey },
    select: {
      id: true,
      name: true,
      isActive: true,
      apiSecret: true,
      monthlyQuota: true,
      recordsAccessed: true,
      allowedMerchants: true,
      allowedCountries: true,
      allowedCategories: true,
      dateRangeStart: true,
      dateRangeEnd: true,
    },
  });

  if (!client || !client.isActive) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid or inactive API key',
    });
  }

  // Verify API secret (should be hashed in production)
  // For now, simple comparison (should use bcrypt in production)
  if (client.apiSecret !== apiSecret) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid API secret',
    });
  }

  // Check monthly quota
  if (client.monthlyQuota && client.recordsAccessed >= client.monthlyQuota) {
    return res.status(429).json({
      error: 'Quota Exceeded',
      message: 'Monthly quota exceeded. Please upgrade your plan.',
    });
  }

  // Attach client to request
  (req as any).client = client;
  next();
}

/**
 * GET /api/data-sales/purchase-behavior
 * Get anonymized purchase behavior data
 */
router.get(
  '/purchase-behavior',
  authenticateClient,
  async (req: Request, res: Response) => {
    try {
      const client = (req as any).client;
      
      // Parse query parameters
      const {
        merchantIds,
        categoryIds,
        countries,
        dateFrom,
        dateTo,
        deviceTypes,
        platforms,
        codeUsed,
        minOrderValue,
        maxOrderValue,
        limit = '1000',
        offset = '0',
      } = req.query;

      // Apply client restrictions
      const filters: any = {};

      // Merchant filter
      if (merchantIds) {
        const requestedIds = (merchantIds as string).split(',');
        if (client.allowedMerchants.length > 0) {
          // Only allow merchants in client's allowed list
          filters.merchantIds = requestedIds.filter((id) =>
            client.allowedMerchants.includes(id)
          );
        } else {
          filters.merchantIds = requestedIds;
        }
      } else if (client.allowedMerchants.length > 0) {
        filters.merchantIds = client.allowedMerchants;
      }

      // Category filter
      if (categoryIds) {
        const requestedIds = (categoryIds as string).split(',');
        if (client.allowedCategories.length > 0) {
          filters.categoryIds = requestedIds.filter((id) =>
            client.allowedCategories.includes(id)
          );
        } else {
          filters.categoryIds = requestedIds;
        }
      } else if (client.allowedCategories.length > 0) {
        filters.categoryIds = client.allowedCategories;
      }

      // Country filter
      if (countries) {
        const requestedCountries = (countries as string).split(',');
        if (client.allowedCountries.length > 0) {
          filters.countries = requestedCountries.filter((c) =>
            client.allowedCountries.includes(c)
          );
        } else {
          filters.countries = requestedCountries;
        }
      } else if (client.allowedCountries.length > 0) {
        filters.countries = client.allowedCountries;
      }

      // Date range
      if (dateFrom) filters.dateFrom = new Date(dateFrom as string);
      if (dateTo) filters.dateTo = new Date(dateTo as string);

      // Apply client date restrictions
      if (client.dateRangeStart) {
        filters.dateFrom = filters.dateFrom
          ? new Date(Math.max(filters.dateFrom.getTime(), client.dateRangeStart.getTime()))
          : client.dateRangeStart;
      }
      if (client.dateRangeEnd) {
        filters.dateTo = filters.dateTo
          ? new Date(Math.min(filters.dateTo.getTime(), client.dateRangeEnd.getTime()))
          : client.dateRangeEnd;
      }

      // Other filters
      if (deviceTypes) filters.deviceTypes = (deviceTypes as string).split(',');
      if (platforms) filters.platforms = (platforms as string).split(',');
      if (codeUsed !== undefined) filters.codeUsed = codeUsed === 'true';
      if (minOrderValue) filters.minOrderValue = parseFloat(minOrderValue as string);
      if (maxOrderValue) filters.maxOrderValue = parseFloat(maxOrderValue as string);

      // Get data
      const result = await getPurchaseBehaviorData(
        filters,
        parseInt(limit as string),
        parseInt(offset as string)
      );

      // Track access for billing
      for (const record of result.data) {
        await prisma.dataSaleAccess.create({
          data: {
            clientId: client.id,
            behaviorId: record.id,
            accessMethod: 'API_DOWNLOAD',
            queryParams: filters as any,
          },
        });
      }

      // Update client access count
      await prisma.dataSaleClient.update({
        where: { id: client.id },
        data: {
          recordsAccessed: { increment: result.data.length },
          lastAccess: new Date(),
        },
      });

      res.json({
        success: true,
        data: result.data,
        pagination: result.pagination,
        metadata: {
          clientName: client.name,
          recordsAccessed: client.recordsAccessed + result.data.length,
          monthlyQuota: client.monthlyQuota,
        },
      });
    } catch (error) {
      logError({
        type: 'DATA_SALES_ERROR',
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        platform: 'API',
        url: req.url,
        domain: req.hostname,
        req,
      }).catch(() => {});
      res.status(500).json({
        error: 'Internal Server Error',
      });
    }
  }
);

/**
 * GET /api/data-sales/purchase-behavior/export
 * Export data as CSV
 */
router.get(
  '/purchase-behavior/export',
  authenticateClient,
  async (req: Request, res: Response) => {
    try {
      const client = (req as any).client;
      
      // Parse query parameters (same logic as main endpoint)
      const {
        merchantIds,
        categoryIds,
        countries,
        dateFrom,
        dateTo,
        deviceTypes,
        platforms,
        codeUsed,
        minOrderValue,
        maxOrderValue,
      } = req.query;

      // Apply client restrictions (same as main endpoint)
      const filters: any = {};

      if (merchantIds) {
        const requestedIds = (merchantIds as string).split(',');
        if (client.allowedMerchants.length > 0) {
          filters.merchantIds = requestedIds.filter((id) =>
            client.allowedMerchants.includes(id)
          );
        } else {
          filters.merchantIds = requestedIds;
        }
      } else if (client.allowedMerchants.length > 0) {
        filters.merchantIds = client.allowedMerchants;
      }

      if (categoryIds) {
        const requestedIds = (categoryIds as string).split(',');
        if (client.allowedCategories.length > 0) {
          filters.categoryIds = requestedIds.filter((id) =>
            client.allowedCategories.includes(id)
          );
        } else {
          filters.categoryIds = requestedIds;
        }
      } else if (client.allowedCategories.length > 0) {
        filters.categoryIds = client.allowedCategories;
      }

      if (countries) {
        const requestedCountries = (countries as string).split(',');
        if (client.allowedCountries.length > 0) {
          filters.countries = requestedCountries.filter((c) =>
            client.allowedCountries.includes(c)
          );
        } else {
          filters.countries = requestedCountries;
        }
      } else if (client.allowedCountries.length > 0) {
        filters.countries = client.allowedCountries;
      }

      if (dateFrom) filters.dateFrom = new Date(dateFrom as string);
      if (dateTo) filters.dateTo = new Date(dateTo as string);

      if (client.dateRangeStart) {
        filters.dateFrom = filters.dateFrom
          ? new Date(Math.max(filters.dateFrom.getTime(), client.dateRangeStart.getTime()))
          : client.dateRangeStart;
      }
      if (client.dateRangeEnd) {
        filters.dateTo = filters.dateTo
          ? new Date(Math.min(filters.dateTo.getTime(), client.dateRangeEnd.getTime()))
          : client.dateRangeEnd;
      }

      if (deviceTypes) filters.deviceTypes = (deviceTypes as string).split(',');
      if (platforms) filters.platforms = (platforms as string).split(',');
      if (codeUsed !== undefined) filters.codeUsed = codeUsed === 'true';
      if (minOrderValue) filters.minOrderValue = parseFloat(minOrderValue as string);
      if (maxOrderValue) filters.maxOrderValue = parseFloat(maxOrderValue as string);
      
      const csv = await exportPurchaseBehaviorCSV(filters, client.id);

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="purchase-behavior-${Date.now()}.csv"`
      );
      res.send(csv);
    } catch (error) {
      logError({
        type: 'DATA_EXPORT_ERROR',
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        platform: 'API',
        url: req.url,
        domain: req.hostname,
        req,
      }).catch(() => {});
      res.status(500).json({
        error: 'Internal Server Error',
      });
    }
  }
);

/**
 * GET /api/data-sales/stats
 * Get aggregated statistics (doesn't count toward quota)
 */
router.get('/stats', authenticateClient, async (req: Request, res: Response) => {
  try {
    const client = (req as any).client;

    // Get basic stats
    const totalRecords = await prisma.anonymizedPurchaseBehavior.count({
      where: {
        merchantId: client.allowedMerchants.length > 0
          ? { in: client.allowedMerchants }
          : undefined,
        country: client.allowedCountries.length > 0
          ? { in: client.allowedCountries }
          : undefined,
      },
    });

    const merchantsCount = await prisma.anonymizedPurchaseBehavior.groupBy({
      by: ['merchantId'],
      where: {
        merchantId: client.allowedMerchants.length > 0
          ? { in: client.allowedMerchants }
          : undefined,
      },
      _count: true,
    });

    const countriesCount = await prisma.anonymizedPurchaseBehavior.groupBy({
      by: ['country'],
      where: {
        country: client.allowedCountries.length > 0
          ? { in: client.allowedCountries }
          : undefined,
      },
      _count: true,
    });

    res.json({
      success: true,
      data: {
        totalRecords,
        uniqueMerchants: merchantsCount.length,
        uniqueCountries: countriesCount.length,
        yourQuota: {
          used: client.recordsAccessed,
          limit: client.monthlyQuota,
          remaining: client.monthlyQuota
            ? client.monthlyQuota - client.recordsAccessed
            : null,
        },
      },
    });
  } catch (error) {
    logError({
      type: 'DATA_SALES_STATS_ERROR',
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      platform: 'API',
      url: req.url,
      domain: req.hostname,
      req,
    }).catch(() => {});
    res.status(500).json({
      error: 'Internal Server Error',
    });
  }
});

export default router;





