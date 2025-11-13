# Sync Development to Production - SIMPLE VERSION

This is what you've been asking for: copy EVERYTHING from development to production.

## One-Time Setup

1. Get your **production database URL**:
   - Go to your Replit deployment settings
   - Find the production `DATABASE_URL`
   - Copy it

2. Add it to your Replit Secrets:
   - In Replit, click "Secrets" (lock icon)
   - Add a new secret: `PROD_DATABASE_URL`
   - Paste your production database URL

## Run the Sync

In the Replit Shell, run:

```bash
tsx scripts/sync-to-production.ts
```

**That's it.** This copies:
- ✅ All 3 hosts (Dorothea, Jaime, Darren)
- ✅ All 20 episodes
- ✅ All 11 highlights
- ✅ Everything else

Your production site will be identical to your development site.

## Run It Anytime

Whenever you want to update production with new content from development, just run the same command again. It's safe to run multiple times.

---

No YouTube API needed. No quota limits. Just copies your existing data.
