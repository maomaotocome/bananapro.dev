/**
 * Test GA4 Configuration Script
 *
 * This script tests the GA4 configuration flow by:
 * 1. Inserting a test google_analytics_id into config table
 * 2. Verifying the configuration is stored correctly
 * 3. Checking that analytics service picks it up
 */

import { db } from '@/core/db';
import { config } from '@/config/db/schema';
import { eq } from 'drizzle-orm';
import { getAnalyticsService } from '@/shared/services/analytics';

async function testGA4Config() {
  console.log('\n╔══════════════════════════════════════╗');
  console.log('║  Testing GA4 Configuration Flow      ║');
  console.log('╚══════════════════════════════════════╝\n');

  try {
    // Step 1: Insert test GA4 measurement ID
    console.log('Step 1: Inserting test GA4 measurement ID...');
    const testMeasurementId = 'G-TEST123456';

    const [result] = await db()
      .insert(config)
      .values({
        name: 'google_analytics_id',
        value: testMeasurementId,
      })
      .onConflictDoUpdate({
        target: config.name,
        set: { value: testMeasurementId },
      })
      .returning();

    console.log(`✓ Inserted: ${result.name} = ${result.value}`);

    // Step 2: Verify configuration is stored
    console.log('\nStep 2: Verifying database storage...');
    const storedConfigs = await db()
      .select()
      .from(config)
      .where(eq(config.name, 'google_analytics_id'));

    if (storedConfigs.length > 0) {
      console.log(`✓ Found in database: ${storedConfigs[0].value}`);
    } else {
      console.error('✗ Not found in database!');
      process.exit(1);
    }

    // Step 3: Check analytics service picks it up
    console.log('\nStep 3: Testing analytics service integration...');
    const analyticsService = await getAnalyticsService();

    // @ts-ignore - accessing private field for testing
    const providers = analyticsService.providers || [];
    const gaProvider = providers.find((p: any) => p.name === 'google-analytics');

    if (gaProvider) {
      // @ts-ignore
      console.log(`✓ Google Analytics provider loaded with ID: ${gaProvider.configs.gaId}`);

      // @ts-ignore
      if (gaProvider.configs.gaId === testMeasurementId) {
        console.log('✓ Measurement ID matches!');
      } else {
        // @ts-ignore
        console.error(`✗ Measurement ID mismatch! Expected: ${testMeasurementId}, Got: ${gaProvider.configs.gaId}`);
        process.exit(1);
      }
    } else {
      console.warn('⚠️  Google Analytics provider not found (normal in development mode without NEXT_PUBLIC_DEBUG=true)');
    }

    console.log('\n✓ GA4 configuration test complete!');
    console.log('\nNext steps:');
    console.log('1. Replace test ID with real GA4 measurement ID (G-XXXXXXXXXX)');
    console.log('2. Set NEXT_PUBLIC_DEBUG=true or build for production');
    console.log('3. Visit homepage and check for gtag.js in page source\n');

    process.exit(0);
  } catch (error) {
    console.error('\n✗ Test failed:', error);
    process.exit(1);
  }
}

testGA4Config();
