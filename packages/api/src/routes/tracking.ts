/**
 * Tracking API Routes
 * 
 * Endpoints for logging merchant visits and errors
 * Used by extension, mobile apps, and website
 */

import { Router, Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// ============================================
// LOG MERCHANT VISIT
// ============================================

interface VisitPayload {
  domain: string;
  platform: string;
  country?: string;
  locale?: string;
  pageType?: string;
  pageUrl?: string;
  promoFieldDetected?: boolean;
  codeApplied?: boolean;
  codeUsed?: string;
  codeWorked?: boolean;
  sessionId?: string;
  userId?: string;
  deviceType?: string;
  browser?: string;
  os?: string;
}

router.post('/visit', async (req: Request, res: Response) => {
  try {
    const payload: VisitPayload = req.body;

    // Validate required fields
    if (!payload.domain || !payload.platform) {
      return res.status(400).json({ error: 'domain and platform are required' });
    }

    // Normalize domain
    const domain = payload.domain
      .replace(/^(https?:\/\/)?(www\.)?/, '')
      .split('/')[0]
      .toLowerCase();

    // Check if merchant exists in DB
    const merchant = await prisma.merchant.findFirst({
      where: {
        OR: [
          { domain: domain },
          { domain: { contains: domain } },
          { alternativeDomains: { has: domain } },
        ],
      },
    });

    // Log the visit
    await prisma.merchantVisit.create({
      data: {
        domain,
        merchantId: merchant?.id,
        platform: payload.platform as any,
        country: payload.country,
        locale: payload.locale,
        pageType: payload.pageType as any,
        pageUrl: anonymizeUrl(payload.pageUrl),
        promoFieldDetected: payload.promoFieldDetected ?? false,
        codeApplied: payload.codeApplied ?? false,
        codeUsed: payload.codeUsed,
        codeWorked: payload.codeWorked,
        sessionId: payload.sessionId,
        userId: payload.userId,
        deviceType: payload.deviceType,
        browser: payload.browser,
        os: payload.os,
      },
    });

    // Update or create affiliate opportunity
    await updateAffiliateOpportunity(domain, payload);

    res.json({ success: true });
  } catch (error) {
    console.error('Error logging visit:', error);
    res.status(500).json({ error: 'Failed to log visit' });
  }
});

// ============================================
// LOG ERROR
// ============================================

interface ErrorPayload {
  type: string;
  message: string;
  stack?: string;
  platform: string;
  version?: string;
  sessionId?: string;
  userId?: string;
  deviceType?: string;
  browser?: string;
  browserVersion?: string;
  os?: string;
  osVersion?: string;
  url?: string;
  domain?: string;
  metadata?: any;
}

router.post('/error', async (req: Request, res: Response) => {
  try {
    const payload: ErrorPayload = req.body;

    // Validate required fields
    if (!payload.type || !payload.message || !payload.platform) {
      return res.status(400).json({ error: 'type, message and platform are required' });
    }

    await prisma.errorLog.create({
      data: {
        type: payload.type as any,
        message: payload.message.substring(0, 1000), // Limit message length
        stack: payload.stack?.substring(0, 5000),
        platform: payload.platform as any,
        version: payload.version,
        sessionId: payload.sessionId,
        userId: payload.userId,
        deviceType: payload.deviceType,
        browser: payload.browser,
        browserVersion: payload.browserVersion,
        os: payload.os,
        osVersion: payload.osVersion,
        url: anonymizeUrl(payload.url),
        domain: payload.domain,
        metadata: payload.metadata,
      },
    });

    res.json({ success: true });
  } catch (error) {
    console.error('Error logging error:', error);
    res.status(500).json({ error: 'Failed to log error' });
  }
});

// ============================================
// BATCH LOG (for offline sync)
// ============================================

router.post('/batch', async (req: Request, res: Response) => {
  try {
    const { visits = [], errors = [] } = req.body;

    // Process visits
    for (const visit of visits) {
      try {
        const domain = visit.domain
          .replace(/^(https?:\/\/)?(www\.)?/, '')
          .split('/')[0]
          .toLowerCase();

        const merchant = await prisma.merchant.findFirst({
          where: { domain: { contains: domain } },
        });

        await prisma.merchantVisit.create({
          data: {
            domain,
            merchantId: merchant?.id,
            platform: visit.platform,
            country: visit.country,
            locale: visit.locale,
            pageType: visit.pageType,
            pageUrl: anonymizeUrl(visit.pageUrl),
            promoFieldDetected: visit.promoFieldDetected ?? false,
            codeApplied: visit.codeApplied ?? false,
            codeUsed: visit.codeUsed,
            codeWorked: visit.codeWorked,
            sessionId: visit.sessionId,
            deviceType: visit.deviceType,
            browser: visit.browser,
            os: visit.os,
            createdAt: visit.timestamp ? new Date(visit.timestamp) : new Date(),
          },
        });

        await updateAffiliateOpportunity(domain, visit);
      } catch (e) {
        console.error('Error processing batch visit:', e);
      }
    }

    // Process errors
    for (const error of errors) {
      try {
        await prisma.errorLog.create({
          data: {
            type: error.type,
            message: error.message?.substring(0, 1000),
            stack: error.stack?.substring(0, 5000),
            platform: error.platform,
            version: error.version,
            sessionId: error.sessionId,
            deviceType: error.deviceType,
            browser: error.browser,
            os: error.os,
            url: anonymizeUrl(error.url),
            domain: error.domain,
            metadata: error.metadata,
            createdAt: error.timestamp ? new Date(error.timestamp) : new Date(),
          },
        });
      } catch (e) {
        console.error('Error processing batch error:', e);
      }
    }

    res.json({ 
      success: true, 
      processed: { visits: visits.length, errors: errors.length } 
    });
  } catch (error) {
    console.error('Error processing batch:', error);
    res.status(500).json({ error: 'Failed to process batch' });
  }
});

// ============================================
// HELPERS
// ============================================

function anonymizeUrl(url?: string): string | undefined {
  if (!url) return undefined;
  
  try {
    const parsed = new URL(url);
    // Keep only domain and path, remove query params (may contain personal data)
    return `${parsed.hostname}${parsed.pathname}`;
  } catch {
    return url.split('?')[0];
  }
}

async function updateAffiliateOpportunity(domain: string, visit: VisitPayload) {
  try {
    const existing = await prisma.affiliateOpportunity.findUnique({
      where: { domain },
    });

    if (existing) {
      // Update existing
      const updates: any = {
        totalVisits: { increment: 1 },
        lastSeen: new Date(),
      };

      if (visit.pageType === 'CHECKOUT' || visit.pageType === 'checkout') {
        updates.checkoutVisits = { increment: 1 };
      }

      if (visit.promoFieldDetected || visit.codeApplied) {
        updates.codeAttempts = { increment: 1 };
      }

      await prisma.affiliateOpportunity.update({
        where: { domain },
        data: updates,
      });

      // Recalculate priority score
      await recalculatePriorityScore(domain);
    } else {
      // Create new opportunity
      await prisma.affiliateOpportunity.create({
        data: {
          domain,
          merchantName: extractMerchantName(domain),
          totalVisits: 1,
          uniqueUsers: 1,
          checkoutVisits: (visit.pageType === 'CHECKOUT' || visit.pageType === 'checkout') ? 1 : 0,
          codeAttempts: (visit.promoFieldDetected || visit.codeApplied) ? 1 : 0,
        },
      });
    }
  } catch (e) {
    console.error('Error updating affiliate opportunity:', e);
  }
}

async function recalculatePriorityScore(domain: string) {
  const opp = await prisma.affiliateOpportunity.findUnique({
    where: { domain },
  });

  if (!opp) return;

  // Calculate priority score based on:
  // - Total visits (40%)
  // - Checkout visits (30%)
  // - Code attempts (20%)
  // - Has affiliate program (10%)

  let score = 0;

  // Visits score (max 40 points)
  score += Math.min(40, Math.log10(opp.totalVisits + 1) * 15);

  // Checkout score (max 30 points)
  score += Math.min(30, Math.log10(opp.checkoutVisits + 1) * 12);

  // Code attempts score (max 20 points)
  score += Math.min(20, Math.log10(opp.codeAttempts + 1) * 10);

  // Known program bonus
  if (opp.hasKnownProgram) score += 10;

  // Calculate potential revenue
  const potentialRevenue = 
    opp.estimatedMonthlyVisits * 
    opp.estimatedConversionRate * 
    opp.estimatedAvgOrderValue * 
    (opp.estimatedCommission || 0.05);

  await prisma.affiliateOpportunity.update({
    where: { domain },
    data: {
      priorityScore: Math.round(score),
      potentialMonthlyRevenue: potentialRevenue,
      estimatedMonthlyVisits: opp.totalVisits * 30, // Rough monthly estimate
    },
  });
}

function extractMerchantName(domain: string): string {
  // Extract a readable name from domain
  const parts = domain.split('.');
  const name = parts[0] === 'www' ? parts[1] : parts[0];
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export default router;







