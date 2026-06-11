/**
 * Merchants API Routes
 */

import { Router } from 'express';
import { prisma } from '@dealdrop/database';
import { parsePaginationParams, buildPaginationResponse } from '@dealdrop/shared';

export const merchantsRouter: Router = Router();

/**
 * GET /api/merchants
 * Get all merchants with code counts
 */
merchantsRouter.get('/', async (req, res, next) => {
  try {
    const { category, country, page = '1', limit = '50' } = req.query;

    const pagination = parsePaginationParams({ page: page as string, limit: limit as string });
    const { page: pageNum, limit: limitNum, skip } = pagination;

    const where: any = { isActive: true };

    if (category) {
      where.category = { slug: category };
    }

    if (country) {
      where.countries = { has: country };
    }

    const [merchants, total] = await Promise.all([
      prisma.merchant.findMany({
        where,
        include: {
          category: {
            select: { name: true, slug: true },
          },
          _count: {
            select: {
              promoCodes: {
                where: {
                  isActive: true,
                  processingStatus: 'PUBLISHED',
                },
              },
            },
          },
        },
        orderBy: { name: 'asc' },
        skip,
        take: limitNum,
      }),
      prisma.merchant.count({ where }),
    ]);

    res.json({
      success: true,
      data: merchants.map((m: typeof merchants[0]) => ({
        id: m.id,
        name: m.name,
        slug: m.slug,
        domain: m.domain,
        logo: m.logo,
        category: m.category,
        countries: m.countries,
        codesCount: m._count.promoCodes,
        // Transparency
        hasAffiliateProgram: m.hasAffiliateProgram,
      })),
      pagination: buildPaginationResponse(pagination, total),
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/merchants/:slug
 * Get merchant details with codes
 */
merchantsRouter.get('/:slug', async (req, res, next) => {
  try {
    const { slug } = req.params;

    const merchant = await prisma.merchant.findUnique({
      where: { slug },
      include: {
        category: true,
        promoCodes: {
          where: {
            isActive: true,
            processingStatus: 'PUBLISHED',
          },
          orderBy: { qualityScore: 'desc' },
          include: {
            _count: {
              select: { feedback: true },
            },
          },
        },
      },
    });

    if (!merchant) {
      return res.status(404).json({
        success: false,
        error: 'Merchant not found',
      });
    }

    res.json({
      success: true,
      data: {
        id: merchant.id,
        name: merchant.name,
        slug: merchant.slug,
        domain: merchant.domain,
        logo: merchant.logo,
        description: merchant.description,
        category: merchant.category,
        countries: merchant.countries,
        codes: merchant.promoCodes.map((c: typeof merchant.promoCodes[0]) => ({
          id: c.id,
          code: c.code,
          discountType: c.discountType,
          discountValue: c.discountValue,
          description: c.description,
          successRate: c.successRate,
          feedbackCount: c._count.feedback,
          isFirstTimeOnly: c.isFirstTimeOnly,
          isExclusive: c.isExclusive,
          validUntil: c.validUntil,
        })),
        // Full transparency on affiliate status
        affiliate: {
          hasProgram: merchant.hasAffiliateProgram,
          disclosure: merchant.hasAffiliateProgram
            ? 'DealDrop is an affiliate partner of this store. When you make a purchase through our links, we may earn a commission at no extra cost to you. This does NOT affect which codes we show or how we rank them.'
            : 'DealDrop does NOT have an affiliate partnership with this store. We share these codes purely because they benefit you.',
        },
      },
    });
  } catch (error) {
    next(error);
  }
});


