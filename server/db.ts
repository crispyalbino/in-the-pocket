// Database connection using environment-aware configuration with standard PostgreSQL pool
import pg from "pg";
import { drizzle } from 'drizzle-orm/node-postgres';
import * as schema from "@shared/schema";
import { getDatabaseUrl, getDatabaseConfig } from './config/database';

// Get the appropriate database URL based on environment (DEV or PROD)
const databaseUrl = getDatabaseUrl();
const config = getDatabaseConfig();

console.log(`[Database] Connecting to ${config.environment} database`);

// Use standard PostgreSQL pool (consistent with session pool)
export const pool = new pg.Pool({ connectionString: databaseUrl });
export const db = drizzle(pool, { schema });
