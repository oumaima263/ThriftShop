"use strict";
/**
 * Admin API Routes
 *
 * Protected endpoints for the admin dashboard
 * Access merchant visit logs, errors, affiliate opportunities
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const database_1 = require("@dealdrop/database");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const crypto_1 = require("crypto");
const router = (0, express_1.Router)();
const JWT_SECRET = process.env.ADMIN_JWT_SECRET || 'thriftshop-admin-secret-change-in-production';
async function authMiddleware(req, res, next) {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');
        if (!token) {
            return res.status(401).json({ error: 'No token provided' });
        }
        const decoded = jsonwebtoken_1.default.verify(token, JWT_SECRET);
        const admin = await database_1.prisma.adminUser.findUnique({
            where: { id: decoded.id },
        });
        if (!admin || !admin.isActive) {
            return res.status(401).json({ error: 'Invalid token' });
        }
        req.admin = { id: admin.id, email: admin.email, role: admin.role };
        next();
    }
    catch (error) {
        return res.status(401).json({ error: 'Invalid token' });
    }
}
// ============================================
// AUTH ROUTES
// ============================================
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password required' });
        }
        const admin = await database_1.prisma.adminUser.findUnique({
            where: { email },
        });
        if (!admin || !admin.isActive) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        const validPassword = await bcryptjs_1.default.compare(password, admin.passwordHash);
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        // Update last login
        await database_1.prisma.adminUser.update({
            where: { id: admin.id },
            data: { lastLogin: new Date() },
        });
        const token = jsonwebtoken_1.default.sign({ id: admin.id, email: admin.email, role: admin.role }, JWT_SECRET, { expiresIn: '7d' });
        res.json({
            token,
            user: {
                id: admin.id,
                email: admin.email,
                name: admin.name,
                role: admin.role,
            },
        });
    }
    catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ error: 'Login failed' });
    }
});
router.get('/me', authMiddleware, async (req, res) => {
    res.json({ user: req.admin });
});
// ============================================
// DASHBOARD STATS
// ============================================
router.get('/dashboard/stats', authMiddleware, async (req, res) => {
    try {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        // Get overall stats
        const [totalVisits, todayVisits, weekVisits, totalErrors, newErrors, totalOpportunities, highPriorityOpportunities, topMerchants, recentErrors,] = await Promise.all([
            database_1.prisma.merchantVisit.count(),
            database_1.prisma.merchantVisit.count({ where: { createdAt: { gte: today } } }),
            database_1.prisma.merchantVisit.count({ where: { createdAt: { gte: weekAgo } } }),
            database_1.prisma.errorLog.count(),
            database_1.prisma.errorLog.count({ where: { status: 'NEW' } }),
            database_1.prisma.affiliateOpportunity.count(),
            database_1.prisma.affiliateOpportunity.count({ where: { priorityScore: { gte: 50 } } }),
            database_1.prisma.merchantVisit.groupBy({
                by: ['domain'],
                _count: { id: true },
                orderBy: { _count: { id: 'desc' } },
                take: 10,
            }),
            database_1.prisma.errorLog.findMany({
                where: { status: 'NEW' },
                orderBy: { createdAt: 'desc' },
                take: 10,
            }),
        ]);
        res.json({
            visits: {
                total: totalVisits,
                today: todayVisits,
                week: weekVisits,
            },
            errors: {
                total: totalErrors,
                new: newErrors,
            },
            opportunities: {
                total: totalOpportunities,
                highPriority: highPriorityOpportunities,
            },
            topMerchants: topMerchants.map((m) => ({
                domain: m.domain,
                visits: m._count.id,
            })),
            recentErrors,
        });
    }
    catch (error) {
        console.error('Dashboard stats error:', error);
        res.status(500).json({ error: 'Failed to get stats' });
    }
});
// ============================================
// MERCHANT VISITS
// ============================================
router.get('/visits', authMiddleware, async (req, res) => {
    try {
        const { page = '1', limit = '50', domain, platform, from, to, } = req.query;
        const where = {};
        if (domain)
            where.domain = { contains: domain };
        if (platform)
            where.platform = platform;
        if (from)
            where.createdAt = { ...where.createdAt, gte: new Date(from) };
        if (to)
            where.createdAt = { ...where.createdAt, lte: new Date(to) };
        const [visits, total] = await Promise.all([
            database_1.prisma.merchantVisit.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip: (parseInt(page) - 1) * parseInt(limit),
                take: parseInt(limit),
            }),
            database_1.prisma.merchantVisit.count({ where }),
        ]);
        res.json({
            visits,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit)),
            },
        });
    }
    catch (error) {
        console.error('Visits error:', error);
        res.status(500).json({ error: 'Failed to get visits' });
    }
});
// Aggregate visits by domain
router.get('/visits/by-domain', authMiddleware, async (req, res) => {
    try {
        const { days = '30' } = req.query;
        const since = new Date(Date.now() - parseInt(days) * 24 * 60 * 60 * 1000);
        const visits = await database_1.prisma.merchantVisit.groupBy({
            by: ['domain'],
            where: { createdAt: { gte: since } },
            _count: { id: true },
            _sum: { promoFieldDetected: true },
            orderBy: { _count: { id: 'desc' } },
            take: 100,
        });
        // Enrich with merchant info and opportunity status
        const enriched = await Promise.all(visits.map(async (v) => {
            const [merchant, opportunity] = await Promise.all([
                database_1.prisma.merchant.findFirst({ where: { domain: { contains: v.domain } } }),
                database_1.prisma.affiliateOpportunity.findUnique({ where: { domain: v.domain } }),
            ]);
            return {
                domain: v.domain,
                visits: v._count.id,
                promoFieldDetections: v._sum?.promoFieldDetected || 0,
                merchantId: merchant?.id,
                merchantName: merchant?.name,
                hasAffiliate: merchant?.hasAffiliateProgram ?? false,
                affiliateStatus: merchant?.affiliateStatus,
                opportunityStatus: opportunity?.status,
                priorityScore: opportunity?.priorityScore ?? 0,
            };
        }));
        res.json({ domains: enriched });
    }
    catch (error) {
        console.error('Visits by domain error:', error);
        res.status(500).json({ error: 'Failed to get visits by domain' });
    }
});
// ============================================
// ERROR LOGS
// ============================================
router.get('/errors', authMiddleware, async (req, res) => {
    try {
        const { page = '1', limit = '50', status, type, platform, domain, } = req.query;
        const where = {};
        if (status)
            where.status = status;
        if (type)
            where.type = type;
        if (platform)
            where.platform = platform;
        if (domain)
            where.domain = { contains: domain };
        const [errors, total] = await Promise.all([
            database_1.prisma.errorLog.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                skip: (parseInt(page) - 1) * parseInt(limit),
                take: parseInt(limit),
            }),
            database_1.prisma.errorLog.count({ where }),
        ]);
        res.json({
            errors,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit)),
            },
        });
    }
    catch (error) {
        console.error('Errors error:', error);
        res.status(500).json({ error: 'Failed to get errors' });
    }
});
// Update error status
router.patch('/errors/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { status, resolution } = req.body;
        const error = await database_1.prisma.errorLog.update({
            where: { id },
            data: {
                status,
                resolution,
                resolvedAt: status === 'FIXED' ? new Date() : null,
                resolvedBy: req.admin?.email,
            },
        });
        res.json({ error });
    }
    catch (error) {
        console.error('Update error error:', error);
        res.status(500).json({ error: 'Failed to update error' });
    }
});
// Error stats
router.get('/errors/stats', authMiddleware, async (req, res) => {
    try {
        const [byType, byPlatform, byStatus, byDomain] = await Promise.all([
            database_1.prisma.errorLog.groupBy({
                by: ['type'],
                _count: { id: true },
                orderBy: { _count: { id: 'desc' } },
            }),
            database_1.prisma.errorLog.groupBy({
                by: ['platform'],
                _count: { id: true },
                orderBy: { _count: { id: 'desc' } },
            }),
            database_1.prisma.errorLog.groupBy({
                by: ['status'],
                _count: { id: true },
            }),
            database_1.prisma.errorLog.groupBy({
                by: ['domain'],
                where: { domain: { not: null } },
                _count: { id: true },
                orderBy: { _count: { id: 'desc' } },
                take: 20,
            }),
        ]);
        res.json({
            byType: byType.map((t) => ({ type: t.type, count: t._count.id })),
            byPlatform: byPlatform.map((p) => ({ platform: p.platform, count: p._count.id })),
            byStatus: byStatus.map((s) => ({ status: s.status, count: s._count.id })),
            byDomain: byDomain.map((d) => ({ domain: d.domain, count: d._count.id })),
        });
    }
    catch (error) {
        console.error('Error stats error:', error);
        res.status(500).json({ error: 'Failed to get error stats' });
    }
});
// ============================================
// CONVERSION LOGS (paiements sans cookie affilié)
// ============================================
router.get('/conversions', authMiddleware, async (req, res) => {
    try {
        const { page = '1', limit = '50', domain, platform, status, hadCookie, from, to, } = req.query;
        const where = {};
        if (domain)
            where.domain = { contains: domain };
        if (platform)
            where.platform = platform;
        if (status)
            where.status = status;
        if (hadCookie !== undefined)
            where.hadAffiliateCookie = hadCookie === 'true';
        if (from)
            where.createdAt = { ...where.createdAt, gte: new Date(from) };
        if (to)
            where.createdAt = { ...where.createdAt, lte: new Date(to) };
        const [conversions, total] = await Promise.all([
            database_1.prisma.conversionLog.findMany({
                where,
                include: {
                    merchant: {
                        select: { name: true, domain: true, logo: true },
                    },
                    code: {
                        select: { code: true, discountType: true, discountValue: true },
                    },
                    user: {
                        select: { email: true, name: true },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip: (parseInt(page) - 1) * parseInt(limit),
                take: parseInt(limit),
            }),
            database_1.prisma.conversionLog.count({ where }),
        ]);
        res.json({
            conversions: conversions.map((c) => ({
                id: c.id,
                domain: c.domain,
                merchant: c.merchant ? {
                    name: c.merchant.name,
                    domain: c.merchant.domain,
                    logo: c.merchant.logo,
                } : null,
                platform: c.platform,
                code: c.code ? {
                    code: c.code.code,
                    discount: `${c.code.discountValue}${c.code.discountType === 'PERCENTAGE' ? '%' : '€'}`,
                } : null,
                orderValue: c.orderValue,
                savings: c.savings,
                hadAffiliateCookie: c.hadAffiliateCookie,
                detectionMethod: c.detectionMethod,
                status: c.status,
                country: c.country,
                deviceType: c.deviceType,
                createdAt: c.createdAt,
                reviewedAt: c.reviewedAt,
                notes: c.notes,
            })),
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit)),
            },
        });
    }
    catch (error) {
        console.error('Conversions error:', error);
        res.status(500).json({ error: 'Failed to get conversions' });
    }
});
// Conversion stats
router.get('/conversions/stats', authMiddleware, async (req, res) => {
    try {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        const monthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
        const [total, withoutCookie, withCookie, todayCount, weekCount, monthCount, byPlatform, byDomain, totalLostRevenue,] = await Promise.all([
            database_1.prisma.conversionLog.count(),
            database_1.prisma.conversionLog.count({ where: { hadAffiliateCookie: false } }),
            database_1.prisma.conversionLog.count({ where: { hadAffiliateCookie: true } }),
            database_1.prisma.conversionLog.count({ where: { createdAt: { gte: today } } }),
            database_1.prisma.conversionLog.count({ where: { createdAt: { gte: weekAgo } } }),
            database_1.prisma.conversionLog.count({ where: { createdAt: { gte: monthAgo } } }),
            database_1.prisma.conversionLog.groupBy({
                by: ['platform'],
                _count: { id: true },
                where: { hadAffiliateCookie: false },
                orderBy: { _count: { id: 'desc' } },
            }),
            database_1.prisma.conversionLog.groupBy({
                by: ['domain'],
                _count: { id: true },
                _sum: { orderValue: true },
                where: { hadAffiliateCookie: false },
                orderBy: { _count: { id: 'desc' } },
                take: 20,
            }),
            database_1.prisma.conversionLog.aggregate({
                where: { hadAffiliateCookie: false },
                _sum: { orderValue: true },
            }),
        ]);
        res.json({
            total,
            withoutCookie,
            withCookie,
            cookieRate: total > 0 ? (withCookie / total) * 100 : 0,
            today: todayCount,
            week: weekCount,
            month: monthCount,
            byPlatform: byPlatform.map((p) => ({
                platform: p.platform,
                count: p._count.id,
            })),
            topDomains: byDomain.map((d) => ({
                domain: d.domain,
                count: d._count.id,
                totalValue: d._sum.orderValue || 0,
            })),
            estimatedLostRevenue: totalLostRevenue._sum.orderValue || 0,
        });
    }
    catch (error) {
        console.error('Conversion stats error:', error);
        res.status(500).json({ error: 'Failed to get conversion stats' });
    }
});
// Update conversion status
router.patch('/conversions/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const { status, notes } = req.body;
        const conversion = await database_1.prisma.conversionLog.update({
            where: { id },
            data: {
                status,
                notes,
                reviewedAt: status !== 'NEW' ? new Date() : null,
                reviewedBy: req.admin?.email,
            },
        });
        res.json({ conversion });
    }
    catch (error) {
        console.error('Update conversion error:', error);
        res.status(500).json({ error: 'Failed to update conversion' });
    }
});
// ============================================
// AFFILIATE OPPORTUNITIES
// ============================================
router.get('/opportunities', authMiddleware, async (req, res) => {
    try {
        const { page = '1', limit = '50', status, minPriority = '0', sortBy = 'priorityScore', sortOrder = 'desc', } = req.query;
        const where = {};
        if (status)
            where.status = status;
        if (minPriority)
            where.priorityScore = { gte: parseInt(minPriority) };
        const [opportunities, total] = await Promise.all([
            database_1.prisma.affiliateOpportunity.findMany({
                where,
                orderBy: { [sortBy]: sortOrder },
                skip: (parseInt(page) - 1) * parseInt(limit),
                take: parseInt(limit),
            }),
            database_1.prisma.affiliateOpportunity.count({ where }),
        ]);
        res.json({
            opportunities,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / parseInt(limit)),
            },
        });
    }
    catch (error) {
        console.error('Opportunities error:', error);
        res.status(500).json({ error: 'Failed to get opportunities' });
    }
});
// Update opportunity
router.patch('/opportunities/:id', authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        const opportunity = await database_1.prisma.affiliateOpportunity.update({
            where: { id },
            data: {
                ...updates,
                actionTakenAt: updates.status ? new Date() : undefined,
            },
        });
        res.json({ opportunity });
    }
    catch (error) {
        console.error('Update opportunity error:', error);
        res.status(500).json({ error: 'Failed to update opportunity' });
    }
});
// Get recommendations (top opportunities to pursue)
router.get('/opportunities/recommendations', authMiddleware, async (req, res) => {
    try {
        const recommendations = await database_1.prisma.affiliateOpportunity.findMany({
            where: {
                status: 'NOT_REVIEWED',
                priorityScore: { gte: 30 },
            },
            orderBy: { priorityScore: 'desc' },
            take: 20,
        });
        res.json({ recommendations });
    }
    catch (error) {
        console.error('Recommendations error:', error);
        res.status(500).json({ error: 'Failed to get recommendations' });
    }
});
// ============================================
// SETUP (create first admin)
// ============================================
router.post('/setup', async (req, res) => {
    try {
        // Check if any admin exists
        const existingAdmin = await database_1.prisma.adminUser.findFirst();
        if (existingAdmin) {
            return res.status(403).json({ error: 'Admin already exists. Use login.' });
        }
        const { email, password, name } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password required' });
        }
        const passwordHash = await bcryptjs_1.default.hash(password, 12);
        const admin = await database_1.prisma.adminUser.create({
            data: {
                email,
                passwordHash,
                name,
                role: 'SUPER_ADMIN',
            },
        });
        const token = jsonwebtoken_1.default.sign({ id: admin.id, email: admin.email, role: admin.role }, JWT_SECRET, { expiresIn: '7d' });
        res.json({
            message: 'Admin created successfully',
            token,
            user: {
                id: admin.id,
                email: admin.email,
                name: admin.name,
                role: admin.role,
            },
        });
    }
    catch (error) {
        console.error('Setup error:', error);
        res.status(500).json({ error: 'Setup failed' });
    }
});
// ============================================
// DATA SALES MANAGEMENT
// ============================================
/**
 * GET /api/admin/data-sales/clients
 * List all data sale clients
 */
router.get('/data-sales/clients', authMiddleware, async (req, res) => {
    try {
        const clients = await database_1.prisma.dataSaleClient.findMany({
            orderBy: { createdAt: 'desc' },
            include: {
                _count: {
                    select: {
                        dataSales: true,
                        invoices: true,
                    },
                },
            },
        });
        res.json({
            success: true,
            data: clients.map((client) => ({
                ...client,
                apiSecret: undefined, // Don't expose secret
                recordsAccessedThisMonth: client.recordsAccessed,
                totalAccesses: client._count.dataSales,
                totalInvoices: client._count.invoices,
            })),
        });
    }
    catch (error) {
        console.error('Error fetching clients:', error);
        res.status(500).json({ error: error.message });
    }
});
/**
 * POST /api/admin/data-sales/clients
 * Create a new data sale client
 */
router.post('/data-sales/clients', authMiddleware, async (req, res) => {
    try {
        const { name, company, email, website, contractType, contractStart, contractEnd, monthlyQuota, totalQuota, pricePerRecord, monthlyFee, contractValue, allowedMerchants, allowedCountries, allowedCategories, dateRangeStart, dateRangeEnd, } = req.body;
        // Generate API key and secret
        const apiKey = `ds_${(0, crypto_1.createHash)('sha256').update(`${email}-${Date.now()}`).digest('hex').substring(0, 32)}`;
        const apiSecret = (0, crypto_1.createHash)('sha256').update(`${apiKey}-${Math.random()}`).digest('hex').substring(0, 32);
        const client = await database_1.prisma.dataSaleClient.create({
            data: {
                name,
                company,
                email,
                website,
                contractType,
                contractStart: new Date(contractStart),
                contractEnd: contractEnd ? new Date(contractEnd) : null,
                monthlyQuota,
                totalQuota,
                pricePerRecord,
                monthlyFee,
                contractValue,
                apiKey,
                apiSecret, // Should be hashed with bcrypt in production
                allowedMerchants: allowedMerchants || [],
                allowedCountries: allowedCountries || [],
                allowedCategories: allowedCategories || [],
                dateRangeStart: dateRangeStart ? new Date(dateRangeStart) : null,
                dateRangeEnd: dateRangeEnd ? new Date(dateRangeEnd) : null,
            },
        });
        res.json({
            success: true,
            data: {
                ...client,
                apiSecret, // Return secret only on creation
            },
        });
    }
    catch (error) {
        console.error('Error creating client:', error);
        res.status(500).json({ error: error.message });
    }
});
/**
 * GET /api/admin/data-sales/clients/:id
 * Get client details
 */
router.get('/data-sales/clients/:id', authMiddleware, async (req, res) => {
    try {
        const client = await database_1.prisma.dataSaleClient.findUnique({
            where: { id: req.params.id },
            include: {
                dataSales: {
                    take: 100,
                    orderBy: { accessDate: 'desc' },
                },
                invoices: {
                    take: 10,
                    orderBy: { createdAt: 'desc' },
                },
            },
        });
        if (!client) {
            return res.status(404).json({ error: 'Client not found' });
        }
        res.json({
            success: true,
            data: {
                ...client,
                apiSecret: undefined, // Don't expose secret
            },
        });
    }
    catch (error) {
        console.error('Error fetching client:', error);
        res.status(500).json({ error: error.message });
    }
});
/**
 * PUT /api/admin/data-sales/clients/:id
 * Update client
 */
router.put('/data-sales/clients/:id', authMiddleware, async (req, res) => {
    try {
        const updateData = {};
        if (req.body.name)
            updateData.name = req.body.name;
        if (req.body.company)
            updateData.company = req.body.company;
        if (req.body.email)
            updateData.email = req.body.email;
        if (req.body.website !== undefined)
            updateData.website = req.body.website;
        if (req.body.isActive !== undefined)
            updateData.isActive = req.body.isActive;
        if (req.body.monthlyQuota !== undefined)
            updateData.monthlyQuota = req.body.monthlyQuota;
        if (req.body.allowedMerchants)
            updateData.allowedMerchants = req.body.allowedMerchants;
        if (req.body.allowedCountries)
            updateData.allowedCountries = req.body.allowedCountries;
        if (req.body.allowedCategories)
            updateData.allowedCategories = req.body.allowedCategories;
        const client = await database_1.prisma.dataSaleClient.update({
            where: { id: req.params.id },
            data: updateData,
        });
        res.json({
            success: true,
            data: {
                ...client,
                apiSecret: undefined,
            },
        });
    }
    catch (error) {
        console.error('Error updating client:', error);
        res.status(500).json({ error: error.message });
    }
});
/**
 * GET /api/admin/data-sales/stats
 * Get overall data sales statistics
 */
router.get('/data-sales/stats', authMiddleware, async (req, res) => {
    try {
        const [totalRecords, totalClients, activeClients, totalRevenue, thisMonthAccesses,] = await Promise.all([
            database_1.prisma.anonymizedPurchaseBehavior.count(),
            database_1.prisma.dataSaleClient.count(),
            database_1.prisma.dataSaleClient.count({ where: { isActive: true } }),
            database_1.prisma.dataSaleInvoice.aggregate({
                _sum: { total: true },
                where: { status: 'PAID' },
            }),
            database_1.prisma.dataSaleAccess.count({
                where: {
                    accessDate: {
                        gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
                    },
                },
            }),
        ]);
        res.json({
            success: true,
            data: {
                totalRecords,
                totalClients,
                activeClients,
                totalRevenue: totalRevenue._sum.total || 0,
                thisMonthAccesses,
            },
        });
    }
    catch (error) {
        console.error('Error fetching stats:', error);
        res.status(500).json({ error: error.message });
    }
});
exports.default = router;
//# sourceMappingURL=admin.js.map