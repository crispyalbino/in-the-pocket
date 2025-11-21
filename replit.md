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
- **Database:** PostgreSQL (Neon serverless) with Drizzle ORM.
- **Schema Design:** Tables for Users, People (hosts/guests), Episodes, Highlights, Sponsors, Show Events, Forum (categories, threads, posts, reactions), and junction tables for relationships.
- **Migrations:** Drizzle Kit for schema management.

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

## Development to Production Data Sync

### Overview
The platform includes a special endpoint for syncing data from the development database to the production database. This is particularly useful for syncing sponsors, episodes, and highlights that are curated in development before publishing to production.

### Prerequisites
1. **Admin Access:** You must be logged in as an admin user in the production environment
2. **Environment Variable:** The `DEV_DATABASE_URL` secret must be set in the production environment pointing to the development database connection string

### Sync Endpoint
**Endpoint:** `GET /api/admin/sync-all-dev-to-prod`  
**Authentication:** Requires admin authentication  
**Method:** GET (can be accessed via browser when logged in as admin)

### What It Does
The sync endpoint performs the following operations:
1. Connects to both development database (via `DEV_DATABASE_URL`) and production database (via `DATABASE_URL`)
2. Retrieves all records from development database for:
   - Sponsors
   - Episodes
   - Highlights
3. **Clears all existing data** in production for these tables
4. Inserts the development data into production
5. Returns a JSON response with counts of records replaced

### How to Use

#### Step 1: Set Environment Variables in Production
In the production environment, add the `DEV_DATABASE_URL` secret:
1. Go to Replit Secrets tab
2. Add secret: `DEV_DATABASE_URL` with the value of your development database connection string
3. The development database URL can be found in your development environment's `DATABASE_URL` secret

#### Step 2: Login as Admin in Production
1. Navigate to production URL: `https://inthepocketlive.com/board`
2. Click "Sign In with Discord"
3. Authenticate with Discord account: `streamingartistagency_15789`
4. Verify you see the "Admin" badge and "Admin" button after login

#### Step 3: Run the Sync
1. While logged in as admin, navigate to: `https://inthepocketlive.com/api/admin/sync-all-dev-to-prod`
2. The browser will display a JSON response showing how many records were replaced:
   ```json
   {
     "success": true,
     "replaced": {
       "episodes": 15,
       "highlights": 20,
       "sponsors": 3
     }
   }
   ```

#### Step 4: Verify the Sync
1. Navigate to the production homepage: `https://inthepocketlive.com`
2. Verify that sponsors appear in the footer/sponsor section
3. Check that episodes and highlights are displayed correctly

### Current Development Database Content
As of the latest sync, the development database contains:
- **3 Sponsors:** Drumeo, Streaming Artist Agency, Zildjian
- **Episodes:** Imported from YouTube channel
- **Highlights:** Curated episode highlights

### Important Notes
- ⚠️ **WARNING:** This endpoint **completely replaces** all sponsors, episodes, and highlights in production with development data
- The sync is destructive - all existing production data for these tables is deleted before inserting development data
- Forum data (categories, threads, posts) is NOT affected by this sync
- User accounts and authentication data is NOT affected by this sync
- Always verify development data is correct before syncing to production