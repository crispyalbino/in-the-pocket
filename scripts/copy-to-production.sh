#!/bin/bash

# Simple script to copy development data to production
# Run this ONCE after deploying to production

echo "🚀 Copying development data to production..."
echo ""

# Get your ADMIN_TOKEN from secrets
if [ -z "$ADMIN_TOKEN" ]; then
  echo "❌ Error: ADMIN_TOKEN not found in environment"
  echo "Please set ADMIN_TOKEN in your Replit Secrets"
  exit 1
fi

echo "📝 Step 1: Adding hosts to production..."
curl -s "https://inthepocketlive.com/api/admin/seed-hosts?admin_token=$ADMIN_TOKEN"
echo ""
echo ""

echo "📹 Step 2: Importing videos from YouTube..."
echo "⏳ This may take a minute..."
curl -s "https://inthepocketlive.com/api/cron/refresh-youtube?admin_token=$ADMIN_TOKEN"
echo ""
echo ""

echo "✅ Done! Check inthepocketlive.com - your hosts and videos should be there!"
