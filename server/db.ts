// Database connection using environment-aware configuration
import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";
import { getDatabaseUrl, getDatabaseConfig } from './config/database';

neonConfig.webSocketConstructor = ws;

// Get the appropriate database URL based on environment (DEV or PROD)
const databaseUrl = getDatabaseUrl();
const config = getDatabaseConfig();

console.log(`[Database] Connecting to ${config.environment} database`);

export const pool = new Pool({ connectionString: databaseUrl });
export const db = drizzle({ client: pool, schema });
