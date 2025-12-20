/**
 * Check for duplicate promo codes in database
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Checking for duplicate promo codes...\n');

  // Get all promo codes
  const codes = await prisma.promoCode.findMany({
    select: {
      id: true,
      code: true,
      merchantId: true,
      merchant: {
        select: {
          name: true,
          domain: true,
        },
      },
      source: true,
      isActive: true,
    },
    orderBy: {
      code: 'asc',
    },
  });

  console.log(`📊 Total promo codes: ${codes.length}\n`);

  // Group by code + merchantId (which should be unique)
  const codeMap = new Map<string, any[]>();
  
  codes.forEach(code => {
    const key = `${code.code.toUpperCase()}_${code.merchantId}`;
    if (!codeMap.has(key)) {
      codeMap.set(key, []);
    }
    codeMap.get(key)!.push(code);
  });

  // Find duplicates
  const duplicates: Array<{ code: string; merchant: string; count: number; ids: string[] }> = [];
  
  codeMap.forEach((entries, key) => {
    if (entries.length > 1) {
      const [code, merchantId] = key.split('_');
      const merchant = entries[0].merchant.name;
      duplicates.push({
        code,
        merchant,
        count: entries.length,
        ids: entries.map(e => e.id),
      });
    }
  });

  if (duplicates.length > 0) {
    console.log(`⚠️  Found ${duplicates.length} duplicate code-merchant combinations:\n`);
    
    duplicates.forEach(dup => {
      console.log(`   Code: "${dup.code}" for ${dup.merchant}`);
      console.log(`   Found ${dup.count} times (IDs: ${dup.ids.join(', ')})`);
      console.log('');
    });

    console.log('💡 Recommendation: Keep the most recent or most reliable source');
  } else {
    console.log('✅ No duplicates found! All codes are unique per merchant.\n');
  }

  // Also check for same code across different merchants (this is OK)
  const codeOnlyMap = new Map<string, any[]>();
  codes.forEach(code => {
    const normalizedCode = code.code.toUpperCase();
    if (!codeOnlyMap.has(normalizedCode)) {
      codeOnlyMap.set(normalizedCode, []);
    }
    codeOnlyMap.get(normalizedCode)!.push(code);
  });

  const sameCodeDifferentMerchants = Array.from(codeOnlyMap.entries())
    .filter(([_, entries]) => entries.length > 1)
    .map(([code, entries]) => ({
      code,
      merchants: entries.map(e => e.merchant.name),
      count: entries.length,
    }));

  if (sameCodeDifferentMerchants.length > 0) {
    console.log(`ℹ️  Same code used by multiple merchants (this is OK): ${sameCodeDifferentMerchants.length} codes\n`);
    sameCodeDifferentMerchants.slice(0, 5).forEach(item => {
      console.log(`   Code "${item.code}" used by: ${item.merchants.join(', ')}`);
    });
    if (sameCodeDifferentMerchants.length > 5) {
      console.log(`   ... and ${sameCodeDifferentMerchants.length - 5} more`);
    }
  }

  console.log('\n' + '='.repeat(50));
  if (duplicates.length === 0) {
    console.log('✅ Database is clean - no duplicate codes per merchant');
  } else {
    console.log(`⚠️  Found ${duplicates.length} duplicates that should be cleaned up`);
  }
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






















