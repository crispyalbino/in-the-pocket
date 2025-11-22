#!/bin/bash
set -e

echo "🚀 Starting deployment build process..."
echo ""

# Step 1: Build the application
echo "📦 Building application..."
npm run build
echo "✅ Build complete"
echo ""

# Step 2: Database sync (MANUAL TRIGGER ONLY)
# Database sync is NOT automatically run during deployment for safety.
# To sync the database after deployment:
#   1. Log in to production as admin
#   2. Navigate to: https://inthepocketlive.com/api/admin/sync-all-dev-to-prod
#   OR run manually: tsx scripts/sync-to-production.ts --force

if [ "$AUTO_SYNC_DB" = "true" ] && [ -n "$PROD_DATABASE_URL" ] && [ -n "$DEV_DATABASE_URL" ]; then
  echo "⚠️  AUTO_SYNC_DB=true detected - Running database sync..."
  echo "⚠️  This will REPLACE all production content with development data!"
  tsx scripts/sync-to-production.ts --force
  echo "✅ Database sync complete"
else
  echo "ℹ️  Skipping automatic database sync (use admin endpoint or manual CLI)"
  echo "   To sync: https://inthepocketlive.com/api/admin/sync-all-dev-to-prod"
fi

echo ""
echo "✨ Deployment build complete!"
