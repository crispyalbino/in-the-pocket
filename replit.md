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
- **Discord OAuth Integration:** Discord.js for OAuth, `express-session` with `connect-pg-simple` for session management.
- **Role-Based Access Control:** ADMIN, MOD, USER roles for controlling access to features like admin panel and forum moderation.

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