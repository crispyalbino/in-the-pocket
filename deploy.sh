#!/bin/bash
set -e

echo "🚀 Starting deployment build process..."
echo ""

# Step 1: Build the application
echo "📦 Building application..."
npm run build
echo "✅ Build complete"
echo ""

# Step 2: Database configuration
# Using shared database for dev and production (simpler setup)
# Both environments connect to the same DATABASE_URL
echo "ℹ️  Using shared database for development and production"
echo ""

echo "✨ Deployment build complete!"
