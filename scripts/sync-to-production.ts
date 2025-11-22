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

import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from 'ws';
import * as schema from '../shared/schema';
import { getDevAndProdUrls } from '../server/config/database';

neonConfig.webSocketConstructor = ws;

// Tables to sync (in dependency order - respect foreign keys)
// These are CONTENT tables only - no user data, sessions, or forum data
const TABLES_TO_SYNC = [
  'people',              // No dependencies
  'sponsors',            // No dependencies
  'show_events',         // No dependencies
  'episodes',            // No dependencies
  'highlights',          // No dependencies
  'episode_hosts',       // Depends on: people, episodes
  'episode_guests',      // Depends on: people, episodes
  'event_guests',        // Depends on: people, show_events
  'event_hosts',         // Depends on: people, show_events
  'settings',            // No dependencies
  'analytics_metrics',   // No dependencies
  'sponsorship_proposals', // Depends on: users (but we keep the creator reference)
  'contact_submissions', // No dependencies
] as const;

// Tables that are NEVER synced (production-only data)
const EXCLUDED_TABLES = [
  'users',              // User accounts - production only
  'session',            // User sessions - production only
  'oauth_states',       // OAuth state tokens - production only
  'forum_categories',   // Forum setup - could be synced but keeping separate
  'forum_threads',      // User-generated content - production only
  'forum_posts',        // User-generated content - production only
  'reactions',          // User interactions - production only
] as const;

interface SyncResult {
  table: string;
  rowsCopied: number;
  success: boolean;
  error?: string;
}

async function syncTable(
  devDb: ReturnType<typeof drizzle>,
  prodDb: ReturnType<typeof drizzle>,
  tableName: string
): Promise<SyncResult> {
  try {
    console.log(`\n📋 Syncing table: ${tableName}`);
    
    // Fetch all data from development
    console.log(`   ↓ Fetching from development...`);
    const devData = await devDb.execute(`SELECT * FROM "${tableName}"`);
    const rowCount = devData.rows.length;
    
    console.log(`   ✓ Found ${rowCount} rows in development`);
    
    if (rowCount === 0) {
      console.log(`   ⊘ Table is empty, skipping`);
      return { table: tableName, rowsCopied: 0, success: true };
    }
    
    // Truncate production table (CASCADE to handle foreign keys)
    console.log(`   🗑️  Truncating production table...`);
    await prodDb.execute(`TRUNCATE TABLE "${tableName}" CASCADE`);
    
    // Get column names from the first row
    const columns = Object.keys(devData.rows[0]);
    const columnsList = columns.join(', ');
    const placeholders = columns.map((_, i) => `$${i + 1}`).join(', ');
    
    // Insert data into production in batches
    console.log(`   ↑ Copying to production...`);
    let copied = 0;
    const BATCH_SIZE = 100;
    
    for (let i = 0; i < devData.rows.length; i += BATCH_SIZE) {
      const batch = devData.rows.slice(i, i + BATCH_SIZE);
      
      for (const row of batch) {
        const values = columns.map(col => row[col]);
        await prodDb.execute({
          sql: `INSERT INTO "${tableName}" (${columnsList}) VALUES (${placeholders})`,
          args: values,
        });
        copied++;
      }
      
      if (batch.length === BATCH_SIZE) {
        console.log(`   ... ${copied}/${rowCount} rows`);
      }
    }
    
    console.log(`   ✅ Successfully copied ${copied} rows`);
    return { table: tableName, rowsCopied: copied, success: true };
    
  } catch (error: any) {
    console.error(`   ❌ Error syncing ${tableName}:`, error.message);
    return { table: tableName, rowsCopied: 0, success: false, error: error.message };
  }
}

async function main() {
  console.log('═══════════════════════════════════════════════════════════');
  console.log('  Development → Production Database Sync');
  console.log('═══════════════════════════════════════════════════════════\n');
  
  try {
    // Get database URLs
    console.log('🔍 Checking environment variables...');
    const { devUrl, prodUrl } = getDevAndProdUrls();
    
    // Mask URLs for logging
    const maskUrl = (url: string) => url.replace(/(?<=:\/\/)([^:@]+:[^@]+)(?=@)/, '***:***');
    console.log(`   DEV:  ${maskUrl(devUrl)}`);
    console.log(`   PROD: ${maskUrl(prodUrl)}\n`);
    
    // Create database connections
    console.log('🔌 Connecting to databases...');
    const devPool = new Pool({ connectionString: devUrl });
    const prodPool = new Pool({ connectionString: prodUrl });
    
    const devDb = drizzle({ client: devPool, schema });
    const prodDb = drizzle({ client: prodPool, schema });
    
    console.log('   ✓ Connected to development database');
    console.log('   ✓ Connected to production database\n');
    
    // Sync each table
    console.log(`📦 Syncing ${TABLES_TO_SYNC.length} content tables...\n`);
    const results: SyncResult[] = [];
    
    for (const table of TABLES_TO_SYNC) {
      const result = await syncTable(devDb, prodDb, table);
      results.push(result);
    }
    
    // Summary
    console.log('\n═══════════════════════════════════════════════════════════');
    console.log('  Sync Summary');
    console.log('═══════════════════════════════════════════════════════════\n');
    
    const successful = results.filter(r => r.success);
    const failed = results.filter(r => !r.success);
    const totalRows = successful.reduce((sum, r) => sum + r.rowsCopied, 0);
    
    console.log(`✅ Successful: ${successful.length}/${results.length} tables`);
    console.log(`📊 Total rows copied: ${totalRows}`);
    
    if (failed.length > 0) {
      console.log(`\n❌ Failed tables (${failed.length}):`);
      failed.forEach(f => console.log(`   - ${f.table}: ${f.error}`));
    }
    
    // Detailed results
    console.log('\n📋 Per-table results:');
    results.forEach(r => {
      const status = r.success ? '✅' : '❌';
      console.log(`   ${status} ${r.table.padEnd(25)} ${r.rowsCopied} rows`);
    });
    
    // Clean up connections
    await devPool.end();
    await prodPool.end();
    
    console.log('\n🔒 Database connections closed');
    console.log('\n✨ Sync complete!\n');
    
    // Exit with appropriate code
    process.exit(failed.length > 0 ? 1 : 0);
    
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
