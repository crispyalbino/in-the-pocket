# In The Pocket - Complete App Design & Architecture Documentation

## 1. PROJECT OVERVIEW

**App Name:** In The Pocket  
**Domain:** inthepocketlive.com  
**Purpose:** A live drumming show platform featuring world-class drummers, industry professionals, educators, and community engagement  
**Target Audience:** Drummers, percussion enthusiasts, music industry professionals, casual viewers  
**Primary Theme:** Dark mode (neon accents), modern media platform aesthetic

---

## 2. CORE TECHNOLOGY STACK

### Frontend
- **Framework:** React 18 with TypeScript
- **Build Tool:** Vite (dev server + bundler)
- **Routing:** Wouter (lightweight client-side routing)
- **State Management:** TanStack Query v5 (server state), React Hook Form (local form state)
- **Styling:** Tailwind CSS, shadcn/ui components, custom CSS variables
- **Typography:** Bebas Neue (headlines), Inter (body text)
- **Icons:** lucide-react (primary), react-icons (social logos)
- **Forms:** React Hook Form + Zod validation
- **HTTP Client:** Custom `apiRequest` utility with automatic JSON parsing

### Backend
- **Server:** Express.js with TypeScript
- **Database:** PostgreSQL (Neon serverless backend)
- **ORM:** Drizzle ORM with automatic migrations
- **Validation:** Zod schemas with drizzle-zod integration
- **Authentication:** Discord OAuth 2.0 + express-session
- **Session Storage:** connect-pg-simple (PostgreSQL-backed sessions)
- **API Design:** RESTful with standardized error handling

### DevOps & Deployment
- **Hosting:** Replit
- **Domain:** Custom domain pointing to inthepocketlive.com
- **SSL/TLS:** Automatic (via Replit)
- **Environment:** Node.js with Nix package management

---

## 3. FRONTEND ARCHITECTURE

### Page Structure & Routes

```
/                          → Home (landing page, featured content)
/watch                     → Live Stream page (main broadcast view)
/episodes                  → Episodes list/archive (all episodes)
/episodes/:slug            → Episode detail page (single episode with hosts/guests)
/highlights                → Highlights/clips page
/hosts                     → All hosts profile listing
/guests                    → All guests profile listing
/guests/:slug              → Guest detail page (bio, endorsements, links, related episodes)
/dorothea-streams          → Dorothea Taylor's personal stream page
/jaime-streams             → Jaime Oliver's personal stream page
/darren-streams            → Darren Drake's personal stream page
/schedule                  → Upcoming shows & events
/sponsors                  → Sponsorships page (current sponsors by tier)
/contact                   → Contact form (general inquiries, bookings, sponsorship)
/board                     → Message board (community forum, Discord-linked)
/about                     → About the show
/press                     → Press kit & media information
/privacy                   → Privacy policy
/terms                     → Terms of service
/admin/setup               → Initial admin setup (when no admin exists)
/admin/dashboard           → Admin analytics dashboard (traffic metrics)
/admin/sponsorship-builder → Sponsorship proposal creation tool
/404                       → Not found page
/500                       → Server error page
```

### Component Organization

```
client/src/
├── pages/                 # Full page components (one per route)
├── components/
│   ├── ui/               # shadcn/ui primitives (Button, Card, Input, etc.)
│   ├── Header.tsx        # Navigation header (appears on all pages)
│   ├── Footer.tsx        # Footer (appears on all pages)
│   ├── EpisodeCard.tsx   # Episode grid card component
│   ├── VideoCard.tsx     # Generic video card component
│   ├── SponsorCard.tsx   # Sponsor tier card
│   ├── PageMeta.tsx      # SEO meta tags component
│   └── ...other components
├── lib/
│   ├── queryClient.ts    # TanStack Query configuration & apiRequest utility
│   ├── endorsements.ts   # External endorsement links
│   └── ...utilities
├── hooks/
│   └── use-toast.ts      # Toast notification hook
├── App.tsx               # Main app component with routing
└── main.tsx              # Entry point
```

### Design System

#### Color Palette (HSL Variables)
```css
--primary: 60 100% 48%           /* Neon yellow/lime */
--primary-foreground: 0 0% 0%    /* Black text on primary */
--secondary: 240 4% 20%          /* Dark gray */
--accent: 210 100% 50%           /* Electric blue */
--destructive: 0 84% 60%         /* Red for errors */
--background: 0 0% 8%            /* Very dark background */
--foreground: 0 0% 95%           /* Off-white text */
--card: 240 13% 14%              /* Slightly lighter card background */
--muted: 240 5% 30%              /* Muted gray for secondary text */
```

#### Spacing Scale
- Small: 0.5rem (8px)
- Medium: 1rem (16px)
- Large: 2rem (32px)
- Extra Large: 4rem (64px)

#### Typography
- **Headlines:** Bebas Neue, font-weight: 700, tracking: wider
- **Body:** Inter, font-weight: 400-600
- **Sizes:** 
  - Display/Hero: 3.5rem-5rem
  - H1: 2.25rem
  - H2: 1.875rem
  - Body: 1rem
  - Small: 0.875rem
  - Tiny: 0.75rem

#### Component Patterns
- **Cards:** Use shadcn `<Card>` component with `hover-elevate` effect on hover
- **Buttons:** Use shadcn `<Button>` with automatic hover/active states (no custom CSS)
- **Forms:** Use `<Form>` from react-hook-form with Zod validation
- **Loading States:** Show skeleton loaders or spinner while data loads
- **Lazy Loading:** Images use `loading="lazy"` and `decoding="async"`

---

## 4. BACKEND ARCHITECTURE

### Express Server Structure

```
server/
├── index.ts              # Main Express app setup, middleware, security headers
├── routes.ts             # All API endpoint definitions
├── storage.ts            # IStorage interface + DatabaseStorage implementation
├── db.ts                 # Drizzle ORM database client
├── middleware/
│   ├── adminAuth.ts      # requireAdmin middleware for protected routes
│   └── ...other middleware
├── youtube.ts            # YouTube API integration (oauth, live status, videos)
├── twilio.ts             # Twilio integration (if needed)
└── ...other services
```

### Request/Response Flow
1. Client calls `apiRequest(url, options)` from frontend
2. Request hits Express route with middleware chain
3. Authentication/Authorization checks via `requireAdmin` middleware
4. Route handler validates input with Zod schema
5. Storage interface methods query database via Drizzle ORM
6. Response returned as JSON with consistent error handling

### Error Handling
- All routes wrap in try-catch blocks
- Validation errors return 400 with error details
- Auth errors return 401
- Permission errors return 403
- Not found errors return 404
- Server errors return 500 with generic message

---

## 5. DATABASE SCHEMA

### Core Tables

#### `users` - Discord OAuth Authentication
```sql
id (serial, PK)
discordId (text, unique)
name (text)
avatar (text, URL to avatar image)
role (text) - 'ADMIN' | 'MOD' | 'USER'
createdAt (timestamp)
```

#### `people` - Hosts & Guests Profiles
```sql
id (serial, PK)
role (text) - 'HOST' | 'GUEST'
name (text)
slug (text, unique, URL-safe identifier)
bio (text)
photo (text, URL to profile image)
endorsements (json array) - Endorsed product brands
links (json object) - {drumeo, youtube, tiktok, instagram, website}
instrument (text) - Type of instrument (drums, bass, etc.)
order (integer) - Sort order for display
```

#### `episodes` - Show Episodes/Videos
```sql
id (serial, PK)
slug (text, unique)
title (text)
description (text)
publishedAt (timestamp)
videoUrl (text)
videoId (text, unique) - YouTube video ID
platform (text) - 'youtube' | 'tiktok' | etc.
duration (integer) - Duration in seconds
thumbnail (text, URL)
thumbnails (json) - {primary, fallback, poster} URLs
viewCount (integer) - YouTube view count
season (integer)
episodeNumber (integer)
tags (json array) - Content tags
isFeatured (boolean)
createdAt (timestamp)
```

#### `highlights` - Clips/Highlights
```sql
id (serial, PK)
title (text)
videoUrl (text)
videoId (text, unique)
platform (text)
publishedAt (timestamp)
thumbnail (text, URL)
thumbnails (json) - {primary, fallback, poster}
viewCount (integer)
duration (integer)
isPinned (boolean)
createdAt (timestamp)
```

#### `sponsors` - Active Sponsors
```sql
id (serial, PK)
name (text)
logo (text, URL)
url (text, sponsor website)
tier (text) - 'bronze' | 'silver' | 'gold' | 'title'
blurb (text) - Short description
active (boolean)
metrics (json) - {views, engagement, reach}
order (integer) - Sort order
createdAt (timestamp)
```

#### `showEvents` - Schedule/Upcoming Shows
```sql
id (serial, PK)
title (text)
startAt (timestamp)
endAt (timestamp)
description (text)
status (text) - 'SCHEDULED' | 'CANCELLED' | 'COMPLETED'
createdAt (timestamp)
```

#### `contactSubmissions` - Contact Form Submissions
```sql
id (serial, PK)
type (text) - 'general' | 'booking' | 'sponsorship' | 'press'
name (text)
email (text)
subject (text)
message (text)
meta (json) - Additional metadata
createdAt (timestamp)
```

#### `settings` - Configuration Key-Value Store
```sql
key (text, PK) - Setting identifier
value (json) - Setting value (any type)
updatedAt (timestamp)
```

#### `analyticsMetrics` - Traffic & Analytics Data
```sql
id (serial, PK)
platform (text) - 'website' | 'tiktok' | 'instagram' | 'youtube' | 'discord' | 'facebook'
metric (text) - 'views' | 'followers' | 'engagement' | 'reach'
value (integer) - Metric value
date (timestamp)
accountType (text) - 'show' | 'host' | specific host name
```

#### `sponsorshipProposals` - Generated Sponsorship Proposals
```sql
id (serial, PK)
title (text)
companyName (text)
companyLogo (text, URL)
contactEmail (text)
tier (text)
status (text) - 'draft' | 'sent' | 'accepted' | 'rejected'
metrics (json) - {website, tiktok, instagram, youtube, discord, facebook, totalReach}
proposalData (json) - Full proposal details
createdBy (integer, FK to users.id)
createdAt (timestamp)
updatedAt (timestamp)
```

#### `forumCategories` - Forum Sections
```sql
id (serial, PK)
slug (text, unique)
title (text)
description (text)
order (integer)
```

#### `forumThreads` - Forum Discussion Threads
```sql
id (serial, PK)
categoryId (integer, FK)
authorId (integer, FK to users.id)
title (text)
content (text)
isLocked (boolean)
isPinned (boolean)
createdAt (timestamp)
updatedAt (timestamp)
```

#### `forumPosts` - Forum Replies
```sql
id (serial, PK)
threadId (integer, FK)
authorId (integer, FK to users.id)
content (text)
createdAt (timestamp)
updatedAt (timestamp)
```

#### `reactions` - Forum Post Reactions
```sql
id (serial, PK)
postId (integer, FK)
userId (integer, FK)
type (text) - 'like' | 'helpful' | etc.
```

#### Junction Tables (Many-to-Many)
- `episodeHosts` - Links episodes to host people
- `episodeGuests` - Links episodes to guest people
- `eventGuests` - Links events to guest people

---

## 6. API ENDPOINTS

### Episodes & Videos
- `GET /api/episodes` - Get all episodes (supports filters: featured, season, limit)
- `GET /api/episodes/:slug` - Get single episode with hosts/guests
- `POST /api/episodes` - Create episode (admin only)

### Highlights/Clips
- `GET /api/highlights` - Get all highlights (supports filters: isPinned, limit)
- `POST /api/highlights` - Create highlight (admin only)

### People (Hosts & Guests)
- `GET /api/people` - Get all people (supports filter: role)
- `GET /api/people/:slug` - Get single person profile
- `POST /api/people` - Create person (admin only)

### Sponsors
- `GET /api/sponsors` - Get all sponsors (supports filter: active)
- `POST /api/sponsors` - Create sponsor (admin only)

### Schedule/Events
- `GET /api/schedule` - Get upcoming/all events
- `POST /api/schedule` - Create event (admin only)

### Contact
- `POST /api/contact` - Submit contact form

### Settings
- `GET /api/settings` - Get all settings
- `GET /api/settings/:key` - Get specific setting
- `POST /api/settings/:key` - Update setting (admin only)

### Forum
- `GET /api/forum/categories` - List all forum categories
- `GET /api/forum/categories/:slug` - Get category with threads
- `POST /api/forum/threads` - Create thread (authenticated)
- `GET /api/forum/threads/:id` - Get thread with posts
- `POST /api/forum/posts` - Create post/reply (authenticated)

### Authentication
- `GET /api/auth/discord/login` - Initiate Discord OAuth
- `GET /api/auth/discord/callback` - Discord OAuth callback
- `POST /api/auth/logout` - Logout (clear session)
- `GET /api/auth/me` - Get current user profile

### Admin Analytics & Sponsorships
- `GET /api/admin/analytics` - Get combined platform analytics
- `POST /api/admin/record-metric` - Record single metric
- `GET /api/admin/sponsorship-proposals` - List proposals (supports filter: status)
- `POST /api/admin/sponsorship-proposals` - Create new proposal
- `PATCH /api/admin/sponsorship-proposals/:id` - Update proposal

### YouTube Integration
- `GET /api/live` - Get live stream status
- `GET /api/youtube/videos` - Get YouTube videos
- `GET /api/youtube/channel` - Get YouTube channel info
- `GET /api/youtube/oauth/status` - Check OAuth status (admin)
- `GET /api/youtube/oauth/authorize` - Start OAuth flow (admin)
- `GET /api/youtube/oauth/callback` - OAuth callback

### SEO & Meta
- `GET /sitemap.xml` - XML sitemap (auto-generated)
- `GET /robots.txt` - Robots.txt

---

## 7. ADMIN PORTAL FEATURES

### Analytics Dashboard (`/admin/dashboard`)
**Purpose:** Real-time traffic overview across all platforms

**Metrics Displayed:**
- Total Combined Reach (all platforms aggregated)
- Website (inthepocketlive.com): Views, bounce rate
- TikTok (all host accounts): Views, followers, engagement %
- Instagram (show + all hosts): Reach, followers, engagement %
- YouTube (show + all hosts): Views, subscribers, engagement %
- Discord: Members, active monthly, engagement %
- Facebook (show page, crispyalbino page, all hosts): Reach, followers, engagement %
- Search Engines: Organic traffic, CTR

**UI Layout:**
- Header with title "Admin Dashboard"
- Summary stat cards (4 cards per row on desktop, responsive on mobile)
- Platform breakdown section (3 cards per row, hover effects)
- Action buttons: "Create Sponsorship Proposal", "Export Metrics"

### Sponsorship Proposal Builder (`/admin/sponsorship-builder`)
**Purpose:** Generate custom sponsorship packages with combined metrics

**Features:**
1. **Company Info Section**
   - Company name input
   - Contact email input
   - Logo upload area (currently placeholder, upload to hosting service)

2. **Sponsorship Tier Selection**
   - Toggle buttons: Bronze, Silver, Gold, Title
   - Visual distinction for selected tier

3. **Metrics Selection**
   - 6 platform checkboxes (all enabled by default):
     - Website
     - TikTok
     - Instagram
     - YouTube
     - Discord
     - Facebook
   - Each checkbox shows current metric value
   - User can toggle platforms on/off

4. **Live Preview Panel**
   - Company name display
   - Selected tier badge
   - Total combined reach (live calculation)
   - List of included platforms
   - "Generate Proposal" button
   - "Preview" button

5. **Proposal Generation**
   - Creates database record with:
     - Company info (name, email, logo)
     - Sponsorship tier
     - Selected platforms & aggregated metrics
     - Total reach
     - Show info (name, description, host list)
     - Timestamp and creator info
   - Status: 'draft' by default
   - Toast notification on success/error

---

## 8. KEY FEATURES & IMPLEMENTATIONS

### SEO Optimization
✅ Implemented
- Canonical URLs (all pointing to inthepocketlive.com)
- Open Graph tags (og:title, og:description, og:image, og:url)
- Twitter Card tags (twitter:card, twitter:creator, twitter:site)
- JSON-LD structured data (VideoObject, Event, Organization, Breadcrumb, Person schemas)
- Meta descriptions for all pages
- Robots.txt (allows all except /api/*, /admin/*)
- Sitemap.xml (auto-generated with episodes & guests)
- Theme detection meta tags
- Mobile app capabilities

### Performance Optimization
✅ Implemented
- Lazy loading on images (loading="lazy", decoding="async")
- HTTP caching headers:
  - Static assets: 7 days immutable cache
  - API responses: 5 minutes with 24-hour stale fallback
  - Sitemap/robots: 24 hours
- DNS prefetch for YouTube, Google Fonts, external services
- Image thumbnail fallbacks (maxresdefault → hqdefault)
- Efficient YouTube integration with 30-minute caching

### Security
✅ Implemented
- Content Security Policy (CSP) with strict production rules
- X-Frame-Options: DENY (clickjacking protection)
- X-Content-Type-Options: nosniff (MIME sniffing prevention)
- Referrer-Policy: strict-origin-when-cross-origin
- Permissions Policy (disables camera, microphone, geolocation)
- HSTS header in production
- Admin authentication middleware
- Session management with PostgreSQL storage
- Discord OAuth 2.0 integration

### Dark Mode
✅ Implemented
- Dark mode as default/primary theme
- Applied via `dark` class on document element
- HSL color variables in :root and .dark CSS
- All visual elements have explicit light/dark variants

### Form Validation
✅ Implemented
- Zod schema validation on backend
- React Hook Form on frontend with zodResolver
- Real-time form validation errors
- Type-safe form data

### Live Streaming Support
✅ Implemented
- YouTube live stream detection
- Multi-platform support (YouTube, TikTok, etc.)
- Restream video embed support
- OAuth integration for YouTube API access

### Community Features
✅ Implemented (Partial)
- Discord OAuth authentication
- Forum system (categories, threads, posts)
- Reactions on forum posts
- Thread locking/pinning
- User roles (ADMIN, MOD, USER)

---

## 9. DATA FLOW & EXAMPLES

### Creating a Sponsorship Proposal (Example Flow)
1. **Admin accesses** `/admin/sponsorship-builder`
2. **Admin fills form:**
   - Company: "Zildjian Cymbals"
   - Email: "partnerships@zildjian.com"
   - Tier: "gold"
   - Selects: Website, YouTube, TikTok (unchecks others)
3. **Frontend calculates** Total Reach = 125K + 234K + 567K = 926K
4. **Frontend sends POST** to `/api/admin/sponsorship-proposals`:
   ```json
   {
     "title": "Zildjian Cymbals Sponsorship Proposal",
     "companyName": "Zildjian Cymbals",
     "contactEmail": "partnerships@zildjian.com",
     "tier": "gold",
     "status": "draft",
     "metrics": {
       "website": 125430,
       "youtube": 234560,
       "tiktok": 567890,
       "totalReach": 927880
     },
     "proposalData": {
       "showName": "In The Pocket",
       "hosts": ["Dorothea Taylor", "Jaime Oliver", "Darren Drake"],
       "selectedMetrics": {...}
     }
   }
   ```
5. **Backend validates** with `requireAdmin` middleware
6. **Storage creates** database record
7. **Response** returns proposal object with ID
8. **Toast notification** confirms success

---

## 10. CURRENT LIMITATIONS & TODO

### ⚠️ Known Issues
- TypeScript error in SponsorshipBuilder.tsx (apiRequest signature mismatch - needs fix)
- Logo upload is UI placeholder (no actual upload handler)
- Analytics currently returns mock data (no real data integration yet)

### 📋 Not Yet Implemented
- [ ] PDF proposal generation/export
- [ ] Email sending for proposals
- [ ] Image upload to CDN/storage service
- [ ] Real analytics data integration
- [ ] Proposal status tracking UI
- [ ] Analytics data manual import/API sources
- [ ] Email notifications to sponsors
- [ ] Social media metrics auto-sync
- [ ] Advanced search/filtering in proposal history
- [ ] Proposal templates
- [ ] Rate limiting on API endpoints
- [ ] Request logging/audit trails

### 🔄 Partial Implementation
- [ ] Analytics (structure exists, needs real data sources)
- [ ] Sponsorship proposals (create works, needs full CRUD UI and export)
- [ ] Forum (backend complete, frontend partial)

---

## 11. STYLING & THEMING

### Tailwind CSS Configuration
- Dark mode enabled via class strategy
- Custom colors from HSL variables
- Responsive breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px), 2xl (1536px)
- Custom utility classes:
  - `hover-elevate`: Subtle elevation on hover
  - `active-elevate-2`: More dramatic elevation on active/press

### Component Guidelines
- **Cards:** Always use `<Card>` component, never style divs as cards
- **Buttons:** Always use `<Button>` component with standard sizes (default, sm, lg, icon)
- **Forms:** Use `<Form>` wrapper from react-hook-form
- **Layouts:** Use Tailwind flex/grid utilities, never manual positioning
- **Borders:** Keep border-radius small (rounded-md) unless creating circles/pills
- **Spacing:** Use consistent Tailwind spacing scale (px-4, py-6, gap-4, etc.)

---

## 12. ENVIRONMENT VARIABLES & SECRETS

### Required Environment Variables
```
DATABASE_URL=postgresql://...        # PostgreSQL connection string
DISCORD_CLIENT_ID=...                # Discord OAuth app ID
DISCORD_CLIENT_SECRET=...            # Discord OAuth secret
SESSION_SECRET=...                   # Session encryption key
YOUTUBE_API_KEY=...                  # YouTube Data API key (optional for non-OAuth)
NODE_ENV=production|development
```

### Current External Integrations
- Discord OAuth for authentication
- YouTube API v3 for video metadata
- Neon PostgreSQL for data persistence
- Replit hosting platform

---

## 13. DEPLOYMENT & HOSTING

**Current Host:** Replit
**Domain:** inthepocketlive.com (custom domain)
**Deployment Type:** Automatic (git push triggers rebuild)
**SSL:** Automatic via Replit

### Production Considerations
- HSTS header enabled (max-age: 1 year)
- CSP strict mode (no unsafe-eval in production)
- Environment variables secured via Replit secrets
- Database backups via Neon
- Rate limiting recommended (not yet implemented)

---

## 14. TESTING & QUALITY ASSURANCE

### Data Test IDs (for automation)
All interactive elements include `data-testid` attributes following pattern:
- Interactive: `{action}-{target}` (e.g., `button-submit`, `input-email`)
- Display: `{type}-{content}` (e.g., `text-username`, `card-episode-${id}`)
- Lists: `{type}-{description}-{id}` (e.g., `row-user-${userId}`)

---

## 15. NEXT STEPS FOR DEVELOPMENT

### High Priority
1. Fix TypeScript error in SponsorshipBuilder.tsx
2. Implement database migrations for new tables (analyticsMetrics, sponsorshipProposals)
3. Create image upload handler for logos
4. Implement PDF generation for proposals
5. Add real analytics data sources/API integrations

### Medium Priority
1. Build sponsorship proposal management UI (list, view, edit, send)
2. Add email notification system
3. Implement social media metrics sync
4. Create analytics dashboard with real data

### Low Priority
1. Advanced proposal templates
2. Rate limiting & request logging
3. Audit trails for proposals
4. Advanced analytics visualizations

---

## 16. FILE STRUCTURE REFERENCE

```
in-the-pocket/
├── client/
│   ├── src/
│   │   ├── pages/              # Full page components (23 pages)
│   │   ├── components/
│   │   │   ├── ui/            # shadcn/ui components
│   │   │   ├── Header.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── EpisodeCard.tsx
│   │   │   ├── VideoCard.tsx
│   │   │   ├── SponsorCard.tsx
│   │   │   └── PageMeta.tsx
│   │   ├── lib/
│   │   │   ├── queryClient.ts
│   │   │   └── endorsements.ts
│   │   ├── hooks/
│   │   │   └── use-toast.ts
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css           # Global styles & color variables
│   └── index.html              # HTML entry point with SEO meta
├── server/
│   ├── index.ts                # Express app setup & middleware
│   ├── routes.ts               # All API endpoints (1600+ lines)
│   ├── storage.ts              # IStorage interface & DatabaseStorage
│   ├── db.ts                   # Drizzle ORM client
│   ├── middleware/
│   │   └── adminAuth.ts
│   ├── youtube.ts              # YouTube API integration
│   └── vite.ts                 # Vite dev server setup
├── shared/
│   └── schema.ts               # Zod + Drizzle schemas, database tables
├── package.json                # Dependencies & scripts
├── vite.config.ts              # Vite configuration
├── tsconfig.json               # TypeScript configuration
├── tailwind.config.ts          # Tailwind CSS configuration
├── index.css                   # Global styles
└── drizzle.config.ts           # Drizzle ORM configuration
```

---

## 17. KEY CODE PATTERNS

### Making an API Request
```typescript
import { useQuery } from "@tanstack/react-query";

const { data, isLoading, error } = useQuery({
  queryKey: ['/api/episodes'],
});
```

### Creating Data
```typescript
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

const mutation = useMutation({
  mutationFn: (data) => 
    apiRequest("/api/episodes", { method: "POST", body: JSON.stringify(data) }),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['/api/episodes'] });
  },
});
```

### Form Validation
```typescript
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertEpisodeSchema } from "@shared/schema";

const form = useForm({
  resolver: zodResolver(insertEpisodeSchema),
  defaultValues: { title: "", description: "" },
});
```

### Backend Route
```typescript
app.get("/api/episodes/:slug", async (req, res) => {
  try {
    const episode = await storage.getEpisodeBySlug(req.params.slug);
    if (!episode) return res.status(404).json({ error: "Not found" });
    res.json(episode);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});
```

---

## 18. CONTACT & RESOURCES

**Project:** In The Pocket - Live Drumming Show Platform
**Domain:** inthepocketlive.com
**Repository:** Hosted on Replit
**Last Updated:** November 2025

---

**This documentation serves as a complete reference for understanding, extending, and maintaining the In The Pocket application. Share this with ChatGPT or any developer for seamless handoff and development continuity.**
