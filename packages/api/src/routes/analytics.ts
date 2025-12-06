/**
 * Analytics Routes
 * 
 * Public stats for transparency
 */

import { Router } from 'express';
import { getPublicStats } from '../services/analytics';
import { getRankingExplanation } from '../services/codeRanking';

export const analyticsRouter: Router = Router();

/**
 * GET /api/analytics/public
 * Public stats for transparency
 */
analyticsRouter.get('/public', async (req, res, next) => {
  try {
    const stats = await getPublicStats();
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/analytics/ranking-explained
 * Explain how codes are ranked (transparency)
 */
analyticsRouter.get('/ranking-explained', (req, res) => {
  res.json({
    success: true,
    data: getRankingExplanation(),
  });
});


