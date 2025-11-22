#!/bin/bash

# Seed script for prompt templates
# This script calls the API endpoint to seed the database with prompt templates
#
# Usage:
#   1. Make sure your development server is running: pnpm dev
#   2. Run this script: bash scripts/seed.sh
#   Or make it executable: chmod +x scripts/seed.sh && ./scripts/seed.sh

echo "🌱 Seeding prompt templates..."
echo ""

# Default to localhost:3000, but allow override
PORT="${PORT:-3000}"
HOST="${HOST:-localhost}"
URL="http://${HOST}:${PORT}/api/seed-prompts"

echo "📡 Calling: $URL"
echo ""

# Make the POST request
RESPONSE=$(curl -s -X POST "$URL" -H "Content-Type: application/json")

# Check if the request was successful
if [ $? -eq 0 ]; then
    echo "✅ Response received:"
    echo "$RESPONSE" | jq '.' 2>/dev/null || echo "$RESPONSE"
    echo ""
    echo "🎉 Seeding complete! Check /prompts page to verify."
else
    echo "❌ Failed to seed prompts"
    echo "Make sure your development server is running (pnpm dev)"
    exit 1
fi
