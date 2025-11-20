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

export function getDiscordAuthUrl(): string {
  const clientId = process.env.DISCORD_CLIENT_ID;
  if (!clientId) {
    throw new Error('DISCORD_CLIENT_ID not configured');
  }

  // Generate state for CSRF protection
  const state = generateOAuthState();

  // Get the redirect URI from environment or construct from REPLIT_DOMAINS
  let redirectUri = process.env.DISCORD_REDIRECT_URI;
  if (!redirectUri) {
    const replitDomains = process.env.REPLIT_DOMAINS;
    if (replitDomains) {
      const domain = replitDomains.split(',')[0];
      redirectUri = `https://${domain}/api/auth/discord/callback`;
    } else {
      redirectUri = 'http://localhost:5000/api/auth/discord/callback';
    }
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

export async function exchangeCodeForUser(code: string, state: string): Promise<DiscordUser> {
  // Validate state to prevent CSRF attacks
  if (!validateOAuthState(state)) {
    throw new Error('Invalid or expired OAuth state');
  }

  const clientId = process.env.DISCORD_CLIENT_ID;
  const clientSecret = process.env.DISCORD_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('Discord OAuth credentials not configured');
  }

  // Get the redirect URI (must match what was used in authorization)
  let redirectUri = process.env.DISCORD_REDIRECT_URI;
  if (!redirectUri) {
    const replitDomains = process.env.REPLIT_DOMAINS;
    if (replitDomains) {
      const domain = replitDomains.split(',')[0];
      redirectUri = `https://${domain}/api/auth/discord/callback`;
    } else {
      redirectUri = 'http://localhost:5000/api/auth/discord/callback';
    }
  }

  // Exchange code for access token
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
    console.error('Discord token exchange failed:', error);
    throw new Error(`Failed to exchange code for token: ${tokenResponse.statusText}`);
  }

  const tokenData = await tokenResponse.json();
  const accessToken = tokenData.access_token;

  // Fetch user data using access token
  const userResponse = await fetch('https://discord.com/api/users/@me', {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  if (!userResponse.ok) {
    throw new Error('Failed to fetch Discord user data');
  }

  const user: DiscordUser = await userResponse.json();
  return user;
}
