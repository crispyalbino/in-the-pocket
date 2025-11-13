#!/bin/bash

# Script to import YouTube Shorts as highlights in production
# This should be run manually after deployment to populate the production database

echo "🎬 Importing YouTube Shorts as highlights..."
echo "Environment: ${NODE_ENV:-production}"

# Run the import script
npx tsx server/import-shorts.ts

echo "✅ Import complete!"
