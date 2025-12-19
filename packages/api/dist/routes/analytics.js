"use strict";
/**
 * Analytics Routes
 *
 * Public stats for transparency
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyticsRouter = void 0;
const express_1 = require("express");
const analytics_1 = require("../services/analytics");
const codeRanking_1 = require("../services/codeRanking");
exports.analyticsRouter = (0, express_1.Router)();
/**
 * GET /api/analytics/public
 * Public stats for transparency
 */
exports.analyticsRouter.get('/public', async (req, res, next) => {
    try {
        const stats = await (0, analytics_1.getPublicStats)();
        res.json({
            success: true,
            data: stats,
        });
    }
    catch (error) {
        next(error);
    }
});
/**
 * GET /api/analytics/ranking-explained
 * Explain how codes are ranked (transparency)
 */
exports.analyticsRouter.get('/ranking-explained', (req, res) => {
    res.json({
        success: true,
        data: (0, codeRanking_1.getRankingExplanation)(),
    });
});
//# sourceMappingURL=analytics.js.map