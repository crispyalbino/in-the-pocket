interface DiscordUser {
  id: string;
  username: string;
  discriminator: string;
  avatar: string | null;
  email?: string;
}

export async function getDiscordAuthUrl(): Promise<string> {
  // Get the Replit connector authorization URL
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  if (!hostname) {
    throw new Error('REPLIT_CONNECTORS_HOSTNAME not found');
  }

  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  try {
    const response = await fetch(
      `https://${hostname}/api/v2/connection/discord/authorize`,
      {
        headers: {
          'Accept': 'application/json',
          'X_REPLIT_TOKEN': xReplitToken
        }
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to get Discord auth URL: ${response.statusText}`);
    }

    const data = await response.json();
    return data.url;
  } catch (error) {
    console.error('Error getting Discord auth URL:', error);
    throw error;
  }
}

export async function getDiscordUserFromCode(code: string): Promise<DiscordUser> {
  // Exchange the authorization code for user access token via Discord API
  const clientId = process.env.DISCORD_CLIENT_ID;
  const clientSecret = process.env.DISCORD_CLIENT_SECRET;
  const redirectUri = `${process.env.REPL_HOME || 'http://localhost:5000'}/api/auth/discord/callback`;

  if (!clientId || !clientSecret) {
    throw new Error('Discord OAuth credentials not configured');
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
    throw new Error(`Failed to exchange code for token: ${error}`);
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

export async function exchangeCodeForUser(code: string): Promise<DiscordUser> {
  // Use the Replit connector to exchange the code for user data
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  if (!hostname) {
    throw new Error('REPLIT_CONNECTORS_HOSTNAME not found');
  }

  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  try {
    // Use Replit connector to exchange code
    const response = await fetch(
      `https://${hostname}/api/v2/connection/discord/callback?code=${encodeURIComponent(code)}`,
      {
        headers: {
          'Accept': 'application/json',
          'X_REPLIT_TOKEN': xReplitToken
        }
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Replit connector callback error:', errorText);
      throw new Error(`Failed to exchange code: ${response.statusText}`);
    }

    const data = await response.json();
    
    // The connector should return user data
    if (data.user) {
      return data.user;
    }

    // If connector doesn't provide user data, we need to fetch it manually
    if (data.access_token) {
      const userResponse = await fetch('https://discord.com/api/users/@me', {
        headers: {
          'Authorization': `Bearer ${data.access_token}`,
        },
      });

      if (!userResponse.ok) {
        throw new Error('Failed to fetch Discord user data');
      }

      return await userResponse.json();
    }

    throw new Error('No user data or access token returned from connector');
  } catch (error) {
    console.error('Error exchanging code for user:', error);
    throw error;
  }
}
