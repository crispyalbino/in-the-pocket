import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';
import type { Credentials } from 'google-auth-library';
import { db } from '../db';
import { settings } from '@shared/schema';
import { eq } from 'drizzle-orm';

const YOUTUBE_TOKENS_KEY = 'youtube.oauthTokens';

interface YouTubeTokens {
  access_token: string;
  refresh_token: string;
  expiry_date: number;
}

// Create OAuth2 client for YouTube API
function createOAuth2Client(): OAuth2Client {
  const clientId = process.env.YOUTUBE_CLIENT_ID;
  const clientSecret = process.env.YOUTUBE_CLIENT_SECRET;
  
  // Use configurable redirect base URL
  const redirectBase = process.env.YOUTUBE_REDIRECT_BASE_URL || 
    (process.env.REPLIT_DEV_DOMAIN 
      ? `https://${process.env.REPLIT_DEV_DOMAIN}`
      : 'http://localhost:5000');
  const redirectUri = `${redirectBase}/api/youtube/oauth/callback`;

  if (!clientId || !clientSecret) {
    throw new Error('YouTube OAuth credentials not configured. Please add YOUTUBE_CLIENT_ID and YOUTUBE_CLIENT_SECRET to Secrets.');
  }

  return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
}

// Load tokens from database
async function loadTokens(): Promise<YouTubeTokens | null> {
  try {
    const result = await db
      .select()
      .from(settings)
      .where(eq(settings.key, YOUTUBE_TOKENS_KEY))
      .limit(1);

    if (result.length === 0 || !result[0].value) {
      return null;
    }

    // Drizzle automatically deserializes JSON columns
    const tokens = result[0].value as YouTubeTokens;
    
    // Validate token structure
    if (!tokens.access_token || !tokens.refresh_token) {
      console.error('Invalid token structure in database');
      return null;
    }

    return tokens;
  } catch (error) {
    console.error('Error loading YouTube tokens:', error);
    return null;
  }
}

// Save tokens to database
async function saveTokens(tokens: Credentials): Promise<void> {
  // Validate required fields
  if (!tokens.access_token) {
    throw new Error('Cannot save tokens: access_token is required');
  }
  
  if (!tokens.refresh_token) {
    console.error('Warning: refresh_token missing from credentials. Token refresh will fail.');
  }
  
  if (!tokens.expiry_date) {
    console.warn('Warning: expiry_date missing from credentials. Using 1 hour default.');
  }

  const tokenData: YouTubeTokens = {
    access_token: tokens.access_token,
    refresh_token: tokens.refresh_token || '',
    expiry_date: tokens.expiry_date || Date.now() + 3600000, // Default to 1 hour
  };

  const existing = await db
    .select()
    .from(settings)
    .where(eq(settings.key, YOUTUBE_TOKENS_KEY))
    .limit(1);

  if (existing.length > 0) {
    // Update existing - Drizzle handles JSON serialization automatically
    await db
      .update(settings)
      .set({ 
        value: tokenData,
        updatedAt: new Date(),
      })
      .where(eq(settings.key, YOUTUBE_TOKENS_KEY));
  } else {
    // Insert new - Drizzle handles JSON serialization automatically
    await db.insert(settings).values({
      key: YOUTUBE_TOKENS_KEY,
      value: tokenData,
    });
  }
}

// Check if token is expired or about to expire (within 5 minutes)
function isTokenExpired(expiryDate: number): boolean {
  const now = Date.now();
  const fiveMinutes = 5 * 60 * 1000;
  return now >= (expiryDate - fiveMinutes);
}

// Refresh access token if needed
async function refreshTokenIfNeeded(oauth2Client: OAuth2Client, tokens: YouTubeTokens): Promise<Credentials> {
  if (!tokens.refresh_token) {
    console.error('CRITICAL: Cannot refresh token - no refresh_token stored. Re-authentication required.');
    throw new Error('No refresh token available. Please re-authenticate via OAuth.');
  }

  if (isTokenExpired(tokens.expiry_date)) {
    console.log('YouTube access token expired, refreshing...');
    oauth2Client.setCredentials({ refresh_token: tokens.refresh_token });
    
    try {
      const { credentials } = await oauth2Client.refreshAccessToken();
      
      if (!credentials.access_token) {
        throw new Error('Token refresh returned no access_token');
      }
      
      // Save refreshed tokens
      const updatedTokens: Credentials = {
        access_token: credentials.access_token,
        refresh_token: credentials.refresh_token || tokens.refresh_token, // Preserve original if not returned
        expiry_date: credentials.expiry_date || Date.now() + 3600000, // Default to 1 hour if missing
      };
      
      await saveTokens(updatedTokens);
      console.log('YouTube access token refreshed successfully');
      return updatedTokens;
    } catch (error) {
      console.error('CRITICAL: YouTube token refresh failed:', error);
      console.error('User must re-authenticate via /api/youtube/oauth/authorize');
      throw new Error('Failed to refresh YouTube access token. Please re-authenticate.');
    }
  }

  return tokens;
}

/**
 * Get authenticated YouTube client
 * Automatically loads tokens from database and refreshes if needed
 */
export async function getYouTubeClient() {
  // Try OAuth first
  const tokens = await loadTokens();
  
  if (tokens) {
    try {
      const oauth2Client = createOAuth2Client();
      const validTokens = await refreshTokenIfNeeded(oauth2Client, tokens);
      oauth2Client.setCredentials(validTokens);
      
      return google.youtube({ 
        version: 'v3',
        auth: oauth2Client
      });
    } catch (error) {
      console.error('OAuth authentication failed, falling back to API key:', error);
    }
  }

  // Fall back to API key
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (apiKey) {
    return google.youtube({ 
      version: 'v3',
      auth: apiKey
    });
  }
  
  throw new Error('YouTube API authentication not configured. Please add YOUTUBE_API_KEY or complete OAuth setup.');
}

/**
 * Generate OAuth URL for user authorization
 */
export function getAuthUrl(): string {
  const oauth2Client = createOAuth2Client();
  
  const scopes = [
    'https://www.googleapis.com/auth/youtube.readonly',
    'https://www.googleapis.com/auth/youtube.force-ssl',
  ];

  return oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: scopes,
    prompt: 'consent', // Force consent to get refresh token
  });
}

/**
 * Exchange authorization code for tokens and save them
 */
export async function handleOAuthCallback(code: string): Promise<void> {
  const oauth2Client = createOAuth2Client();
  const { tokens } = await oauth2Client.getToken(code);
  
  if (!tokens.access_token || !tokens.refresh_token) {
    throw new Error('Invalid tokens received from OAuth callback');
  }

  await saveTokens(tokens);
}

/**
 * Check if YouTube OAuth is configured
 */
export async function isOAuthConfigured(): Promise<boolean> {
  const tokens = await loadTokens();
  return tokens !== null;
}

/**
 * Clear OAuth tokens (for testing or re-authentication)
 */
export async function clearTokens(): Promise<void> {
  await db
    .delete(settings)
    .where(eq(settings.key, YOUTUBE_TOKENS_KEY));
}
