import crypto from 'crypto';
import { db } from '../db';
import { oauthStates } from '@shared/schema';
import { eq, lt } from 'drizzle-orm';

interface DiscordUser {
  id: string;
  username: string;
  discriminator: string;
  avatar: string | null;
  email?: string;
}

// Clean up old states every 10 minutes
setInterval(async () => {
  try {
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);
    await db.delete(oauthStates).where(lt(oauthStates.createdAt, tenMinutesAgo));
  } catch (error) {
    console.error('Error cleaning up OAuth states:', error);
  }
}, 10 * 60 * 1000);

export async function generateOAuthState(): Promise<string> {
  const state = crypto.randomBytes(32).toString('hex');
  await db.insert(oauthStates).values({
    state,
  });
  return state;
}

export async function validateOAuthState(state: string): Promise<boolean> {
  try {
    const stored = await db.select().from(oauthStates).where(eq(oauthStates.state, state));
    
    if (stored.length === 0) {
      return false;
    }
    
    const createdAt = stored[0].createdAt;
    const isValid = Date.now() - createdAt.getTime() < 10 * 60 * 1000;
    
    // Delete after validation (one-time use)
    await db.delete(oauthStates).where(eq(oauthStates.state, state));
    
    return isValid;
  } catch (error) {
    console.error('Error validating OAuth state:', error);
    return false;
  }
}

export async function getDiscordAuthUrl(host?: string): Promise<string> {
  const clientId = process.env.DISCORD_CLIENT_ID;
  if (!clientId) {
    throw new Error('DISCORD_CLIENT_ID not configured');
  }

  // Generate state for CSRF protection
  const state = await generateOAuthState();

  // Priority: env var > x-forwarded-host > replit domains > localhost fallback
  let redirectUri: string;
  
  if (process.env.DISCORD_REDIRECT_URI) {
    // Use env var if configured (most reliable)
    redirectUri = process.env.DISCORD_REDIRECT_URI;
    console.log("🔗 Using DISCORD_REDIRECT_URI:", redirectUri);
  } else if (host && !host.includes('localhost')) {
    // Use the request host if it's not localhost
    redirectUri = `https://${host}/api/auth/discord/callback`;
    console.log("🔗 Using request host for redirect URI:", redirectUri);
  } else if (process.env.REPLIT_DOMAINS) {
    const domain = process.env.REPLIT_DOMAINS.split(',')[0];
    redirectUri = `https://${domain}/api/auth/discord/callback`;
    console.log("🔗 Using REPLIT_DOMAINS:", redirectUri);
  } else {
    redirectUri = 'http://localhost:5000/api/auth/discord/callback';
    console.log("🔗 Using localhost fallback:", redirectUri);
  }

  // Build Discord OAuth URL
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'identify email',
    state: state,
  });

  return `https://discord.com/api/oauth2/authorize?${params.toString()}`;
}

export async function exchangeCodeForUser(code: string, state: string, host?: string): Promise<DiscordUser> {
  console.log("🔄 exchangeCodeForUser called with code and state");
  
  // Validate state to prevent CSRF attacks
  if (!await validateOAuthState(state)) {
    console.error("❌ OAuth state validation failed");
    throw new Error('Invalid or expired OAuth state');
  }

  const clientId = process.env.DISCORD_CLIENT_ID;
  const clientSecret = process.env.DISCORD_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    console.error("❌ Discord OAuth credentials not configured");
    throw new Error('Discord OAuth credentials not configured');
  }

  // Priority: env var > x-forwarded-host > replit domains > localhost fallback
  let redirectUri: string;
  
  if (process.env.DISCORD_REDIRECT_URI) {
    // Use env var if configured (most reliable)
    redirectUri = process.env.DISCORD_REDIRECT_URI;
    console.log("🔗 Token exchange using DISCORD_REDIRECT_URI:", redirectUri);
  } else if (host && !host.includes('localhost')) {
    // Use the request host if it's not localhost
    redirectUri = `https://${host}/api/auth/discord/callback`;
    console.log("🔗 Token exchange using request host:", redirectUri);
  } else if (process.env.REPLIT_DOMAINS) {
    const domain = process.env.REPLIT_DOMAINS.split(',')[0];
    redirectUri = `https://${domain}/api/auth/discord/callback`;
    console.log("🔗 Token exchange using REPLIT_DOMAINS:", redirectUri);
  } else {
    redirectUri = 'http://localhost:5000/api/auth/discord/callback';
    console.log("🔗 Token exchange using localhost fallback:", redirectUri);
  }

  // Exchange code for access token
  console.log("🔐 Exchanging code for access token...");
  const tokenResponse = await fetch('https://discord.com/api/oauth2/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'authorization_code',
      code: code,
      redirect_uri: redirectUri,
    }),
  });

  if (!tokenResponse.ok) {
    const error = await tokenResponse.text();
    console.error('❌ Discord token exchange failed:', error);
    throw new Error(`Failed to exchange code for token: ${tokenResponse.statusText}`);
  }

  const tokenData = await tokenResponse.json();
  const accessToken = tokenData.access_token;
  console.log("✅ Access token received");

  // Fetch user data using access token
  console.log("👤 Fetching Discord user data...");
  const userResponse = await fetch('https://discord.com/api/users/@me', {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  if (!userResponse.ok) {
    console.error("❌ Failed to fetch Discord user data:", userResponse.status);
    throw new Error('Failed to fetch Discord user data');
  }

  const user: DiscordUser = await userResponse.json();
  console.log("✅ Discord user retrieved:", user.username);
  return user;
}
