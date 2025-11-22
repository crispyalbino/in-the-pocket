/**
 * Database Synchronization Service
 * 
 * Provides a callable service to sync development database to production.
 * Used by both the CLI script and the admin API endpoint.
 */

import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from 'ws';
import * as schema from '../../shared/schema';
import { getDevAndProdUrls } from '../config/database';

neonConfig.webSocketConstructor = ws;

// Tables to sync (in dependency order - respect foreign keys)
const TABLES_TO_SYNC = [
  'people',
  'sponsors',
  'show_events',
  'episodes',
  'highlights',
  'episode_hosts',
  'episode_guests',
  'event_guests',
  'event_hosts',
  'settings',
  'analytics_metrics',
  'sponsorship_proposals',
  'contact_submissions',
] as const;

export interface SyncResult {
  table: string;
  rowsCopied: number;
  success: boolean;
  error?: string;
}

export interface SyncSummary {
  success: boolean;
  totalTables: number;
  successfulTables: number;
  failedTables: number;
  totalRowsCopied: number;
  results: SyncResult[];
  error?: string;
}

async function syncTable(
  devDb: ReturnType<typeof drizzle>,
  prodDb: ReturnType<typeof drizzle>,
  tableName: string
): Promise<SyncResult> {
  try {
    // Fetch all data from development
    const devData = await devDb.execute(`SELECT * FROM "${tableName}"`);
    const rowCount = devData.rows.length;
    
    if (rowCount === 0) {
      return { table: tableName, rowsCopied: 0, success: true };
    }
    
    // Truncate production table (CASCADE to handle foreign keys)
    await prodDb.execute(`TRUNCATE TABLE "${tableName}" CASCADE`);
    
    // Get column names from the first row
    const columns = Object.keys(devData.rows[0]);
    const columnsList = columns.join(', ');
    const placeholders = columns.map((_, i) => `$${i + 1}`).join(', ');
    
    // Insert data into production
    let copied = 0;
    for (const row of devData.rows) {
      const values = columns.map(col => row[col]);
      await prodDb.execute({
        sql: `INSERT INTO "${tableName}" (${columnsList}) VALUES (${placeholders})`,
        args: values,
      });
      copied++;
    }
    
    return { table: tableName, rowsCopied: copied, success: true };
    
  } catch (error: any) {
    return { table: tableName, rowsCopied: 0, success: false, error: error.message };
  }
}

/**
 * Synchronize all content tables from development to production
 * 
 * @returns Promise<SyncSummary> Summary of the sync operation
 */
export async function syncDevToProduction(): Promise<SyncSummary> {
  let devPool: Pool | null = null;
  let prodPool: Pool | null = null;
  
  try {
    // Get database URLs
    const { devUrl, prodUrl } = getDevAndProdUrls();
    
    // Create database connections
    devPool = new Pool({ connectionString: devUrl });
    prodPool = new Pool({ connectionString: prodUrl });
    
    const devDb = drizzle({ client: devPool, schema });
    const prodDb = drizzle({ client: prodPool, schema });
    
    // Sync each table
    const results: SyncResult[] = [];
    
    for (const table of TABLES_TO_SYNC) {
      const result = await syncTable(devDb, prodDb, table);
      results.push(result);
    }
    
    // Calculate summary
    const successful = results.filter(r => r.success);
    const failed = results.filter(r => !r.success);
    const totalRows = successful.reduce((sum, r) => sum + r.rowsCopied, 0);
    
    return {
      success: failed.length === 0,
      totalTables: results.length,
      successfulTables: successful.length,
      failedTables: failed.length,
      totalRowsCopied: totalRows,
      results,
    };
    
  } catch (error: any) {
    return {
      success: false,
      totalTables: 0,
      successfulTables: 0,
      failedTables: 0,
      totalRowsCopied: 0,
      results: [],
      error: error.message,
    };
  } finally {
    // Clean up connections
    if (devPool) await devPool.end();
    if (prodPool) await prodPool.end();
  }
}

export { TABLES_TO_SYNC };
