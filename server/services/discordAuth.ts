import crypto from 'crypto';

interface DiscordUser {
  id: string;
  username: string;
  discriminator: string;
  avatar: string | null;
  email?: string;
}

interface OAuthState {
  state: string;
  createdAt: number;
}

// Store OAuth states temporarily (in production, use Redis or database)
const oauthStates = new Map<string, OAuthState>();

// Clean up old states every 10 minutes
setInterval(() => {
  const now = Date.now();
  const entries = Array.from(oauthStates.entries());
  for (const [state, data] of entries) {
    // Remove states older than 10 minutes
    if (now - data.createdAt > 10 * 60 * 1000) {
      oauthStates.delete(state);
    }
  }
}, 10 * 60 * 1000);

export function generateOAuthState(): string {
  const state = crypto.randomBytes(32).toString('hex');
  oauthStates.set(state, {
    state,
    createdAt: Date.now(),
  });
  return state;
}

export function validateOAuthState(state: string): boolean {
  const stored = oauthStates.get(state);
  if (!stored) {
    return false;
  }
  
  // Check if state is still valid (not older than 10 minutes)
  const isValid = Date.now() - stored.createdAt < 10 * 60 * 1000;
  
  // Delete after validation (one-time use)
  oauthStates.delete(state);
  
  return isValid;
}

export function getDiscordAuthUrl(host?: string): string {
  const clientId = process.env.DISCORD_CLIENT_ID;
  if (!clientId) {
    throw new Error('DISCORD_CLIENT_ID not configured');
  }

  // Generate state for CSRF protection
  const state = generateOAuthState();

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
  if (!validateOAuthState(state)) {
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
