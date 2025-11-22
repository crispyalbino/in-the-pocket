/**
 * Database Configuration Module
 * 
 * Manages database connection strings for development and production environments.
 * Development database is the source of truth.
 * Production database is synchronized from development during publish.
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
 * In development: Uses DEV_DATABASE_URL (falls back to DATABASE_URL for backward compatibility)
 * In production: Uses PROD_DATABASE_URL (falls back to DATABASE_URL for backward compatibility)
 */
export function getDatabaseUrl(env?: DatabaseEnvironment): string {
  const currentEnv = env || getEnvironment();
  
  if (currentEnv === 'production') {
    const prodUrl = process.env.PROD_DATABASE_URL || process.env.DATABASE_URL;
    if (!prodUrl) {
      throw new Error(
        'PROD_DATABASE_URL must be set in production environment. ' +
        'Set this to your production database connection string.'
      );
    }
    return prodUrl;
  } else {
    const devUrl = process.env.DEV_DATABASE_URL || process.env.DATABASE_URL;
    if (!devUrl) {
      throw new Error(
        'DEV_DATABASE_URL must be set in development environment. ' +
        'Set this to your development database connection string.'
      );
    }
    return devUrl;
  }
}

/**
 * Get both development and production URLs (for sync operations)
 * 
 * Returns an object with both URLs, validating that they exist and are different.
 */
export function getDevAndProdUrls(): { devUrl: string; prodUrl: string } {
  const devUrl = process.env.DEV_DATABASE_URL || process.env.DATABASE_URL;
  const prodUrl = process.env.PROD_DATABASE_URL;
  
  if (!devUrl) {
    throw new Error(
      'DEV_DATABASE_URL must be set. This is your source-of-truth development database.'
    );
  }
  
  if (!prodUrl) {
    throw new Error(
      'PROD_DATABASE_URL must be set. This is your production database that will be synchronized.'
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
