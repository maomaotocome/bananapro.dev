#!/bin/bash

# Banana Pro - Quick Database Setup & Seeding Script
# 一键完成数据库初始化和数据填充

set -e  # Exit on error

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}============================================${NC}"
echo -e "${BLUE}  Banana Pro - Database Quick Setup${NC}"
echo -e "${BLUE}============================================${NC}"
echo ""

# Check if .env.development exists
if [ ! -f ".env.development" ]; then
    echo -e "${RED}❌ .env.development file not found!${NC}"
    echo -e "${YELLOW}Creating .env.development from example...${NC}"
    cp .env.example .env.development
    echo -e "${YELLOW}⚠️  Please edit .env.development and add your DATABASE_URL${NC}"
    echo -e "${YELLOW}   See SETUP_DATABASE.md for free PostgreSQL options${NC}"
    exit 1
fi

# Source the environment file
export $(cat .env.development | grep -v '^#' | xargs)

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ] || [ "$DATABASE_URL" = "postgresql://user:password@localhost:5432/bananapro" ]; then
    echo -e "${RED}❌ DATABASE_URL not configured!${NC}"
    echo ""
    echo -e "${YELLOW}Please follow these steps:${NC}"
    echo -e "${YELLOW}1. Get a free PostgreSQL database:${NC}"
    echo -e "   - Neon: https://neon.tech (Recommended)"
    echo -e "   - Supabase: https://supabase.com"
    echo -e "   - Railway: https://railway.app"
    echo ""
    echo -e "${YELLOW}2. Copy your connection string${NC}"
    echo ""
    echo -e "${YELLOW}3. Edit .env.development and set DATABASE_URL${NC}"
    echo ""
    echo -e "${YELLOW}4. Run this script again${NC}"
    echo ""
    echo -e "📖 Full guide: ${BLUE}SETUP_DATABASE.md${NC}"
    exit 1
fi

echo -e "${GREEN}✓${NC} DATABASE_URL configured"
echo ""

# Step 1: Push database schema
echo -e "${BLUE}Step 1/2: Initializing database schema...${NC}"
pnpm db:push

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to push database schema${NC}"
    echo -e "${YELLOW}Please check your DATABASE_URL and try again${NC}"
    exit 1
fi

echo -e "${GREEN}✓${NC} Database schema initialized"
echo ""

# Step 2: Seed prompt templates
echo -e "${BLUE}Step 2/2: Seeding 50 prompt templates...${NC}"

# Check if dev server is running
if ! curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo -e "${YELLOW}⚠️  Dev server not running. Starting it...${NC}"
    pnpm dev &
    DEV_SERVER_PID=$!

    # Wait for server to be ready
    echo -e "${YELLOW}Waiting for server to start...${NC}"
    for i in {1..30}; do
        if curl -s http://localhost:3000 > /dev/null 2>&1; then
            echo -e "${GREEN}✓${NC} Dev server ready"
            break
        fi
        sleep 1
    done

    # Kill the background server at script exit
    trap "kill $DEV_SERVER_PID 2>/dev/null" EXIT
fi

# Trigger seeding via API
RESPONSE=$(curl -s -X POST http://localhost:3000/api/seed-prompts -H "Content-Type: application/json")

if echo "$RESPONSE" | grep -q "Successfully seeded"; then
    echo -e "${GREEN}✓${NC} Successfully seeded 50 prompt templates!"
elif echo "$RESPONSE" | grep -q "already seeded"; then
    echo -e "${YELLOW}ℹ${NC}  Prompts already seeded (database contains data)"
else
    echo -e "${RED}❌ Seeding failed${NC}"
    echo -e "${YELLOW}Response: $RESPONSE${NC}"
    exit 1
fi

echo ""
echo -e "${GREEN}============================================${NC}"
echo -e "${GREEN}  ✓ Setup Complete!${NC}"
echo -e "${GREEN}============================================${NC}"
echo ""
echo -e "Next steps:"
echo -e "1. ${BLUE}pnpm dev${NC} - Start the development server (if not running)"
echo -e "2. Visit ${BLUE}http://localhost:3000/prompts${NC} to see your 50 templates"
echo -e "3. Start creating amazing AI images! 🎨"
echo ""
