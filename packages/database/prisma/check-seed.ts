/**
 * Check Database Seed Status
 * Verifies that all required data is present for the app to function
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Checking database seed status...\n');

  let allGood = true;

  // Check Categories
  console.log('📁 Categories:');
  const categories = await prisma.category.findMany();
  console.log(`   Found: ${categories.length} categories`);
  if (categories.length === 0) {
    console.log('   ❌ No categories found!');
    allGood = false;
  } else {
    categories.forEach(c => console.log(`   ✅ ${c.name} (${c.slug})`));
  }

  // Check Affiliate Networks
  console.log('\n🔗 Affiliate Networks:');
  const networks = await prisma.affiliateNetwork.findMany();
  console.log(`   Found: ${networks.length} networks`);
  if (networks.length === 0) {
    console.log('   ❌ No affiliate networks found!');
    allGood = false;
  } else {
    networks.forEach(n => console.log(`   ✅ ${n.name} (${n.isActive ? 'Active' : 'Inactive'})`));
  }

  // Check Merchants
  console.log('\n🏪 Merchants:');
  const merchants = await prisma.merchant.findMany();
  console.log(`   Found: ${merchants.length} merchants`);
  if (merchants.length < 10) {
    console.log('   ⚠️  Less than 10 merchants (recommended: 100+)');
    allGood = false;
  } else {
    console.log(`   ✅ ${merchants.length} merchants`);
    const activeMerchants = merchants.filter(m => m.isActive).length;
    console.log(`   ✅ ${activeMerchants} active merchants`);
    const withAffiliate = merchants.filter(m => m.hasAffiliateProgram).length;
    console.log(`   ✅ ${withAffiliate} merchants with affiliate programs`);
  }

  // Check Merchant Networks (affiliate links)
  console.log('\n🔗 Merchant-Network Links:');
  const merchantNetworks = await prisma.merchantNetwork.findMany();
  console.log(`   Found: ${merchantNetworks.length} merchant-network links`);
  if (merchantNetworks.length === 0) {
    console.log('   ⚠️  No merchant-network links (affiliate links not configured)');
  } else {
    console.log(`   ✅ ${merchantNetworks.length} merchant-network links`);
  }

  // Check Scraping Configs
  console.log('\n🕷️  Scraping Configurations:');
  const scrapingConfigs = await prisma.scrapingConfig.findMany();
  console.log(`   Found: ${scrapingConfigs.length} scraping configs`);
  if (scrapingConfigs.length === 0) {
    console.log('   ❌ No scraping configs found!');
    allGood = false;
  } else {
    const activeConfigs = scrapingConfigs.filter(c => c.isActive).length;
    console.log(`   ✅ ${activeConfigs} active scraping configs`);
    
    // Group by type
    const byType = scrapingConfigs.reduce((acc, config) => {
      acc[config.type] = (acc[config.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    console.log('   By type:');
    Object.entries(byType).forEach(([type, count]) => {
      console.log(`      ${type}: ${count}`);
    });
  }

  // Check Admin Users
  console.log('\n👤 Admin Users:');
  const admins = await prisma.adminUser.findMany();
  console.log(`   Found: ${admins.length} admin users`);
  if (admins.length === 0) {
    console.log('   ❌ No admin users found!');
    allGood = false;
  } else {
    admins.forEach(a => console.log(`   ✅ ${a.email} (${a.role})`));
  }

  // Check Promo Codes (optional but useful)
  console.log('\n🎫 Promo Codes:');
  const promoCodes = await prisma.promoCode.findMany();
  console.log(`   Found: ${promoCodes.length} promo codes`);
  if (promoCodes.length === 0) {
    console.log('   ℹ️  No promo codes yet (will be discovered by scraper)');
  } else {
    const activeCodes = promoCodes.filter(c => c.isActive).length;
    const verifiedCodes = promoCodes.filter(c => c.verificationStatus === 'VERIFIED').length;
    console.log(`   ✅ ${activeCodes} active codes`);
    console.log(`   ✅ ${verifiedCodes} verified codes`);
  }

  // Summary
  console.log('\n' + '='.repeat(50));
  if (allGood && merchants.length >= 10 && scrapingConfigs.length > 0) {
    console.log('✅ Database is ready! All required data is present.');
  } else {
    console.log('⚠️  Database needs seeding. Some required data is missing.');
    console.log('\nRun: pnpm db:seed:all');
  }
  console.log('='.repeat(50));
}

main()
  .catch((e) => {
    console.error('Check error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });






















