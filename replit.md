# In The Pocket - Live Drumming Show Platform

## Overview

In The Pocket is a web application for a weekly live drumming show featuring world-class drummers, industry professionals, and educators. The platform serves as a centralized hub for live streams, episode archives, highlights, guest profiles, show scheduling, and community engagement through a forum/message board.

The application is built as a modern full-stack web application with a React frontend and Express backend, using PostgreSQL for data persistence. It features a dark-themed, music-forward design with neon accents inspired by modern media platforms like Spotify and Netflix.

**Show Hosts:**
- **Dorothea Taylor** (@taylor.dorothea) - Award-winning drummer and Drumeo educator
- **Jaime Gehly** (@drummersdiary / @drummers_diary) - Creator of Drummer's Diary
- **Darren Cohen** (@nevertoooldtodrum) - "Never too old to drum" advocate

**Show Schedule:** Every Monday on TikTok at 5pm PT / 8pm ET

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

### November 14, 2025 - Production Deployment Issues Resolved
- **Root Cause**: Production database contained old/deleted YouTube videos with broken thumbnail URLs (all returning 404)
  - Development database had working videos with valid thumbnails
  - Issue caused all episode/highlight thumbnails to show as grey boxes on production site
- **Database Schema Updates**: Added `thumbnails` JSON column to episodes and highlights tables
  - Structure: `{ primary: string, fallback: string, poster?: string }`
  - Enables high-quality YouTube thumbnails (maxresdefault 1280x720)
  - Automatic fallback to hqdefault (480x360) if primary fails
- **Backend Fix**: Modified `enrichVideoWithThumbnail()` to preserve database thumbnails instead of regenerating them
- **Data Synchronization**: Created `/api/admin/sync-all-dev-to-prod` endpoint
  - Replaces all production episodes, highlights, and sponsors with development data
  - Requires ADMIN_TOKEN authentication
  - Use when development has correct data that needs to be deployed to production
- **Host Links Fixed**: Corrected YouTube channel links in production
  - Dorothea Taylor: @dtdrummerlady (was @dorotheadrums)
  - Darren Cohen: @learningthedrumsat48 (was @nevertoooldtodrum)
  - Jaime Gehly: @drummersdiary (correct)
- **Critical Lesson**: Replit creates separate databases for development and production
  - Environment variable DEV_DATABASE_URL required for dev-to-prod data syncing
  - Schema changes must be deployed to both databases
  - Data in development does not automatically sync to production

### November 13, 2025 - YouTube Quota Optimization & Production Seeding
- **Optimized YouTube API Usage**: Reduced quota consumption by 99%
  - Live status checking only occurs on Mondays between 4:00pm-7:00pm PT
  - Covers full stream duration (early starts through 6:30pm+ streams)
  - Uses Pacific Time detection that works for viewers in any timezone
  - Frontend query disabled outside show window to preserve quota
- **Production Database Seeding**: Created admin endpoint for production setup
  - POST `/api/admin/seed-hosts` - Adds 3 host profiles to production database
  - Idempotent (safe to run multiple times)
  - Requires ADMIN_TOKEN for security
  - Includes full host data (bio, photo, endorsements, social links)

### November 13, 2025 - Bug Fixes and Type Safety Improvements
- **Backend Type Safety**: Fixed 8 TypeScript LSP errors in server/routes.ts
  - Episode/Person/Sponsor creation: Added type assertions (as InsertEpisode, etc.) to bridge Zod parse output with Drizzle ORM insert types
  - YouTube thumbnail helper: Fixed imports to use getYouTubeClient from server/services/youtubeAuth.ts
  - Function scope: Moved findWorkingThumbnail outside route handler to comply with strict mode
  - Sitemap generation: Added proper 'in' operator checks for optional lastmod property
- **Frontend Null Safety**: Fixed null/undefined handling issues
  - AdminStreams: Added Array.isArray guard before hosts iteration (defensive but harmless)
  - Episodes page: Fixed season filter to properly exclude null-season episodes when filtering by specific season
- **Validation Strategy**: Removed risky post-Zod data coercions; now trusting schema validation completely
  - No runtime data mutation after validation
  - Type assertions used only to align Zod and Drizzle type systems

### November 13, 2025 - YouTube OAuth & Video Refresh System
- **YouTube OAuth Authentication**: Implemented OAuth2 for secure YouTube API access
  - Created `YouTubeAuthService` for token management and refresh logic
  - OAuth callback route at `/api/youtube/oauth/callback`
  - Admin-protected authorization endpoint (requires `ADMIN_TOKEN`)
  - Tokens stored securely in database `settings` table as JSON
  - Automatic token refresh when expired
- **Video Refresh Endpoint**: Manual and scheduled video syncing from YouTube
  - API endpoint: `/api/cron/refresh-youtube` (GET request)
  - Imports up to 50 latest videos from channel
  - Maintains episode metadata, thumbnails, and descriptions
  - **Production Setup**: Use Replit Scheduled Deployments to call endpoint every 6 hours
    - Script provided: `scripts/refresh-youtube.sh`
    - Recommended schedule: "Every 6 hours" to respect YouTube API quota
    - Run command: `bash scripts/refresh-youtube.sh`
- **Fixed Thumbnail System**: Direct YouTube URL generation with quality fallback
  - Primary: `maxresdefault` (1280x720)
  - Fallback: `hqdefault` (480x360)
  - Final fallback: `mqdefault` (320x180)
  - No API calls required for thumbnail display

### November 11, 2025 - Multi-Platform Live Streaming & API Optimization
- **Restream Integration**: Added support for Restream video embeds alongside YouTube
  - Set `RESTREAM_EMBED_URL` environment variable to enable Restream player
  - Restream iframe automatically shows offline/live state
  - Perfect for streaming outside Monday show hours
- **YouTube API Optimization**: Implemented 30-minute caching to conserve quota
  - Changed from time-window skipping to global 30-minute cache intervals
  - Frontend polls every 30 seconds, backend caches for 30 minutes
  - Dramatically reduces API calls while maintaining fresh live status
- **Upgraded Thumbnails**: Changed from `hqdefault` to `maxresdefault` for high-quality video thumbnails
- **Live Stream Display**: Main page now shows live streams when active
  - Supports both YouTube and Restream platforms
  - When live: Shows embedded stream with title and viewer count
  - When not live: Shows countdown timer to next show
  - LiveBadge reflects real-time status
  - Seamless transitions between states

### November 11, 2025 - Removed TikTok Replay Archive Feature
- **Removed**: TikTok live stream replay archive feature due to technical limitations
  - TikTok does not support embedding live streams or live replays on external websites
  - Live replays cannot be used because of copyright restrictions (cover songs >1 minute cannot be posted on TikTok)
- **Kept for future use**: Three stream pages (`/dorothea-streams`, `/jaime-streams`, `/darren-streams`)
  - Currently show placeholder messages
  - Hidden from navigation
  - Will be repurposed for live stream embeds using multi-platform streaming approach (OBS → TikTok + Custom Media Server → HLS → Website)
- **Database**: Removed `host_streams` table and related schema
- **Removed**: Admin panel at `/admin/streams`

## System Architecture

### Frontend Architecture

**Framework & Tooling:**
- React 18 with TypeScript for type safety and developer experience
- Vite as the build tool and development server for fast hot module replacement
- Wouter for lightweight client-side routing instead of React Router
- TanStack Query (React Query) for server state management and data fetching
- React Hook Form with Zod for form validation

**UI & Styling:**
- Tailwind CSS for utility-first styling with custom design tokens
- shadcn/ui component library (New York variant) for consistent, accessible UI components
- Custom CSS variables system for theming (light/dark mode support)
- Typography system: Bebas Neue for display/headlines, Inter for body text
- Color system based on HSL values with dark mode as primary theme

**Component Structure:**
- Page components in `client/src/pages/` for each route
- Reusable UI components in `client/src/components/`
- shadcn/ui primitives in `client/src/components/ui/`
- Custom design components (EpisodeCard, GuestCard, VideoCard, etc.)

**State Management:**
- Server state managed through TanStack Query with custom query client
- API requests handled through centralized `apiRequest` utility
- Form state managed locally with React Hook Form

### Backend Architecture

**Server Framework:**
- Express.js for HTTP server and API routing
- TypeScript for type safety across the stack
- Custom middleware for request logging and JSON parsing

**API Design:**
- RESTful API endpoints organized by resource type
- Route registration pattern in `server/routes.ts`
- Validation using Zod schemas from shared schema definitions
- Consistent error handling and response formatting

**Business Logic Layer:**
- Storage abstraction interface (`IStorage`) for data operations
- Implementation in `server/storage.ts` using Drizzle ORM
- Separation of concerns: routes handle HTTP, storage handles data

### Data Storage

**Database:**
- PostgreSQL as the primary database (via Neon serverless)
- Drizzle ORM for type-safe database queries and schema management
- Connection pooling through @neondatabase/serverless with WebSocket support

**Schema Design:**
- Users table for Discord OAuth authentication with role-based access
- People table for hosts and guests with social links and bio information
- Episodes table with video metadata, season/episode tracking
- Highlights table for featured video clips
- Sponsors table with tier-based sponsorship levels
- Show events table for scheduling upcoming shows
- Forum system: categories, threads, posts, and reactions
- Junction tables for many-to-many relationships (episode hosts/guests, event guests)

**Migrations:**
- Schema definitions in `shared/schema.ts` using Drizzle
- Migration files generated in `migrations/` directory
- Drizzle Kit for schema pushing and migration management

### Authentication & Authorization

**Discord OAuth Integration:**
- Discord.js library for OAuth implementation
- User sessions managed with express-session
- connect-pg-simple for PostgreSQL session storage
- Role-based access control (ADMIN, MOD, USER)
- User profiles stored with Discord ID, name, avatar

**Planned Implementation:**
- Admin panel access restricted by role
- Moderator capabilities for forum management
- Public access for viewing content
- Authentication required for forum participation and contact forms

### External Dependencies

**Third-Party Services:**
- **YouTube Data API v3**: Integrated via Replit connector for real-time live stream detection, video metadata, channel info
- **Discord OAuth**: For user authentication and identity management
- **Neon Database**: Serverless PostgreSQL hosting with WebSocket support
- **Email Service** (planned): nodemailer with SMTP for contact form submissions
- **hCaptcha** (planned): Spam protection for public forms
- **Analytics** (planned): Plausible or Google Analytics

**NPM Packages:**
- **UI/Component Libraries**: @radix-ui/* primitives, class-variance-authority, clsx, cmdk
- **Data Fetching**: @tanstack/react-query for async state management
- **Validation**: zod, @hookform/resolvers, drizzle-zod
- **Date Handling**: date-fns for date formatting and manipulation
- **Icons**: lucide-react, react-icons
- **Build Tools**: esbuild for server bundling, vite for client bundling

**API Integrations:**
- **YouTube Data API v3** (Active):
  - Live stream status checking (30-second polling)
  - Channel video fetching for episode ingestion
  - Concurrent viewer counts and scheduled broadcast detection
  - Service module: `server/youtube.ts` with OAuth token management
  - API endpoints: `/api/live`, `/api/youtube/videos`, `/api/youtube/channel`, `/api/cron/refresh-youtube`
- Modular feed system designed for future TikTok/Instagram integration
- Video embed support for YouTube and TikTok live streams

### Development & Deployment

**Development Workflow:**
- `npm run dev`: Runs development server with tsx for TypeScript execution
- `npm run build`: Builds both client (Vite) and server (esbuild) for production
- `npm run start`: Runs production build
- `npm run db:push`: Pushes schema changes to database

**Environment Configuration:**
- DATABASE_URL for PostgreSQL connection
- Discord OAuth credentials (planned)
- YouTube API key (planned)
- SMTP credentials for email (planned)

**Replit Integration:**
- Custom Vite plugins for Replit development environment
- Runtime error overlay for debugging
- Cartographer plugin for code navigation
- Dev banner for development indicators

**Build Output:**
- Client builds to `dist/public/`
- Server bundles to `dist/index.js`
- Static assets served from Vite in development, Express in production

**Asset Management:**
- Host photos stored in `client/public/assets/hosts/` for static serving (production-safe)
- Hero/banner images imported as ES modules from `client/src/assets/` for bundling
- Database references use public URLs (`/assets/hosts/*.png`) for runtime photo loading
- Generated placeholder images in `attached_assets/generated_images/`