#!/bin/bash

# YouTube Video Refresh Script
# This script is designed to be called by Replit Scheduled Deployments
# It calls the YouTube refresh endpoint to import the latest videos

echo "Starting YouTube video refresh..."

# Call the refresh endpoint
# In production, this will use the deployed app URL
# The endpoint is publicly accessible but safe (read-only operation)
curl -X GET "${REPLIT_DEPLOYMENT_URL:-http://localhost:5000}/api/cron/refresh-youtube" \
  -H "Content-Type: application/json" \
  -s -w "\nHTTP Status: %{http_code}\n"

echo "YouTube refresh completed"
