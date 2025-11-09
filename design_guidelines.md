# Design Guidelines for "In The Pocket" Live Drumming Show

## Design Approach

**Reference-Based Approach** drawing inspiration from modern media platforms (Spotify, Netflix, YouTube) combined with bold creative aesthetics. The site celebrates live performance energy with a dark, immersive interface punctuated by vibrant accents.

## Core Brand Direction (User-Specified)

- **Theme:** Dark background with neon accents (hi-hat green, snare rim silver)
- **Typography Base:** Inter for body text, bold display font (Bebas Neue or Oswald) for headings
- **Visual Motif:** Subtle animated cymbal groove stroke patterns (use sparingly)
- **Energy:** High-energy, modern, music-forward, professional yet approachable

## Typography System

**Font Stack:**
- Display/Headlines: Bebas Neue (bold, uppercase for major headings)
- Body/UI: Inter (400, 500, 600, 700 weights)

**Hierarchy:**
- Hero Headlines: text-6xl md:text-8xl (Bebas Neue, tracking-tight)
- Section Headers: text-4xl md:text-5xl (Bebas Neue)
- Subsections: text-2xl md:text-3xl (Inter SemiBold)
- Card Titles: text-lg md:text-xl (Inter SemiBold)
- Body Text: text-base (Inter Regular)
- Metadata/Labels: text-sm (Inter Medium, uppercase tracking-wide)

## Spacing & Layout System

**Tailwind Spacing Primitives:** Consistently use 4, 8, 12, 16, 20, 24, 32 units
- Component padding: p-4 to p-8
- Section vertical spacing: py-16 md:py-24 lg:py-32
- Grid gaps: gap-6 md:gap-8
- Container max-width: max-w-7xl
- Content max-width: max-w-6xl

## Page-Specific Layouts

### Home Page (7-8 Sections)

**1. Hero Section (100vh)**
- Full-viewport dramatic hero with background video or animated cymbal pattern overlay
- Large hero image: Live performance shot (drummer mid-action, stage lights, energy)
- Centered content: Logo, tagline "Live drums. Real talk. Weekly."
- Live status badge (pulsing indicator when streaming)
- Countdown timer to next show (large, prominent)
- Dual CTAs: "Watch Live Now" (primary, neon green) + "View Schedule" (secondary, ghost button with blurred background)

**2. Live Status Widget (Auto-height)**
- Horizontal strip showing current stream status
- When live: Large "LIVE NOW" badge, viewer count, join stream CTA
- When offline: Next episode preview with thumbnail

**3. Featured Clips Carousel**
- Full-width carousel with 3-4 visible cards at desktop
- Large video thumbnails (16:9 aspect ratio)
- Overlay: play icon, duration badge, title
- Arrow navigation + drag-to-scroll

**4. Upcoming Shows (3-column grid at desktop)**
- Date/time prominently displayed
- Guest avatars in circular frames
- Episode title and brief description
- "Add to Calendar" micro-interaction

**5. Latest Episodes Grid (3-column)**
- Large thumbnail cards with gradient overlays
- Episode metadata: date, duration, guest names
- Hover state: gentle lift + border glow

**6. Sponsor Strip**
- Horizontal scrolling marquee (infinite loop, slow)
- Grayscale logos that colorize on hover
- "Become a Sponsor" CTA at end

**7. SAA Community Promo**
- 2-column split: Visual (community montage) + Content
- Bold headline, benefit bullets, social platform buttons
- Discord/YouTube/TikTok icons with join CTAs

**8. Newsletter + Footer**
- Email capture with neon accent border focus state
- Social icon row (large, clickable)
- Navigation links, legal, copyright

### /watch (Live Page)

**When Live:**
- Video player: 16:9 responsive embed, full-bleed or contained max-w-5xl
- Live chat sidebar (desktop) or collapsible panel (mobile)
- "Share Live Stream" floating button

**When Offline:**
- Large "Off Air" message with next show countdown
- Latest episode recommendation (large card)
- Schedule preview (next 3 shows)

### /episodes (Index)

**Filter Bar:** Sticky top bar with dropdowns (Season, Guest, Host) + search input
**Grid Layout:** 3-column cards (desktop), 2-column (tablet), 1-column (mobile)
**Card Design:** Thumbnail, title, metadata row (date, duration, guest avatars), platform badges
**Pagination:** Load more button or infinite scroll

### /episodes/[slug] (Detail)

- Video player (prominent, above fold)
- Title + metadata row (date, duration, views)
- Guest profiles section (avatars + names linking to /guests)
- Show notes (markdown formatted, max-w-prose)
- Related episodes carousel
- Social share buttons

### /schedule

- Calendar-style visual representation
- Each event card: Date pill, guest info, description
- ICS download button (prominent)
- Toggle: List view / Calendar grid view

### /sponsors

**Structure:**
- Hero: "Partner with In The Pocket" + key metrics dashboard
- Metrics: 4-column stat grid (views, watch time, engagement, reach)
- Sponsor tiers: 3-column cards (Bronze, Silver, Gold) with deliverables list
- Current sponsors: Logo grid with tier badges
- CTA: "Download Sponsor Kit" (PDF) + "Contact Us"

### /board (Forum)

- Left sidebar: Categories (fixed navigation)
- Main content: Thread list (title, author, reply count, last activity)
- Thread detail: Post cards with avatar, markdown content, reactions row
- Reply editor: Markdown toolbar, image upload, preview toggle

### /admin Panel

- Dark sidebar navigation with section icons
- Dashboard: KPI cards (4-column grid), quick action buttons
- CRUD tables: Data tables with inline editing, search, filters
- Modal forms for add/edit operations

## Component Library

**Cards:**
- Video Card: Thumbnail, play overlay, metadata footer
- Episode Card: Larger variant with guest avatars
- Guest Card: Portrait (circular), name, bio snippet, episode count
- Sponsor Card: Logo, tier badge, description

**Navigation:**
- Top nav: Logo left, links center, CTA right
- Mobile: Hamburger menu with slide-out drawer
- Sticky on scroll with background blur

**Buttons:**
- Primary: Neon green fill, black text, rounded-lg
- Secondary: Border only (neon green), hover fill
- Ghost: Transparent with blur background (for hero overlays)
- Icon buttons: Circular, minimal

**Badges:**
- Live indicator: Pulsing red dot + "LIVE" text
- Platform badges: YouTube/TikTok icons, small pills
- Tier badges: Color-coded for sponsor levels

**Forms:**
- Input fields: Dark background, neon border on focus
- Textareas: Markdown editor with preview
- Dropdowns: Custom styled with search capability
- Captcha: Integrated inline, not popup

## Images

**Hero Image:** Full-width live performance shot - drummer in action with stage lighting, high energy, motion blur acceptable to convey movement. Resolution: 2400x1350px minimum.

**Episode Thumbnails:** Auto-pulled from YouTube, 16:9 ratio, ensure high quality previews.

**Guest/Host Portraits:** Professional headshots with transparent or dark backgrounds, circular crop, 500x500px minimum.

**Sponsor Logos:** Accept various formats, convert to consistent size/treatment (max 200px width).

**Stage/Studio Photos:** For About page, authentic behind-the-scenes content showing production quality.

**SAA Promo:** Community montage or branded graphic showcasing member diversity.

## Accessibility

- All videos have play/pause keyboard controls
- Focus states: 2px neon green outline with offset
- Skip to content link for screen readers
- Alt text required for all images
- Form labels properly associated
- Color contrast minimum 4.5:1 for text

## Animations

**Minimal, purposeful use only:**
- Hero: Subtle parallax cymbal pattern background (respect prefers-reduced-motion)
- Live badge: Gentle pulse animation
- Sponsor marquee: Slow infinite scroll
- Card hovers: Subtle lift (2-4px) with transition
- Page transitions: None (instant navigation)

## Mobile Considerations

- Hero: Reduce height to 80vh, stack CTAs vertically
- Grids collapse to single column below 768px
- Video players: Full-width, maintain aspect ratio
- Navigation: Hamburger menu with slide-out drawer
- Forum: Categories become dropdown, collapsible threads
- Touch targets: Minimum 44px height for all interactive elements