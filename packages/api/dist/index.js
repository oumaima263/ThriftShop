"use strict";
/**
 * DealDrop API Server
 *
 * Built on transparency and user-first principles:
 * - Clear affiliate disclosure on all codes
 * - User feedback publicly visible
 * - Privacy-focused (minimal data collection)
 * - Quality-based ranking (NOT affiliate commission based)
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const codes_1 = require("./routes/codes");
const merchants_1 = require("./routes/merchants");
const categories_1 = require("./routes/categories");
const feedback_1 = require("./routes/feedback");
const affiliate_1 = require("./routes/affiliate");
const analytics_1 = require("./routes/analytics");
const tracking_1 = __importDefault(require("./routes/tracking"));
const conversion_1 = require("./routes/conversion");
const admin_1 = __importDefault(require("./routes/admin"));
const dataSales_1 = __importDefault(require("./routes/dataSales"));
const user_1 = __importDefault(require("./routes/user"));
const errorHandler_1 = require("./middleware/errorHandler");
const rateLimiter_1 = require("./middleware/rateLimiter");
const app = (0, express_1.default)();
const PORT = process.env.API_PORT || 3001;
// Security middleware
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'],
    credentials: true,
}));
app.use(express_1.default.json());
app.use(rateLimiter_1.rateLimiter);
// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
// API info with transparency statement
app.get('/api', (req, res) => {
    res.json({
        name: 'DealDrop API',
        version: '1.0.0',
        transparency: {
            message: 'DealDrop operates with complete transparency.',
            affiliateDisclosure: 'Some codes are affiliate links. This is clearly marked on each code.',
            ranking: 'Codes are ranked by quality and user benefit, NOT by affiliate commission.',
            privacy: 'We do not sell user data. Privacy is our priority.',
            adFree: 'DealDrop is completely ad-free.',
        },
        endpoints: {
            codes: '/api/codes',
            merchants: '/api/merchants',
            feedback: '/api/feedback',
            analytics: '/api/analytics',
            tracking: '/api/tracking',
            admin: '/api/admin',
            dataSales: '/api/data-sales',
            user: '/api/user',
        },
    });
});
// Routes
app.use('/api/codes', codes_1.codesRouter);
app.use('/api/merchants', merchants_1.merchantsRouter);
app.use('/api/categories', categories_1.categoriesRouter);
app.use('/api/feedback', feedback_1.feedbackRouter);
app.use('/api/affiliate', affiliate_1.affiliateRouter);
app.use('/api/analytics', analytics_1.analyticsRouter);
app.use('/api/tracking', tracking_1.default);
app.use('/api/conversion', conversion_1.conversionRouter);
app.use('/api/admin', admin_1.default);
app.use('/api/data-sales', dataSales_1.default);
app.use('/api/user', user_1.default);
// Error handling
app.use(errorHandler_1.errorHandler);
app.listen(PORT, () => {
    console.log(`
🎯 DealDrop API Server
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🌐 Running on: http://localhost:${PORT}
📚 API Docs:   http://localhost:${PORT}/api
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
💡 Transparency First | User Privacy | Ad-Free
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);
});
exports.default = app;
//# sourceMappingURL=index.js.map