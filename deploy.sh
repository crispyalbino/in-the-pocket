#!/bin/bash
set -e

echo "🚀 Starting deployment build process..."
echo ""

# Step 1: Build the application
echo "📦 Building application..."
npm run build
echo "✅ Build complete"
echo ""

# Step 2: Sync database (only if in production and both URLs are set)
if [ -n "$PROD_DATABASE_URL" ] && [ -n "$DEV_DATABASE_URL" ]; then
  echo "🔄 Syncing development database to production..."
  tsx scripts/sync-to-production.ts --force
  echo "✅ Database sync complete"
else
  echo "⚠️  Skipping database sync (DEV_DATABASE_URL or PROD_DATABASE_URL not set)"
fi

echo ""
echo "✨ Deployment build complete!"
