"use strict";
/**
 * User API Routes
 *
 * Endpoints for user preferences and consent management
 */
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("@dealdrop/database");
const router = (0, express_1.Router)();
/**
 * POST /api/user/consent/data-collection
 * Update user consent for anonymized data collection
 */
router.post('/consent/data-collection', async (req, res) => {
    try {
        const userId = req.headers['x-user-id'];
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
        const user = await database_1.prisma.user.update({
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
    }
    catch (error) {
        console.error('Error updating consent:', error);
        res.status(500).json({
            success: false,
            error: error.message,
        });
    }
});
/**
 * GET /api/user/consent/data-collection
 * Get user consent status
 */
router.get('/consent/data-collection', async (req, res) => {
    try {
        const userId = req.headers['x-user-id'];
        if (!userId) {
            return res.status(400).json({
                success: false,
                error: 'User ID required',
            });
        }
        const user = await database_1.prisma.user.findUnique({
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
    }
    catch (error) {
        console.error('Error fetching consent:', error);
        res.status(500).json({
            success: false,
            error: error.message,
        });
    }
});
exports.default = router;
//# sourceMappingURL=user.js.map