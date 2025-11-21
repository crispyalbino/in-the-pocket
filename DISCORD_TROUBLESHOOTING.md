# Discord OAuth Troubleshooting Guide for ChatGPT

## Current System Status
- **Application Server:** Running on port 5000
- **Environment:** Development (NODE_ENV=development)
- **Framework:** Express.js + TypeScript + React
- **Session Storage:** PostgreSQL (using connect-pg-simple)
- **Authentication:** Discord OAuth 2.0

## Environment Configuration

### Discord OAuth Credentials (from Secrets)
- **DISCORD_CLIENT_ID:** 1441548942709096498
- **DISCORD_CLIENT_SECRET:** [SET IN REPLIT SECRETS]

### Redirect URI Configuration
The app tries redirect URIs in this priority order:
1. `process.env.DISCORD_REDIRECT_URI` (if explicitly set)
2. `x-forwarded-host` header from request
3. `process.env.REPLIT_DOMAINS` (Replit's provided domain)
4. Fallback: `http://localhost:5000/api/auth/discord/callback`

**Current setup:** Using REPLIT_DOMAINS or request host (not explicitly set)

## Current API Status

### Authentication Endpoints
- `GET /api/auth/me` → **200 OK** (returns `{"user":null}`)
- `GET /api/auth/discord` → Initiates OAuth flow
- `GET /api/auth/discord/callback` → Receives Discord OAuth callback
- `GET /api/auth/logout` → Clears session

### Other API Health
- `GET /api/episodes` → **200 OK** ✓
- `GET /api/sponsors` → **200 OK** ✓
- `GET /api/highlights` → **200 OK** ✓

## Application Logs

### Latest Workflow Output (Last 50 lines)
```
> rest-express@1.0.0 dev
> NODE_ENV=development tsx server/index.ts
11:35:12 PM [express] serving on port 5000
A PostCSS plugin did not pass the `from` option to `postcss.parse`. This may cause imported assets to be incorrectly transformed.
11:38:40 PM [express] GET /api/auth/me 200 in 2ms :: {"user":null}
11:38:41 PM [express] GET /api/sponsors 200 in 664ms :: [...]
11:38:41 PM [express] GET /api/highlights 200 in 668ms :: [...]
11:38:41 PM [express] GET /api/episodes 200 in 1421ms :: [...]
```

### Browser Console Status
- Multiple Vite reconnection attempts (normal during development)
- No client-side JavaScript errors logged
- Vite HMR (Hot Module Reload) working correctly

## Discord Auth Flow

### Implementation Location
**File:** `server/services/discordAuth.ts`

### OAuth State Management
- **Storage:** PostgreSQL `oauth_states` table
- **State Validation:** 10-minute expiration + one-time use
- **CSRF Protection:** Enabled ✓

### Key Functions
1. **generateOAuthState()** - Creates random 32-byte hex state token, stores in DB
2. **validateOAuthState(state)** - Checks if state exists, valid, and within 10 min window
3. **getDiscordAuthUrl(host)** - Builds Discord OAuth authorization URL
4. **exchangeCodeForUser(code, state, host)** - Token exchange and user data fetch

### Discord API Endpoints Used
- `https://discord.com/api/oauth2/authorize` - Authorization request
- `https://discord.com/api/oauth2/token` - Access token exchange
- `https://discord.com/api/users/@me` - Get user profile

### OAuth Scopes Requested
- `identify` - Basic user info (username, avatar)
- `email` - User's email address

## Session Management

### Session Configuration
```javascript
{
  secret: process.env.SESSION_SECRET || "development-secret-change-in-production",
  resave: false,
  saveUninitialized: false,
  store: PostgreSQL via connect-pg-simple,
  cookie: {
    secure: isProduction (false in dev),
    httpOnly: true,
    maxAge: 7 days,
    sameSite: isProduction ? "none" : "lax"
  }
}
```

### Session Table
- Created automatically by connect-pg-simple
- Stores session ID, serialized session data, expiration time
- Issue Fixed: Now uses standard pg.Pool (not Neon serverless pool)

## Known Issues & Fixes Applied

### ✅ Issue #1: Session Persistence (FIXED)
- **Problem:** Sessions stored in MemoryStore, lost on restart
- **Root Cause:** In-memory storage doesn't persist
- **Solution:** Migrated to PostgreSQL-backed sessions with connect-pg-simple
- **Status:** RESOLVED

### ✅ Issue #2: OAuth State Persistence (FIXED)
- **Problem:** States stored in Map, lost on restart, breaking OAuth flow
- **Root Cause:** States weren't surviving server restarts
- **Solution:** Moved to database table `oauth_states` with auto-cleanup
- **Status:** RESOLVED

### ✅ Issue #3: Database Connection Pool (FIXED)
- **Problem:** Using Neon's serverless pool with connect-pg-simple (incompatible)
- **Root Cause:** Neon pool has different interface than standard PostgreSQL
- **Solution:** Created dedicated standard pg.Pool for session store
- **Files Modified:** `server/index.ts`
- **Status:** RESOLVED

## Potential Discord Issues to Investigate

### 1. **Login Button Not Working**
- Check: Is the "Sign In with Discord" button rendering?
- Check: Does clicking it navigate to Discord login?
- Check: What URL is it sending you to?

### 2. **Redirect URI Mismatch**
- Discord shows error like "Invalid redirect_uri"
- **Solution:** Verify the redirect URI in Discord app settings matches what code generates
- Current code shows logs: `🔗 Using ...` to show which URI is being used

### 3. **State Validation Failing**
- Error: "Invalid or expired OAuth state"
- **Check:** Is the state parameter in callback URL valid?
- **Check:** Is there a 10+ minute gap between auth request and callback?
- **Check:** Are oauth_states table records being created? Run:
  ```sql
  SELECT COUNT(*) FROM oauth_states;
  ```

### 4. **Token Exchange Failing**
- Error: "Failed to exchange code for token"
- **Check:** Are DISCORD_CLIENT_ID and DISCORD_CLIENT_SECRET set correctly?
- **Check:** Is the Discord app's client secret correct in app dashboard?
- **Check:** Run callback endpoint manually to see exact error:
  - Navigate to callback URL with code and state parameters from Discord
  - Check server logs for `❌ Discord token exchange failed: [error details]`

### 5. **User Data Not Fetching**
- Error: "Failed to fetch Discord user data"
- **Check:** Is the access token being received correctly?
- **Check:** Are Discord API rate limits being hit?

## Debug Commands to Help ChatGPT

### Check if OAuth states are working:
```bash
curl http://localhost:5000/api/auth/me
# Should return: {"user":null} if not logged in
```

### Check database tables exist:
```sql
SELECT table_name FROM information_schema.tables WHERE table_schema='public';
```

### Check for recent OAuth states:
```sql
SELECT * FROM oauth_states ORDER BY created_at DESC LIMIT 5;
```

### Check session table:
```sql
SELECT COUNT(*) FROM session;
```

### View current user in database (if logged in):
```sql
SELECT * FROM users WHERE role = 'ADMIN';
```

## Discord Application Configuration

### Discord Developer Portal Settings
- **Application Name:** In The Pocket
- **Client ID:** 1441548942709096498
- **OAuth2 → General**
  - Redirect URIs: Should include the production URL and any dev URLs
  - Authorization endpoint: Discord standard endpoints
  - Token endpoint: Discord standard endpoints

### Required Permissions
- `read:user_profile` / `identify`
- `read:user_email`

## Frontend Discord Login Implementation

### File:** `client/src/pages/Board.tsx` (and other protected pages)
- Sign in button triggers: `window.location.href = '/api/auth/discord'`
- After login, should redirect back to board with user logged in
- Admin badge appears when `user.role === 'ADMIN'`

## How to Test Complete OAuth Flow

1. **Clear cookies:** Dev tools → Application → Clear site data
2. **Check logs:** `tail -f /tmp/logs/Start_application_*.log`
3. **Click "Sign In with Discord":**
   - Browser logs should show: `🔗 Using [redirect URI]:`
   - Discord login page should appear
4. **Authenticate on Discord:**
   - Discord should redirect to `/api/auth/discord/callback?code=...&state=...`
   - Server logs should show: `🔄 exchangeCodeForUser called with code and state`
   - Then: `✅ Discord user retrieved: [username]`
5. **Check session:**
   - `/api/auth/me` should return user object (not null)
   - Admin badge should appear if role is ADMIN

## Contact Email for Support
If ChatGPT needs clarification, ask the user for:
- Exact error message shown (screenshot if possible)
- Network tab errors from browser dev tools
- Full server logs from when they attempt login
- What they see vs. what they expected to happen

