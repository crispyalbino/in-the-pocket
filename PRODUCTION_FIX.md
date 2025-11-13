# Fix Your Production Site (inthepocketlive.com)

## Problem
Your production site at **inthepocketlive.com** has an empty database. The development environment has all the data, but production needs to be seeded.

## Two Changes Made

### 1. ✅ Reduced YouTube API Quota Usage
**Live status checking** now only happens:
- **On Mondays only**
- **Between 4:30pm - 5:30pm Pacific Time** (30 minutes before/after your 5pm PT show)
- This saves **99% of your YouTube API quota** for actual video imports

### 2. ✅ Created Production Database Seeding Endpoint

## How to Add Hosts to Production

You need to add your `ADMIN_TOKEN` to the request header to use this endpoint.

**Option A: Using curl (from your terminal):**
```bash
curl -X POST https://inthepocketlive.com/api/admin/seed-hosts \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN_HERE"
```

**Option B: Using a browser/Postman:**
1. Make a POST request to: `https://inthepocketlive.com/api/admin/seed-hosts`
2. Add header: `Authorization: Bearer YOUR_ADMIN_TOKEN_HERE`
3. Click send

**What this does:**
- Adds Dorothea Taylor
- Adds Jaime Gehly
- Adds Darren Cohen
- Each with their bio, photo, endorsements, and social links

## How to Import Videos to Production

Once the YouTube API quota resets (midnight Pacific Time), you can import videos:

```bash
curl https://inthepocketlive.com/api/cron/refresh-youtube?ADMIN_TOKEN=YOUR_TOKEN_HERE
```

This will import up to 50 latest videos from your YouTube channel.

## Set Up Automated Video Imports

**Recommended:** Set up Replit Scheduled Deployments:
1. Go to your Replit deployment settings
2. Add a scheduled run:
   - **Schedule:** Every 6 hours (or daily at 3am PT)
   - **Command:** `curl https://inthepocketlive.com/api/cron/refresh-youtube?ADMIN_TOKEN=YOUR_TOKEN`

This keeps your site automatically updated with new episodes!

## Current Status

✅ **Live checking:** Only runs Mondays 4:30-5:30pm PT (saves quota)  
❌ **Production hosts:** Need to run seed endpoint  
❌ **Production videos:** Need to wait for quota reset, then import  

## Next Steps

1. **NOW:** Run the seed-hosts endpoint to add the 3 hosts
2. **After midnight PT:** Run the refresh-youtube endpoint to import videos
3. **Optional:** Set up automated imports via Scheduled Deployments
