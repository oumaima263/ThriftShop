/**
 * Verify that ConversionLog table exists in database
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function verify() {
  try {
    // Try to query ConversionLog table
    const count = await prisma.conversionLog.count();
    console.log('✅ ConversionLog table exists!');
    console.log(`   Current records: ${count}`);
    
    // Try to query ErrorLog table
    const errorCount = await prisma.errorLog.count();
    console.log('✅ ErrorLog table exists!');
    console.log(`   Current records: ${errorCount}`);
    
    console.log('\n✅ All tables verified successfully!');
  } catch (error: any) {
    if (error.message?.includes('does not exist') || error.message?.includes('Unknown table')) {
      console.error('❌ Table does not exist! Run: pnpm --filter @dealdrop/database db:push');
      process.exit(1);
    } else {
      console.error('❌ Error:', error.message);
      process.exit(1);
    }
  } finally {
    await prisma.$disconnect();
  }
}

verify();

