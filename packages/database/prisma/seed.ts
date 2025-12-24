/**
 * Database Seed Script
 * 
 * Creates initial data for ThriftShop:
 * - Categories
 * - Sample merchants
 * - Sample promo codes
 * - Affiliate networks
 * - Admin user
 */

import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// Affiliate network publisher IDs (from environment variables)
const AWIN_PUBLISHER_ID = process.env.AWIN_PUBLISHER_ID || '';
const AMAZON_PUBLISHER_ID = process.env.AMAZON_PUBLISHER_ID || '';
const TRADEDOUBLER_PUBLISHER_ID = process.env.TRADEDOUBLER_PUBLISHER_ID || '';

// Admin credentials (from environment variables)
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || '';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';

async function main() {
  console.log('🌱 Seeding database...');

  // Create categories
  console.log('Creating categories...');
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'fashion' },
      update: {},
      create: { name: 'Fashion', slug: 'fashion', icon: '👗', color: '#EC4899' },
    }),
    prisma.category.upsert({
      where: { slug: 'electronics' },
      update: {},
      create: { name: 'Electronics', slug: 'electronics', icon: '📱', color: '#3B82F6' },
    }),
    prisma.category.upsert({
      where: { slug: 'food' },
      update: {},
      create: { name: 'Food & Delivery', slug: 'food', icon: '🍕', color: '#F97316' },
    }),
    prisma.category.upsert({
      where: { slug: 'travel' },
      update: {},
      create: { name: 'Travel', slug: 'travel', icon: '✈️', color: '#0EA5E9' },
    }),
    prisma.category.upsert({
      where: { slug: 'beauty' },
      update: {},
      create: { name: 'Beauty', slug: 'beauty', icon: '💄', color: '#A855F7' },
    }),
    prisma.category.upsert({
      where: { slug: 'sports' },
      update: {},
      create: { name: 'Sports', slug: 'sports', icon: '⚽', color: '#22C55E' },
    }),
  ]);

  console.log(`Created ${categories.length} categories`);

  // Create affiliate networks
  console.log('Creating affiliate networks...');
  const networks = await Promise.all([
    prisma.affiliateNetwork.upsert({
      where: { name: 'AWIN' },
      update: {
        publisherId: AWIN_PUBLISHER_ID,
        isActive: true,
      },
      create: {
        name: 'AWIN',
        slug: 'awin',
        publisherId: AWIN_PUBLISHER_ID,
        registrationUrl: 'https://www.awin.com/gb/publishers',
        linkFormat: 'https://www.awin1.com/cread.php?awinmid={merchant_id}&awinaffid={publisher_id}&ued={encoded_url}',
        isActive: true, // ✅ Configured with publisher ID 2687410
      },
    }),
    prisma.affiliateNetwork.upsert({
      where: { name: 'CJ' },
      update: {},
      create: {
        name: 'CJ',
        slug: 'cj',
        registrationUrl: 'https://signup.cj.com/member/signup/publisher/',
        linkFormat: 'https://www.anrdoezrs.net/links/{publisher_id}/type/dlg/{merchant_id}?u={encoded_url}',
        isActive: false,
      },
    }),
    prisma.affiliateNetwork.upsert({
      where: { name: 'Amazon Associates' },
      update: {
        publisherId: AMAZON_PUBLISHER_ID, // From env var
        isActive: true,
      },
      create: {
        name: 'Amazon Associates',
        slug: 'amazon',
        publisherId: AMAZON_PUBLISHER_ID, // From env var
        registrationUrl: 'https://affiliate-program.amazon.com/',
        linkFormat: '{encoded_url}{separator}tag={publisher_id}',
        isActive: true,
        // ✅ Amazon Associates tags by locale (configured in affiliateService.ts):
        // - Amazon FR: 1475147513505-21
        // - Amazon ES: 1475147513585-21
        // - Amazon IT: 147514751350b-21
        // - Amazon DE: 147514751350d-21
        // - Amazon UK: 147514751350f-21
        // The service automatically selects the correct tag based on the URL domain.
      },
    }),
    prisma.affiliateNetwork.upsert({
      where: { name: 'TradeDoubler' },
      update: {
        publisherId: TRADEDOUBLER_PUBLISHER_ID,
        isActive: true,
      },
      create: {
        name: 'TradeDoubler',
        slug: 'tradedoubler',
        publisherId: TRADEDOUBLER_PUBLISHER_ID, // From env var
        registrationUrl: 'https://www.tradedoubler.com/en/publishers/',
        linkFormat: 'https://clk.tradedoubler.com/click?p={publisher_id}&a={merchant_id}&url={encoded_url}',
        isActive: true, // ✅ Configured with publisher ID 2457457
        // Tokens stored in credentials field (VOUCHERS, UTS, CONVERSIONS, PRODUCTS)
      },
    }),
  ]);

  console.log(`Created ${networks.length} affiliate networks`);

  // Create sample merchants
  console.log('Creating merchants...');
  const fashionCategory = categories.find(c => c.slug === 'fashion')!;
  const electronicsCategory = categories.find(c => c.slug === 'electronics')!;
  const sportsCategory = categories.find(c => c.slug === 'sports')!;

  const merchants = await Promise.all([
    prisma.merchant.upsert({
      where: { domain: 'zalando.com' },
      update: {},
      create: {
        name: 'Zalando',
        slug: 'zalando',
        domain: 'zalando.com',
        alternativeDomains: ['zalando.de', 'zalando.fr', 'zalando.es', 'zalando.it'],
        logo: 'https://logo.clearbit.com/zalando.com',
        categoryId: fashionCategory.id,
        countries: ['DE', 'FR', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'],
        hasAffiliateProgram: true,
        isActive: true,
      },
    }),
    prisma.merchant.upsert({
      where: { domain: 'asos.com' },
      update: {},
      create: {
        name: 'ASOS',
        slug: 'asos',
        domain: 'asos.com',
        logo: 'https://logo.clearbit.com/asos.com',
        categoryId: fashionCategory.id,
        countries: ['GB', 'FR', 'DE', 'ES', 'IT', 'NL'],
        hasAffiliateProgram: true,
        isActive: true,
      },
    }),
    prisma.merchant.upsert({
      where: { domain: 'nike.com' },
      update: {},
      create: {
        name: 'Nike',
        slug: 'nike',
        domain: 'nike.com',
        logo: 'https://logo.clearbit.com/nike.com',
        categoryId: sportsCategory.id,
        countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT'],
        hasAffiliateProgram: true,
        isActive: true,
      },
    }),
    prisma.merchant.upsert({
      where: { domain: 'hm.com' },
      update: {},
      create: {
        name: 'H&M',
        slug: 'hm',
        domain: 'hm.com',
        logo: 'https://logo.clearbit.com/hm.com',
        categoryId: fashionCategory.id,
        countries: ['FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'AT', 'PL'],
        hasAffiliateProgram: false, // Example non-affiliate
        isActive: true,
      },
    }),
    prisma.merchant.upsert({
      where: { domain: 'amazon.de' },
      update: {},
      create: {
        name: 'Amazon DE',
        slug: 'amazon-de',
        domain: 'amazon.de',
        logo: 'https://logo.clearbit.com/amazon.de',
        categoryId: electronicsCategory.id,
        countries: ['DE', 'AT'],
        hasAffiliateProgram: true,
        isActive: true,
      },
    }),
  ]);

  console.log(`Created ${merchants.length} merchants`);

  // Create sample promo codes
  console.log('Creating promo codes...');
  // Use merchants directly from the array (order: zalando, asos, nike, hm, amazon.de)
  const [zalandoMerchant, asosMerchant, nikeMerchant, hmMerchant] = merchants;

  // Verify all merchants exist
  if (!zalandoMerchant || !asosMerchant || !nikeMerchant || !hmMerchant) {
    console.error('❌ Error: Some merchants not found');
    console.error('Merchants created:', merchants.length);
    console.error('Zalando:', zalandoMerchant?.slug || 'NOT FOUND');
    console.error('ASOS:', asosMerchant?.slug || 'NOT FOUND');
    console.error('Nike:', nikeMerchant?.slug || 'NOT FOUND');
    console.error('H&M:', hmMerchant?.slug || 'NOT FOUND');
    throw new Error('Cannot create promo codes: merchants not found');
  }

  const codes = await Promise.all([
    prisma.promoCode.upsert({
      where: { code_merchantId: { code: 'SAVE20', merchantId: zalandoMerchant.id } },
      update: {},
      create: {
        code: 'SAVE20',
        merchantId: zalandoMerchant.id,
        discountType: 'PERCENTAGE',
        discountValue: 20,
        description: '20% off your first order',
        source: 'YOUTUBE',
        sourceInfluencer: '@fashionista',
        isActive: true,
        processingStatus: 'PUBLISHED',
        verificationStatus: 'VERIFIED',
        successRate: 0.96,
        successCount: 1250,
        failCount: 52,
        qualityScore: 85,
        isExclusive: true,
        publishedAt: new Date(),
      },
    }),
    prisma.promoCode.upsert({
      where: { code_merchantId: { code: 'FREESHIP', merchantId: asosMerchant.id } },
      update: {},
      create: {
        code: 'FREESHIP',
        merchantId: asosMerchant.id,
        discountType: 'FREE_SHIPPING',
        discountValue: 0,
        description: 'Free shipping on all orders',
        source: 'PARTNERSHIP',
        isActive: true,
        processingStatus: 'PUBLISHED',
        verificationStatus: 'VERIFIED',
        successRate: 0.99,
        successCount: 890,
        failCount: 9,
        qualityScore: 90,
        publishedAt: new Date(),
      },
    }),
    prisma.promoCode.upsert({
      where: { code_merchantId: { code: 'WINTER25', merchantId: nikeMerchant.id } },
      update: {},
      create: {
        code: 'WINTER25',
        merchantId: nikeMerchant.id,
        discountType: 'PERCENTAGE',
        discountValue: 25,
        description: 'Winter sale extra 25% off',
        source: 'TIKTOK',
        sourceInfluencer: '@sneakerhead',
        isActive: true,
        processingStatus: 'PUBLISHED',
        verificationStatus: 'VERIFIED',
        successRate: 0.93,
        successCount: 2100,
        failCount: 157,
        qualityScore: 82,
        isExclusive: true,
        validUntil: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        publishedAt: new Date(),
      },
    }),
    prisma.promoCode.upsert({
      where: { code_merchantId: { code: 'DEAL15', merchantId: hmMerchant.id } },
      update: {},
      create: {
        code: 'DEAL15',
        merchantId: hmMerchant.id,
        discountType: 'PERCENTAGE',
        discountValue: 15,
        description: '15% off everything',
        source: 'WEBSITE_SCRAPE',
        isActive: true,
        processingStatus: 'PUBLISHED',
        verificationStatus: 'VERIFIED',
        successRate: 0.88,
        successCount: 650,
        failCount: 88,
        qualityScore: 75,
        publishedAt: new Date(),
      },
    }),
    prisma.promoCode.upsert({
      where: { code_merchantId: { code: 'EXTRA10', merchantId: zalandoMerchant.id } },
      update: {},
      create: {
        code: 'EXTRA10',
        merchantId: zalandoMerchant.id,
        discountType: 'PERCENTAGE',
        discountValue: 10,
        description: '10% off sale items',
        source: 'EMAIL_NEWSLETTER',
        isActive: true,
        processingStatus: 'PUBLISHED',
        verificationStatus: 'PENDING',
        successRate: 0.75,
        successCount: 300,
        failCount: 100,
        qualityScore: 65,
        publishedAt: new Date(),
      },
    }),
  ]);

  console.log(`Created ${codes.length} promo codes`);

  // Create admin user
  console.log('Creating admin user...');
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  
  const admin = await prisma.adminUser.upsert({
    where: { email: ADMIN_EMAIL },
    update: { 
      passwordHash,
      name: 'Admin',
      role: 'SUPER_ADMIN',
      isActive: true,
    },
    create: {
      email: ADMIN_EMAIL,
      passwordHash,
      name: 'Admin',
      role: 'SUPER_ADMIN',
      isActive: true,
    },
  });
  console.log(`Admin user created: ${admin.email}`);

  console.log('');
  console.log('✅ Seed completed!');
  console.log('');
  console.log('📊 Summary:');
  console.log(`   Categories: ${categories.length}`);
  console.log(`   Affiliate Networks: ${networks.length}`);
  console.log(`   Merchants: ${merchants.length}`);
  console.log(`   Promo Codes: ${codes.length}`);
  console.log(`   Admin: ${admin.email}`);
  console.log('');
  console.log('🔐 Admin Login:');
  console.log(`   URL: https://thriftshop.me/admin`);
  console.log(`   Email: ${ADMIN_EMAIL}`);
  console.log(`   Password: [as configured]`);
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });


