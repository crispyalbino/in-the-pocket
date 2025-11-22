#!/usr/bin/env tsx

/**
 * Development → Production Database Sync Script
 * 
 * ⚠️  WARNING: This script will DELETE all content data from the production database
 * and replace it with data from the development database.
 * 
 * Use with EXTREME CAUTION.
 * 
 * This script syncs ONLY content tables (episodes, highlights, sponsors, people, etc.)
 * It NEVER touches user data, sessions, or forum posts - those remain production-only.
 */

import { syncDevToProduction, TABLES_TO_SYNC } from '../server/services/syncService';

async function main() {
  console.log('═══════════════════════════════════════════════════════════');
  console.log('  Development → Production Database Sync');
  console.log('═══════════════════════════════════════════════════════════\n');
  
  try {
    console.log(`📦 Syncing ${TABLES_TO_SYNC.length} content tables...\n`);
    console.log('⚠️  This will REPLACE production data with development data!\n');
    
    // Run the sync
    const summary = await syncDevToProduction();
    
    // Display results
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('  Sync Summary');
    console.log('═══════════════════════════════════════════════════════════\n');
    
    if (summary.error) {
      console.error(`❌ Fatal error: ${summary.error}\n`);
      process.exit(1);
    }
    
    console.log(`✅ Successful: ${summary.successfulTables}/${summary.totalTables} tables`);
    console.log(`📊 Total rows copied: ${summary.totalRowsCopied}`);
    
    if (summary.failedTables > 0) {
      console.log(`\n❌ Failed tables (${summary.failedTables}):`);
      summary.results
        .filter(r => !r.success)
        .forEach(f => console.log(`   - ${f.table}: ${f.error}`));
    }
    
    // Detailed results
    console.log('\n📋 Per-table results:');
    summary.results.forEach(r => {
      const status = r.success ? '✅' : '❌';
      console.log(`   ${status} ${r.table.padEnd(25)} ${r.rowsCopied} rows`);
    });
    
    console.log('\n✨ Sync complete!\n');
    
    // Exit with appropriate code
    process.exit(summary.failedTables > 0 ? 1 : 0);
    
  } catch (error: any) {
    console.error('\n❌ Fatal error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

// Handle command-line execution
if (require.main === module) {
  console.log('\n⚠️  WARNING: You are about to REPLACE all production data with development data!\n');
  
  // Check for --force flag
  const hasForceFlag = process.argv.includes('--force');
  
  if (!hasForceFlag) {
    console.error('❌ This script requires the --force flag to run:');
    console.error('   npm run sync:dev-to-prod -- --force\n');
    process.exit(1);
  }
  
  main();
}

export { syncTable, TABLES_TO_SYNC, EXCLUDED_TABLES };
