"use strict";
/**
 * DealDrop Scraper Service
 *
 * Discovers coupon codes from multiple sources:
 * - Coupon websites (RetailMeNot, Groupon, etc.)
 * - Social media (YouTube, TikTok, Instagram)
 * - Brand websites and blogs
 * - Email newsletters
 * - Podcasts
 * - Direct merchant partnerships
 * - User submissions
 * - Affiliate network dashboards
 *
 * Processing pipeline:
 * 1. DISCOVER - Find potential codes from various sources
 * 2. EVALUATE - Check code quality and validity
 * 3. TEST - Verify codes actually work
 * 4. PUBLISH - Make valid codes available to users
 *
 * Speed is critical - we aim to publish codes within MINUTES of discovery
 */
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const node_cron_1 = __importDefault(require("node-cron"));
const database_1 = require("@dealdrop/database");
const youtube_1 = require("./scrapers/youtube");
const tiktok_1 = require("./scrapers/tiktok");
const websites_1 = require("./scrapers/websites");
const email_1 = require("./scrapers/email");
const instagram_1 = require("./scrapers/instagram");
const validators_1 = require("./validators");
const processor_1 = require("./processor");
// Scraper instances
const scrapers = {
    youtube: new youtube_1.YouTubeScraper(),
    tiktok: new tiktok_1.TikTokScraper(),
    websites: new websites_1.WebsiteScraper(),
    email: new email_1.EmailScraper(),
    instagram: new instagram_1.InstagramScraper(),
};
const validator = new validators_1.CodeValidator();
const processor = new processor_1.CodeProcessor();
/**
 * Main scraping orchestrator
 */
async function runScrapingCycle() {
    console.log('\n🔄 Starting scraping cycle...');
    const startTime = Date.now();
    const stats = {
        discovered: 0,
        evaluated: 0,
        approved: 0,
        rejected: 0,
        published: 0,
        errors: 0,
    };
    try {
        // Get active scraping configs - limit to high priority first
        const configs = await database_1.prisma.scrapingConfig.findMany({
            where: { isActive: true },
            orderBy: { priority: 'desc' },
            take: 50, // Limit to 50 configs per cycle to avoid overwhelming
        });
        console.log(`📋 Processing ${configs.length} high-priority scraping configs (out of all active)`);
        // Process in batches to avoid overwhelming the system
        const batchSize = 10;
        for (let i = 0; i < configs.length; i += batchSize) {
            const batch = configs.slice(i, i + batchSize);
            const promises = batch.map(async (config) => {
                try {
                    // Add delay between requests
                    await new Promise(resolve => setTimeout(resolve, Math.random() * 1000 + 500));
                    const codes = await runScraper(config);
                    stats.discovered += codes.length;
                    // Process each discovered code
                    for (const code of codes) {
                        try {
                            const processed = await processor.processCode(code);
                            stats.evaluated++;
                            if (processed.approved) {
                                stats.approved++;
                                if (processed.published) {
                                    stats.published++;
                                }
                            }
                            else {
                                stats.rejected++;
                            }
                        }
                        catch (error) {
                            stats.errors++;
                            const errorMsg = error?.message || String(error);
                            console.error(`❌ Error processing code: ${errorMsg}`);
                            if (error?.stack) {
                                console.error(`   Stack: ${error.stack.split('\n').slice(0, 2).join(' ')}`);
                            }
                            // Log error to database (via API call if available)
                            // Note: Direct import not possible due to package structure
                            // Errors are logged via console and stored in scrapingConfig.lastError
                        }
                    }
                    // Update config stats
                    await database_1.prisma.scrapingConfig.update({
                        where: { id: config.id },
                        data: {
                            lastRun: new Date(),
                            lastSuccess: new Date(),
                            totalRuns: { increment: 1 },
                            codesFound: { increment: codes.length },
                            successRate: {
                                set: config.totalRuns > 0
                                    ? (config.codesFound / config.totalRuns)
                                    : 0
                            },
                        },
                    });
                }
                catch (error) {
                    stats.errors++;
                    const errorMessage = error?.message || String(error);
                    const errorStack = error?.stack ? error.stack.split('\n').slice(0, 2).join(' ') : '';
                    const fullError = `${errorMessage} ${errorStack}`.substring(0, 500);
                    console.error(`❌ Error scraping ${config.name || config.url}:`);
                    console.error(`   ${errorMessage.substring(0, 200)}`);
                    if (errorStack) {
                        console.error(`   Stack: ${errorStack}`);
                    }
                    // Error is logged to scrapingConfig.lastError and can be synced to ErrorLog via admin API
                    try {
                        await database_1.prisma.scrapingConfig.update({
                            where: { id: config.id },
                            data: {
                                lastRun: new Date(),
                                lastError: fullError,
                                totalRuns: { increment: 1 },
                            },
                        });
                    }
                    catch (updateError) {
                        console.error(`❌ Failed to update config ${config.id}:`, updateError);
                    }
                }
            });
            await Promise.allSettled(promises);
            // Small delay between batches
            if (i + batchSize < configs.length) {
                await new Promise(resolve => setTimeout(resolve, 2000));
            }
        }
    }
    catch (error) {
        console.error('❌ Scraping cycle error:', error?.message || error);
        if (error?.stack) {
            console.error('Stack:', error.stack.split('\n').slice(0, 5).join('\n'));
        }
        stats.errors++;
    }
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`
✅ Scraping cycle complete in ${duration}s
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 Discovered: ${stats.discovered}
📋 Evaluated:  ${stats.evaluated}
✅ Approved:   ${stats.approved}
❌ Rejected:   ${stats.rejected}
🚀 Published:  ${stats.published}
⚠️  Errors:    ${stats.errors}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);
    // Log to database
    await database_1.prisma.scrapingRun.create({
        data: {
            type: 'COUPON_SITE',
            completedAt: new Date(),
            status: 'COMPLETED',
            codesDiscovered: stats.discovered,
            codesNew: stats.published,
            codesRejected: stats.rejected,
            errorCount: stats.errors,
        },
    });
    return stats;
}
/**
 * Run a specific scraper based on config type
 */
async function runScraper(config) {
    try {
        switch (config.type) {
            case 'YOUTUBE_CHANNEL':
            case 'YOUTUBE_VIDEO':
            case 'YOUTUBE_SEARCH':
                return await scrapers.youtube.scrape(config).catch(err => {
                    console.error(`YouTube scraper error for ${config.name}:`, err?.message || err);
                    return [];
                });
            case 'TIKTOK_PROFILE':
            case 'TIKTOK_HASHTAG':
                return await scrapers.tiktok.scrape(config).catch(err => {
                    console.error(`TikTok scraper error for ${config.name}:`, err?.message || err);
                    return [];
                });
            case 'COUPON_SITE':
            case 'BRAND_WEBSITE':
            case 'BRAND_BLOG':
            case 'FORUM':
                return await scrapers.websites.scrape(config).catch(err => {
                    console.error(`Website scraper error for ${config.name}:`, err?.message || err);
                    return [];
                });
            case 'EMAIL_INBOX':
                return await scrapers.email.scrape(config).catch(err => {
                    console.error(`Email scraper error for ${config.name}:`, err?.message || err);
                    return [];
                });
            case 'INSTAGRAM_HASHTAG':
            case 'INSTAGRAM_PROFILE':
                return await scrapers.instagram.scrape(config).catch(err => {
                    console.error(`Instagram scraper error for ${config.name}:`, err?.message || err);
                    return [];
                });
            default:
                console.warn(`Unknown scraper type: ${config.type}`);
                return [];
        }
    }
    catch (error) {
        console.error(`Unexpected error in runScraper for ${config.name}:`, error?.message || error);
        return [];
    }
}
/**
 * Validation cycle - runs every minute
 * Ensures codes are valid and removes expired ones quickly
 */
async function runValidationCycle() {
    console.log('🔍 Running validation cycle...');
    const results = await validator.validateAllActive();
    console.log(`Validated ${results.validated}, Expired ${results.expired}, Failed ${results.failed}`);
}
// ============================================
// SCHEDULING - AGGRESSIVE MODE (every minute!)
// ============================================
// Run full scraping cycle EVERY MINUTE for fresh codes
node_cron_1.default.schedule('* * * * *', () => {
    runScrapingCycle().catch(console.error);
});
// Run validation EVERY 30 SECONDS to catch expired codes fast
node_cron_1.default.schedule('*/30 * * * * *', () => {
    runValidationCycle().catch(console.error);
});
// Run YouTube scraper every 2 minutes
node_cron_1.default.schedule('*/2 * * * *', async () => {
    console.log('📺 Running YouTube scraper...');
    const configs = await database_1.prisma.scrapingConfig.findMany({
        where: {
            type: { in: ['YOUTUBE_CHANNEL', 'YOUTUBE_VIDEO', 'YOUTUBE_SEARCH'] },
            isActive: true,
        },
    });
    // Run in parallel for speed
    await Promise.allSettled(configs.map(config => scrapers.youtube.scrape(config)));
});
// Run TikTok scraper every 3 minutes
node_cron_1.default.schedule('*/3 * * * *', async () => {
    console.log('🎵 Running TikTok scraper...');
    const configs = await database_1.prisma.scrapingConfig.findMany({
        where: {
            type: { in: ['TIKTOK_PROFILE', 'TIKTOK_HASHTAG'] },
            isActive: true,
        },
    });
    await Promise.allSettled(configs.map(config => scrapers.tiktok.scrape(config)));
});
// Run Instagram scraper every 5 minutes
node_cron_1.default.schedule('*/5 * * * *', async () => {
    console.log('📸 Running Instagram scraper...');
    const configs = await database_1.prisma.scrapingConfig.findMany({
        where: {
            type: { in: ['INSTAGRAM_PROFILE', 'INSTAGRAM_HASHTAG'] },
            isActive: true,
        },
    });
    await Promise.allSettled(configs.map(config => scrapers.instagram.scrape(config)));
});
// Run website scrapers every minute (rotating through sources)
let websiteScraperIndex = 0;
node_cron_1.default.schedule('* * * * *', async () => {
    const configs = await database_1.prisma.scrapingConfig.findMany({
        where: {
            type: 'COUPON_SITE',
            isActive: true,
        },
        orderBy: { priority: 'desc' },
    });
    // Scrape 10 sites per minute (rotating)
    const batchSize = 10;
    const batch = configs.slice(websiteScraperIndex, websiteScraperIndex + batchSize);
    websiteScraperIndex = (websiteScraperIndex + batchSize) % configs.length;
    console.log(`🌐 Scraping ${batch.length} websites (batch ${Math.floor(websiteScraperIndex / batchSize)})`);
    await Promise.allSettled(batch.map(config => scrapers.websites.scrape(config)));
});
// ============================================
// STARTUP
// ============================================
async function main() {
    console.log(`
🕷️  ThriftShop Scraper Service - AGGRESSIVE MODE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📅 Started at: ${new Date().toISOString()}
⏰ Full Scraping:   EVERY MINUTE ⚡
🔍 Validation:      Every 30 seconds
🌐 Websites:        Every minute (10 sites/batch)
📺 YouTube:         Every 2 minutes
🎵 TikTok:          Every 3 minutes
📸 Instagram:       Every 5 minutes
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 Target: ZERO expired codes! Fresh codes only!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);
    // Run initial scraping cycle
    await runScrapingCycle();
    console.log('🎯 Scraper service is running...');
}
main().catch(console.error);
//# sourceMappingURL=index.js.map