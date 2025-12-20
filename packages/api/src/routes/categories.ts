/**
 * Categories API Routes
 * 
 * Provides category listings with code counts
 */

import { Router } from 'express';
import { prisma } from '@dealdrop/database';

export const categoriesRouter: Router = Router();

/**
 * GET /api/categories
 * Get all categories
 */
categoriesRouter.get('/', async (req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
    });

    res.json({
      success: true,
      data: categories.map(cat => ({
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        icon: cat.icon,
        color: cat.color,
      })),
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/categories/counts
 * Get categories with their active code counts
 */
categoriesRouter.get('/counts', async (req, res, next) => {
  try {
    // Get all categories with merchants and their promo code counts
    const categories = await prisma.category.findMany({
      include: {
        merchants: {
          where: { isActive: true },
          include: {
            _count: {
              select: {
                promoCodes: true,
              },
            },
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    // Transform to include total code count per category
    const categoriesWithCounts = categories.map(cat => {
      const totalCodes = cat.merchants.reduce((sum, merchant) => {
        return sum + (merchant._count?.promoCodes || 0);
      }, 0);

      return {
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        icon: cat.icon,
        color: cat.color,
        codeCount: totalCodes,
        merchantCount: cat.merchants.length,
      };
    });

    // Sort by code count (most codes first)
    const sorted = categoriesWithCounts.sort((a, b) => {
      return b.codeCount - a.codeCount;
    });

    res.json({
      success: true,
      data: sorted,
      meta: {
        totalCategories: sorted.length,
        totalCodes: sorted.reduce((sum, cat) => sum + cat.codeCount, 0),
      },
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/categories/:slug
 * Get single category with its merchants
 */
categoriesRouter.get('/:slug', async (req, res, next) => {
  try {
    const { slug } = req.params;

    const category = await prisma.category.findFirst({
      where: { 
        slug,
      },
      include: {
        merchants: {
          where: { isActive: true },
          include: {
            _count: {
              select: { promoCodes: true },
            },
          },
          orderBy: { name: 'asc' },
        },
      },
    });

    if (!category) {
      return res.status(404).json({
        success: false,
        error: 'Category not found',
      });
    }

    res.json({
      success: true,
      data: {
        id: category.id,
        name: category.name,
        slug: category.slug,
        icon: category.icon,
        color: category.color,
        merchants: category.merchants.map(m => ({
          id: m.id,
          name: m.name,
          slug: m.slug,
          domain: m.domain,
          logo: m.logo,
          codeCount: m._count?.promoCodes || 0,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
});
