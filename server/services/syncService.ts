/**
 * Database Synchronization Service
 * 
 * Provides a callable service to sync development database to production.
 * Used by both the CLI script and the admin API endpoint.
 */

import pg from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from '../../shared/schema';
import { getDevAndProdUrls } from '../config/database';

// Tables to sync (in dependency order - respect foreign keys)
// ONLY content tables managed in development - NO user-generated production data
const TABLES_TO_SYNC = [
  'people',              // Content: Hosts and guests
  'sponsors',            // Content: Sponsor info
  'show_events',         // Content: Scheduled events
  'episodes',            // Content: Episode metadata
  'highlights',          // Content: Featured clips
  'episode_hosts',       // Content: Episode-host relationships
  'episode_guests',      // Content: Episode-guest relationships
  'event_guests',        // Content: Event-guest relationships
  'settings',            // Content: App configuration
  'analytics_metrics',   // Content: Analytics data
  // NOTE: sponsorship_proposals and contact_submissions are EXCLUDED
  // They contain production user-generated data and should not be overwritten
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
  devPool: pg.Pool,
  prodPool: pg.Pool,
  tableName: string
): Promise<SyncResult> {
  const client = await prodPool.connect();
  
  try {
    // Fetch all data from development using raw query
    const devResult = await devPool.query(`SELECT * FROM "${tableName}"`);
    const rowCount = devResult.rows.length;
    
    // Start transaction for atomic operation (always needed, even for empty tables)
    await client.query('BEGIN');
    
    try {
      // Always truncate production table to mirror development state
      await client.query(`TRUNCATE TABLE "${tableName}" CASCADE`);
      
      // If development table is empty, production is now also empty (committed below)
      if (rowCount === 0) {
        await client.query('COMMIT');
        return { table: tableName, rowsCopied: 0, success: true };
      }
      
      // Get column names from the first row
      const columns = Object.keys(devResult.rows[0]);
      const columnsList = columns.map(col => `"${col}"`).join(', ');
      
      // Batch insert using multi-row VALUES
      const BATCH_SIZE = 100;
      let copied = 0;
      
      for (let i = 0; i < devResult.rows.length; i += BATCH_SIZE) {
        const batch = devResult.rows.slice(i, i + BATCH_SIZE);
        
        // Build multi-row VALUES clause
        const valueClauses = [];
        const allValues = [];
        let paramIndex = 1;
        
        for (const row of batch) {
          const rowPlaceholders = columns.map(() => `$${paramIndex++}`).join(', ');
          valueClauses.push(`(${rowPlaceholders})`);
          allValues.push(...columns.map(col => row[col]));
        }
        
        const insertSql = `
          INSERT INTO "${tableName}" (${columnsList}) 
          VALUES ${valueClauses.join(', ')}
        `;
        
        await client.query(insertSql, allValues);
        copied += batch.length;
      }
      
      // Commit transaction - data is only visible after this succeeds
      await client.query('COMMIT');
      
      return { table: tableName, rowsCopied: copied, success: true };
      
    } catch (error: any) {
      // Rollback transaction on any error - production data remains intact
      await client.query('ROLLBACK');
      throw error;
    }
    
  } catch (error: any) {
    return { table: tableName, rowsCopied: 0, success: false, error: error.message };
  } finally {
    client.release();
  }
}

/**
 * Synchronize all content tables from development to production
 * 
 * @returns Promise<SyncSummary> Summary of the sync operation
 */
export async function syncDevToProduction(): Promise<SyncSummary> {
  let devPool: pg.Pool | null = null;
  let prodPool: pg.Pool | null = null;
  
  try {
    // Get database URLs
    const { devUrl, prodUrl } = getDevAndProdUrls();
    
    // Create standard PostgreSQL connections (node-postgres)
    devPool = new pg.Pool({ connectionString: devUrl });
    prodPool = new pg.Pool({ connectionString: prodUrl });
    
    // Sync each table
    const results: SyncResult[] = [];
    
    for (const table of TABLES_TO_SYNC) {
      const result = await syncTable(devPool, prodPool, table);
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
