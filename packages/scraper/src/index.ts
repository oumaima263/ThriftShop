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
import { CodeValidator } from './validators';
import { CodeProcessor } from './processor';

// Scraper instances
const scrapers = {
  youtube: new YouTubeScraper(),
  tiktok: new TikTokScraper(),
  websites: new WebsiteScraper(),
  email: new EmailScraper(),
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
// SCHEDULING
// ============================================

// Run full scraping every 5 minutes
cron.schedule('*/5 * * * *', () => {
  runScrapingCycle().catch(console.error);
});

// Run validation every minute (codes can expire fast!)
cron.schedule('* * * * *', () => {
  runValidationCycle().catch(console.error);
});

// Run YouTube scraper every 15 minutes (API rate limits)
cron.schedule('*/15 * * * *', async () => {
  console.log('📺 Running YouTube scraper...');
  const configs = await prisma.scrapingConfig.findMany({
    where: { 
      type: { in: ['YOUTUBE_CHANNEL', 'YOUTUBE_VIDEO', 'YOUTUBE_SEARCH'] },
      isActive: true,
    },
  });
  for (const config of configs) {
    await scrapers.youtube.scrape(config).catch(console.error);
  }
});

// Run TikTok scraper every 30 minutes
cron.schedule('*/30 * * * *', async () => {
  console.log('🎵 Running TikTok scraper...');
  const configs = await prisma.scrapingConfig.findMany({
    where: { 
      type: { in: ['TIKTOK_PROFILE', 'TIKTOK_HASHTAG'] },
      isActive: true,
    },
  });
  for (const config of configs) {
    await scrapers.tiktok.scrape(config).catch(console.error);
  }
});

// ============================================
// STARTUP
// ============================================

async function main() {
  console.log(`
🕷️  DealDrop Scraper Service
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📅 Started at: ${new Date().toISOString()}
⏰ Scraping:   Every 5 minutes
🔍 Validation: Every minute
📺 YouTube:    Every 15 minutes
🎵 TikTok:     Every 30 minutes
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `);

  // Run initial scraping cycle
  await runScrapingCycle();
  
  console.log('🎯 Scraper service is running...');
}

main().catch(console.error);



