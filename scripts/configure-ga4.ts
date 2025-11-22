/**
 * Configure Real GA4 Measurement ID
 *
 * This script configures the production GA4 measurement ID in the database.
 */

import { db } from '@/core/db';
import { config } from '@/config/db/schema';
import { eq } from 'drizzle-orm';

async function configureGA4() {
  console.log('\n╔══════════════════════════════════════╗');
  console.log('║  Configuring Production GA4 ID       ║');
  console.log('╚══════════════════════════════════════╝\n');

  try {
    const productionMeasurementId = 'G-LCCFRXYWLY';

    console.log('Inserting GA4 measurement ID...');
    const [result] = await db()
      .insert(config)
      .values({
        name: 'google_analytics_id',
        value: productionMeasurementId,
      })
      .onConflictDoUpdate({
        target: config.name,
        set: { value: productionMeasurementId },
      })
      .returning();

    console.log(`✓ Configured: ${result.name} = ${result.value}`);

    // Verify
    console.log('\nVerifying configuration...');
    const storedConfigs = await db()
      .select()
      .from(config)
      .where(eq(config.name, 'google_analytics_id'));

    if (storedConfigs.length > 0 && storedConfigs[0].value === productionMeasurementId) {
      console.log('✓ GA4 measurement ID verified in database');
      console.log('\n✅ Configuration complete!');
      console.log('\nNext steps:');
      console.log('1. Restart dev server to pick up the new config');
      console.log('2. Visit http://localhost:3000 and check page source for gtag.js');
      console.log('3. Check GA4 real-time reports: https://analytics.google.com/');
      console.log(`4. Look for measurement ID: ${productionMeasurementId}\n`);
    } else {
      console.error('✗ Verification failed!');
      process.exit(1);
    }

    process.exit(0);
  } catch (error) {
    console.error('\n✗ Configuration failed:', error);
    process.exit(1);
  }
}

configureGA4();
