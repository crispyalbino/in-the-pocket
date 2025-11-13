# Simple Production Setup

Your production site (inthepocketlive.com) needs data. Here's the simplest way to set it up:

## One Command Setup

**After you publish your code**, run this ONE command in the Replit Shell:

```bash
bash scripts/copy-to-production.sh
```

That's it! This script will:
1. ✅ Add your 3 hosts (Dorothea, Jaime, Darren)
2. ✅ Import up to 50 videos from YouTube
3. ✅ Make your production site look like your development site

## What You Need

- Make sure you've published your code first (click "Deploy" or "Publish")
- Your `ADMIN_TOKEN` must be set in Replit Secrets

## If YouTube quota is exhausted

The script will still add your hosts. Videos will import after the YouTube quota resets (midnight Pacific Time).

You can re-run the script anytime - it's safe to run multiple times.

---

## That's All!

After running the script once, your site will work. Future updates to hosts/videos can be done through the admin panel or by running the script again.
