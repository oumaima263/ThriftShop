/**
 * Test Scraper - Run a single scraping cycle to see errors
 */

import 'dotenv/config';
import { prisma } from '@dealdrop/database';
import { WebsiteScraper } from './scrapers/websites';
import { CodeProcessor } from './processor';

const websiteScraper = new WebsiteScraper();
const processor = new CodeProcessor();

async function testScraper() {
  console.log('🧪 Testing scraper with a few configs...\n');

  // Get a few configs to test
  const configs = await prisma.scrapingConfig.findMany({
    where: { 
      isActive: true,
      type: 'BRAND_WEBSITE',
    },
    take: 5,
    include: {
      merchant: {
        select: {
          name: true,
          domain: true,
        },
      },
    },
  });

  console.log(`Testing ${configs.length} configs...\n`);

  for (const config of configs) {
    console.log(`\n📋 Testing: ${config.name || config.url}`);
    console.log(`   Merchant: ${config.merchant?.name || 'N/A'}`);
    console.log(`   Type: ${config.type}`);
    
    try {
      const codes = await websiteScraper.scrape(config);
      console.log(`   ✅ Found ${codes.length} codes`);
      
      if (codes.length > 0) {
        console.log(`   Codes: ${codes.slice(0, 3).map(c => c.code).join(', ')}`);
        
        // Test processing one code
        if (codes[0]) {
          try {
            const result = await processor.processCode(codes[0]);
            console.log(`   Processing: ${result.approved ? '✅ Approved' : '❌ Rejected'} (${result.reason || ''})`);
          } catch (error: any) {
            console.log(`   ❌ Processing error: ${error?.message || error}`);
          }
        }
      }
    } catch (error: any) {
      console.log(`   ❌ Scraping error: ${error?.message || error}`);
      console.log(`   Stack: ${error?.stack?.split('\n').slice(0, 3).join('\n')}`);
    }
  }

  console.log('\n✅ Test completed');
}

testScraper()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
  });






















