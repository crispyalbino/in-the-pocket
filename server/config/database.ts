/**
 * Database Configuration Module
 * 
 * Manages database connection strings for development and production environments.
 * Uses a shared database by default (DATABASE_URL) for simplicity.
 * Supports optional environment-specific overrides (DEV_DATABASE_URL, PROD_DATABASE_URL).
 */

export type DatabaseEnvironment = 'development' | 'production';

/**
 * Get the current environment
 */
export function getEnvironment(): DatabaseEnvironment {
  return process.env.NODE_ENV === 'production' ? 'production' : 'development';
}

/**
 * Get the appropriate database URL based on environment
 * 
 * Priority order:
 * - In development: DEV_DATABASE_URL > DATABASE_URL
 * - In production: PROD_DATABASE_URL > DATABASE_URL
 * 
 * This allows a single shared DATABASE_URL for simple setups,
 * or separate URLs for more complex environments.
 */
export function getDatabaseUrl(env?: DatabaseEnvironment): string {
  const currentEnv = env || getEnvironment();
  
  // Try environment-specific URL first, then fall back to shared DATABASE_URL
  const url = currentEnv === 'production'
    ? (process.env.PROD_DATABASE_URL || process.env.DATABASE_URL)
    : (process.env.DEV_DATABASE_URL || process.env.DATABASE_URL);
  
  if (!url) {
    throw new Error(
      'DATABASE_URL must be set. Configure a PostgreSQL database in your Replit project.'
    );
  }
  
  return url;
}

/**
 * Check if dual-database sync is available
 * Returns true only if both DEV and PROD URLs are configured and different
 */
export function isSyncAvailable(): boolean {
  const devUrl = process.env.DEV_DATABASE_URL || process.env.DATABASE_URL;
  const prodUrl = process.env.PROD_DATABASE_URL;
  
  return !!(devUrl && prodUrl && devUrl !== prodUrl);
}

/**
 * Get both development and production URLs (for sync operations)
 * 
 * Returns an object with both URLs, validating that they exist and are different.
 * Only call this if isSyncAvailable() returns true.
 */
export function getDevAndProdUrls(): { devUrl: string; prodUrl: string } {
  const devUrl = process.env.DEV_DATABASE_URL || process.env.DATABASE_URL;
  const prodUrl = process.env.PROD_DATABASE_URL;
  
  if (!devUrl) {
    throw new Error(
      'DEV_DATABASE_URL or DATABASE_URL must be set for sync operations.'
    );
  }
  
  if (!prodUrl) {
    throw new Error(
      'PROD_DATABASE_URL must be set for sync operations. ' +
      'If you want to use a shared database, sync is not needed.'
    );
  }
  
  if (devUrl === prodUrl) {
    throw new Error(
      'DEV_DATABASE_URL and PROD_DATABASE_URL must be different! ' +
      'You cannot sync a database to itself.'
    );
  }
  
  return { devUrl, prodUrl };
}

/**
 * Configuration summary for logging/debugging
 */
export function getDatabaseConfig() {
  const env = getEnvironment();
  const url = getDatabaseUrl();
  
  // Mask the connection string for security
  const maskedUrl = url.replace(/(?<=:\/\/)([^:@]+:[^@]+)(?=@)/, '***:***');
  
  return {
    environment: env,
    connectionString: maskedUrl,
    isDevelopment: env === 'development',
    isProduction: env === 'production',
  };
}
