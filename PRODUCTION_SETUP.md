# Production Database Setup for inthepocketlive.com

Your production site at **inthepocketlive.com** currently has an empty database. Here's how to fix it:

## Quick Fix: Seed Production Database

### Step 1: Add Host Profiles (Do This Now)

Run this command in your Replit Shell or via SSH to your production deployment:

```bash
NODE_ENV=production tsx scripts/seed-production.ts
```

This will add the 3 host profiles:
- ✅ Dorothea Taylor
- ✅ Jaime Gehly  
- ✅ Darren Cohen

### Step 2: Import YouTube Videos (After Quota Resets)

The YouTube API quota has been exceeded today. Once it resets (midnight Pacific Time), import videos:

```bash
curl https://inthepocketlive.com/api/cron/refresh-youtube
```

This will import up to 50 latest videos from your YouTube channel.

## Automated Solution: Set Up Scheduled Imports

To keep your production site updated automatically:

1. **Go to Replit Deployments** → Your deployment → **Scheduled Runs**
2. **Create a new schedule:**
   - **Name:** "Import YouTube Videos"
   - **Schedule:** Every 6 hours (or Daily at 3 AM PT)
   - **Command:** `bash scripts/refresh-youtube.sh`

This ensures new episodes appear automatically without manual intervention.

## Troubleshooting

### If hosts still don't show up:
1. Check the production database:
   ```bash
   psql $DATABASE_URL -c "SELECT COUNT(*) FROM people;"
   ```
2. Should return `3` (the three hosts)

### If videos still don't show up:
1. Check YouTube quota status (resets daily at midnight PT)
2. Verify the refresh endpoint:
   ```bash
   curl https://inthepocketlive.com/api/cron/refresh-youtube
   ```
3. Should return: `{"success": true, "imported": X}`

### Current Status:
- ✅ Development database: 20 episodes, 3 hosts, 11 highlights
- ❌ Production database: Empty (needs seeding)
- ⚠️ YouTube API: Quota exceeded until midnight PT

## Note About Host Photos

The host photos are located at:
- `/assets/hosts/dorothea-taylor.png`
- `/assets/hosts/jaime-gehly.png`
- `/assets/hosts/darren-cohen.png`

These are served from `client/public/assets/hosts/` and should work automatically once the hosts are added to the database.
