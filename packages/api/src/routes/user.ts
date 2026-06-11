/**
 * User API Routes
 * 
 * Endpoints for user preferences and consent management
 */

import { Router, Request, Response } from 'express';
import { prisma } from '@dealdrop/database';

const router: ReturnType<typeof Router> = Router();

/**
 * POST /api/user/consent/data-collection
 * Update user consent for anonymized data collection
 */
router.post('/consent/data-collection', async (req: Request, res: Response) => {
  try {
    const userId = req.headers['x-user-id'] as string;
    const { consent } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'User ID required',
      });
    }

    if (typeof consent !== 'boolean') {
      return res.status(400).json({
        success: false,
        error: 'Consent must be a boolean',
      });
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        dataCollectionConsent: consent,
        dataCollectionConsentDate: consent ? new Date() : null,
      },
    });

    res.json({
      success: true,
      data: {
        dataCollectionConsent: user.dataCollectionConsent,
        dataCollectionConsentDate: user.dataCollectionConsentDate,
      },
    });
  } catch (error: any) {
    console.error('Error updating consent:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to update consent',
    });
  }
});

/**
 * GET /api/user/consent/data-collection
 * Get user consent status
 */
router.get('/consent/data-collection', async (req: Request, res: Response) => {
  try {
    const userId = req.headers['x-user-id'] as string;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'User ID required',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        dataCollectionConsent: true,
        dataCollectionConsentDate: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    res.json({
      success: true,
      data: {
        dataCollectionConsent: user.dataCollectionConsent,
        dataCollectionConsentDate: user.dataCollectionConsentDate,
      },
    });
  } catch (error: any) {
    console.error('Error fetching consent:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch consent',
    });
  }
});

export default router;





