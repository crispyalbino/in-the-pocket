# In The Pocket - Live Drumming Show Platform

## Overview
In The Pocket is a web application for a weekly live drumming show featuring world-class drummers, industry professionals, and educators. The platform serves as a centralized hub for live streams, episode archives, highlights, guest profiles, show scheduling, and community engagement. The application aims to provide a modern, full-stack web experience with a dark-themed, music-forward design inspired by contemporary media platforms.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework & Tooling:** React 18, TypeScript, Vite, Wouter (routing), TanStack Query (server state), React Hook Form with Zod (form validation).
- **UI & Styling:** Tailwind CSS, shadcn/ui (New York variant), custom CSS variables, Bebas Neue (headlines), Inter (body text), dark mode as primary theme.
- **Component Structure:** Pages in `client/src/pages/`, reusable components in `client/src/components/`, shadcn/ui primitives in `client/src/components/ui/`.
- **State Management:** TanStack Query for server state, `apiRequest` utility for API calls, React Hook Form for local form state.

### Backend Architecture
- **Server Framework:** Express.js with TypeScript.
- **API Design:** RESTful API, Zod schemas for validation, consistent error handling.
- **Business Logic Layer:** `IStorage` abstraction using Drizzle ORM for data operations.

### Data Storage
- **Database Architecture:** Dual-database system with separate development and production databases
  - **Development Database** (DEV_DATABASE_URL): Source of truth for all content
  - **Production Database** (PROD_DATABASE_URL): Synchronized copy of development content
  - **Database Technology:** PostgreSQL (Neon serverless) with Drizzle ORM
- **Schema Design:** Tables for Users, People (hosts/guests), Episodes, Highlights, Sponsors, Show Events, Forum (categories, threads, posts, reactions), and junction tables for relationships.
- **Migrations:** Drizzle Kit for schema management.
- **Environment-Aware Connections:** Application automatically connects to the correct database based on NODE_ENV

### Authentication & Authorization
- **Discord OAuth Integration:** Discord.js for OAuth, `express-session` with MemoryStore for session management.
- **Session Configuration:** Cookie settings dynamically adjust based on environment (secure: true in production, false in development to support HTTP).
- **Admin User Management:** Admins are created manually in the database. The first admin user has Discord ID `streamingartistagency_15789` with role `ADMIN`.
- **Role-Based Access Control:** ADMIN, MOD, USER roles for controlling access to features like admin panel and forum moderation.
- **Admin Features:**
  - Admin badge appears next to username when logged in
  - "Admin" button links to `/admin/dashboard` when user has ADMIN role
  - Protected routes require `requireAdmin` middleware

### UI/UX Decisions
- Dark-themed design with neon accents.
- Typography: Bebas Neue for display/headlines, Inter for body text.
- Color system based on HSL values.

### Technical Implementations
- **SEO Optimization:** Comprehensive meta tags (theme-color, robots, keywords, author, Open Graph, Twitter Card), structured data schemas (VideoObject, Event, Organization), optimized meta descriptions.
- **YouTube API Optimization:** Reduced quota consumption through time-window live status checking and 30-minute caching; OAuth2 for secure access and automatic token refresh; direct YouTube URL generation for thumbnails with quality fallback.
- **Multi-Platform Live Streaming:** Support for Restream video embeds alongside YouTube.

## External Dependencies

### Third-Party Services
- **YouTube Data API v3:** For live stream detection, video metadata, channel info, and thumbnail generation.
- **Discord OAuth:** For user authentication and identity management.
- **Neon Database:** Serverless PostgreSQL hosting.
- **Nodemailer (planned):** For email services.
- **hCaptcha (planned):** For spam protection.
- **Plausible or Google Analytics (planned):** For analytics.

### NPM Packages
- **UI/Component Libraries:** `@radix-ui/*`, `class-variance-authority`, `clsx`, `cmdk`.
- **Data Fetching:** `@tanstack/react-query`.
- **Validation:** `zod`, `@hookform/resolvers`, `drizzle-zod`.
- **Date Handling:** `date-fns`.
- **Icons:** `lucide-react`, `react-icons`.
- **Build Tools:** `esbuild`, `vite`.

### API Integrations
- **YouTube Data API v3:** `server/youtube.ts` module handles OAuth and API calls for live status, video fetching, and channel data. Endpoints include `/api/live`, `/api/youtube/videos`, `/api/youtube/channel`, `/api/cron/refresh-youtube`.

## Development to Production Database Synchronization

### Architecture Overview
The application uses a **dual-database architecture**:
- **Development Database** (`DEV_DATABASE_URL`): Source of truth for all content, used during development
- **Production Database** (`PROD_DATABASE_URL`): Synchronized copy that serves the live site

### Database Connection Behavior
- **Development Mode** (`NODE_ENV=development`): Connects to `DEV_DATABASE_URL`
- **Production Mode** (`NODE_ENV=production`): Connects to `PROD_DATABASE_URL`
- **Configuration:** Managed by `server/config/database.ts` module

### Environment Variables Required
Both environments must have these secrets configured:
- `DEV_DATABASE_URL`: Development database connection string
- `PROD_DATABASE_URL`: Production database connection string

> **Important:** The two URLs must point to different databases to prevent self-sync

### Content Tables (Synchronized from Dev → Prod)
The following tables are automatically synced:
- `people` - Hosts and guests
- `sponsors` - Sponsor information  
- `show_events` - Live event schedule
- `episodes` - Episode metadata
- `highlights` - Featured clips
- `episode_hosts`, `episode_guests`, `event_guests` - Relationship tables
- `settings` - Application configuration
- `analytics_metrics` - Analytics data

### Production-Only Tables (Never Synchronized)
These tables remain production-only and are NEVER synced:
- `users` - User accounts
- `session` - User sessions
- `oauth_states` - OAuth tokens
- `forum_categories`, `forum_threads`, `forum_posts`, `reactions` - Forum data
- `sponsorship_proposals` - Proposal documents (user-generated)
- `contact_submissions` - Contact form submissions (user data)

### How to Synchronize

#### Method 1: Admin API Endpoint (Production)
1. Log in to production as admin (`streamingartistagency_15789`)
2. Navigate to: `https://inthepocketlive.com/api/admin/sync-all-dev-to-prod`
3. Review the JSON response showing sync results:
   ```json
   {
     "success": true,
     "summary": {
       "totalTables": 13,
       "successfulTables": 13,
       "totalRowsCopied": 150
     },
     "results": [...]
   }
   ```

#### Method 2: Command Line Script
```bash
tsx scripts/sync-to-production.ts --force
```

The `--force` flag is required as a safety confirmation.

### Sync Process Details
1. Validates both `DEV_DATABASE_URL` and `PROD_DATABASE_URL` are set and different
2. Connects to both databases
3. For each content table (in dependency order):
   - Truncates production table (CASCADE to handle foreign keys)
   - Copies all rows from development to production
4. Returns detailed summary with row counts per table
5. Closes connections safely

### Safety Features
- ✅ **Admin-only access** - API endpoint requires admin authentication
- ✅ **Explicit confirmation** - CLI requires `--force` flag
- ✅ **User data protection** - Never touches user accounts, sessions, or forum posts
- ✅ **Environment validation** - Ensures URLs exist and are different
- ✅ **Detailed logging** - Full visibility into sync operations
- ✅ **Dependency ordering** - Tables synced in correct order to respect foreign keys

### File Locations
- **Configuration:** `server/config/database.ts` - Database URL resolution
- **Sync Service:** `server/services/syncService.ts` - Core sync logic
- **CLI Script:** `scripts/sync-to-production.ts` - Command-line interface
- **API Endpoint:** `server/routes.ts` - `/api/admin/sync-all-dev-to-prod`
- **Deployment:** `deploy.sh` - Build and sync automation script
- **Documentation:** `DATABASE_SYNC_GUIDE.md` - Complete sync guide

### Deployment Integration
For automatic sync during deployment, update `.replit` file:
```toml
[deployment]
build = ["sh", "deploy.sh"]
```

The `deploy.sh` script handles:
1. Application build (`npm run build`)
2. Database synchronization (if URLs are configured)

### Important Notes
- ⚠️ **Development is source of truth** - All content changes should be made in dev database
- ⚠️ **Production data is overwritten** - Sync completely replaces production content tables
- ⚠️ **User data stays in production** - No risk of losing user accounts or forum posts
- ⚠️ **Test before syncing** - Always verify dev database content before production sync