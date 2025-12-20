/**
 * Check Scraper Errors
 * Shows recent errors from scraping configs
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Checking scraper errors...\n');

  // Get configs with recent errors
  const errorConfigs = await prisma.scrapingConfig.findMany({
    where: {
      lastError: { not: null },
      lastRun: {
        gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
      },
    },
    orderBy: {
      lastRun: 'desc',
    },
    take: 50,
    include: {
      merchant: {
        select: {
          name: true,
          domain: true,
        },
      },
    },
  });

  if (errorConfigs.length === 0) {
    console.log('✅ No recent errors found!\n');
  } else {
    console.log(`⚠️  Found ${errorConfigs.length} configs with recent errors:\n`);

    // Group errors by type
    const errorTypes = new Map<string, number>();
    errorConfigs.forEach(config => {
      if (config.lastError) {
        const errorType = config.lastError.substring(0, 50);
        errorTypes.set(errorType, (errorTypes.get(errorType) || 0) + 1);
      }
    });

    console.log('📊 Error Summary:');
    Array.from(errorTypes.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .forEach(([error, count]) => {
        console.log(`   ${count}x: ${error}...`);
      });

    console.log('\n📋 Recent Errors (last 20):');
    errorConfigs.slice(0, 20).forEach((config, index) => {
      console.log(`\n${index + 1}. ${config.name || config.url}`);
      if (config.merchant) {
        console.log(`   Merchant: ${config.merchant.name} (${config.merchant.domain})`);
      }
      console.log(`   Type: ${config.type}`);
      console.log(`   Last Run: ${config.lastRun?.toLocaleString()}`);
      console.log(`   Total Runs: ${config.totalRuns}`);
      console.log(`   Success Rate: ${((config.codesFound / Math.max(config.totalRuns, 1)) * 100).toFixed(1)}%`);
      if (config.lastError) {
        console.log(`   Error: ${config.lastError.substring(0, 200)}`);
      }
    });
  }

  // Get configs that haven't run successfully
  const failedConfigs = await prisma.scrapingConfig.findMany({
    where: {
      isActive: true,
      lastSuccess: null,
      lastRun: { not: null },
    },
    take: 20,
  });

  if (failedConfigs.length > 0) {
    console.log(`\n⚠️  ${failedConfigs.length} active configs have never succeeded`);
  }

  // Get stats
  const totalConfigs = await prisma.scrapingConfig.count({
    where: { isActive: true },
  });

  const successfulConfigs = await prisma.scrapingConfig.count({
    where: {
      isActive: true,
      lastSuccess: { not: null },
    },
  });

  const errorRate = totalConfigs > 0 
    ? ((totalConfigs - successfulConfigs) / totalConfigs * 100).toFixed(1)
    : '0';

  console.log('\n' + '='.repeat(50));
  console.log('📊 Overall Stats:');
  console.log(`   Total Active Configs: ${totalConfigs}`);
  console.log(`   Successful: ${successfulConfigs}`);
  console.log(`   Error Rate: ${errorRate}%`);
  console.log('='.repeat(50));
}

main()
  .catch((e) => {
    console.error('Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });






















