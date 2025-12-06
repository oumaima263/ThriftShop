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

import 'dotenv/config';
import cron from 'node-cron';
import { prisma } from '@dealdrop/database';
import type { ScrapingConfig } from '@prisma/client';
import { YouTubeScraper } from './scrapers/youtube';
import { TikTokScraper } from './scrapers/tiktok';
import { WebsiteScraper } from './scrapers/websites';
import { EmailScraper } from './scrapers/email';
import { InstagramScraper } from './scrapers/instagram';
import { CodeValidator } from './validators';
import { CodeProcessor } from './processor';

// Scraper instances
const scrapers = {
  youtube: new YouTubeScraper(),
  tiktok: new TikTokScraper(),
  websites: new WebsiteScraper(),
  email: new EmailScraper(),
  instagram: new InstagramScraper(),
};

const validator = new CodeValidator();
const processor = new CodeProcessor();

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
    // Get active scraping configs
    const configs = await prisma.scrapingConfig.findMany({
      where: { isActive: true },
      orderBy: { priority: 'desc' },
    });

    console.log(`📋 Found ${configs.length} active scraping configs`);

    // Run scrapers in parallel with rate limiting
    const promises = configs.map(async (config: ScrapingConfig) => {
      try {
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
            } else {
              stats.rejected++;
            }
          } catch (error) {
            stats.errors++;
            console.error(`Error processing code: ${error}`);
          }
        }

        // Update config stats
        await prisma.scrapingConfig.update({
          where: { id: config.id },
          data: {
            lastRun: new Date(),
            lastSuccess: new Date(),
            totalRuns: { increment: 1 },
            codesFound: { increment: codes.length },
          },
        });
      } catch (error) {
        stats.errors++;
        await prisma.scrapingConfig.update({
          where: { id: config.id },
          data: {
            lastRun: new Date(),
            lastError: String(error),
          },
        });
      }
    });

    await Promise.allSettled(promises);

  } catch (error) {
    console.error('Scraping cycle error:', error);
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
  await prisma.scrapingRun.create({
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
async function runScraper(config: ScrapingConfig): Promise<any[]> {
  switch (config.type) {
    case 'YOUTUBE_CHANNEL':
    case 'YOUTUBE_VIDEO':
    case 'YOUTUBE_SEARCH':
      return scrapers.youtube.scrape(config);
    
    case 'TIKTOK_PROFILE':
    case 'TIKTOK_HASHTAG':
      return scrapers.tiktok.scrape(config);
    
    case 'COUPON_SITE':
    case 'BRAND_WEBSITE':
    case 'BRAND_BLOG':
    case 'FORUM':
      return scrapers.websites.scrape(config);
    
    case 'EMAIL_INBOX':
      return scrapers.email.scrape(config);
    
    case 'INSTAGRAM_HASHTAG':
    case 'INSTAGRAM_PROFILE':
      return scrapers.instagram.scrape(config);
    
    default:
      console.warn(`Unknown scraper type: ${config.type}`);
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
cron.schedule('* * * * *', () => {
  runScrapingCycle().catch(console.error);
});

// Run validation EVERY 30 SECONDS to catch expired codes fast
cron.schedule('*/30 * * * * *', () => {
  runValidationCycle().catch(console.error);
});

// Run YouTube scraper every 2 minutes
cron.schedule('*/2 * * * *', async () => {
  console.log('📺 Running YouTube scraper...');
  const configs = await prisma.scrapingConfig.findMany({
    where: { 
      type: { in: ['YOUTUBE_CHANNEL', 'YOUTUBE_VIDEO', 'YOUTUBE_SEARCH'] },
      isActive: true,
    },
  });
  // Run in parallel for speed
  await Promise.allSettled(
    configs.map(config => scrapers.youtube.scrape(config))
  );
});

// Run TikTok scraper every 3 minutes
cron.schedule('*/3 * * * *', async () => {
  console.log('🎵 Running TikTok scraper...');
  const configs = await prisma.scrapingConfig.findMany({
    where: { 
      type: { in: ['TIKTOK_PROFILE', 'TIKTOK_HASHTAG'] },
      isActive: true,
    },
  });
  await Promise.allSettled(
    configs.map(config => scrapers.tiktok.scrape(config))
  );
});

// Run Instagram scraper every 5 minutes
cron.schedule('*/5 * * * *', async () => {
  console.log('📸 Running Instagram scraper...');
  const configs = await prisma.scrapingConfig.findMany({
    where: { 
      type: { in: ['INSTAGRAM_PROFILE', 'INSTAGRAM_HASHTAG'] },
      isActive: true,
    },
  });
  await Promise.allSettled(
    configs.map(config => scrapers.instagram.scrape(config))
  );
});

// Run website scrapers every minute (rotating through sources)
let websiteScraperIndex = 0;
cron.schedule('* * * * *', async () => {
  const configs = await prisma.scrapingConfig.findMany({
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
  await Promise.allSettled(
    batch.map(config => scrapers.websites.scrape(config))
  );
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



