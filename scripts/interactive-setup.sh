#!/bin/bash

# Banana Pro - Interactive Database Setup & Seeding
# 交互式引导完成数据库配置和 seeding

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

clear

echo -e "${BOLD}${BLUE}"
echo "╔════════════════════════════════════════════════════════════╗"
echo "║                                                            ║"
echo "║         🍌 Banana Pro - Database Setup Wizard 🍌          ║"
echo "║                                                            ║"
echo "║            2 分钟完成数据库初始化 + Seeding                 ║"
echo "║                                                            ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo -e "${NC}"
echo ""

# Step 1: Check if DATABASE_URL is already set
echo -e "${BOLD}Step 1/3: 检查数据库配置${NC}"
echo ""

if [ -f ".env.development" ]; then
    source .env.development 2>/dev/null || true
fi

if [ -n "$DATABASE_URL" ] && [ "$DATABASE_URL" != "postgresql://user:password@localhost:5432/bananapro" ]; then
    echo -e "${GREEN}✓${NC} 发现已配置的 DATABASE_URL"
    echo -e "${CYAN}$DATABASE_URL${NC}"
    echo ""
    read -p "是否使用现有配置？(Y/n) " -n 1 -r
    echo ""
    if [[ ! $REPLY =~ ^[Nn]$ ]]; then
        USE_EXISTING=true
    fi
fi

if [ -z "$USE_EXISTING" ]; then
    echo -e "${YELLOW}需要配置 DATABASE_URL${NC}"
    echo ""
    echo -e "${BOLD}推荐方案：Neon (最快，<1 分钟)${NC}"
    echo ""
    echo -e "1️⃣  打开浏览器访问: ${CYAN}https://console.neon.tech/signup${NC}"
    echo -e "2️⃣  用 GitHub 登录（无需信用卡）"
    echo -e "3️⃣  点击 'Create a project'"
    echo -e "4️⃣  复制连接字符串（类似：postgresql://user:pass@ep-xxx.neon.tech/neondb）"
    echo ""
    echo -e "${YELLOW}其他选项：${NC}"
    echo -e "  • Supabase: ${CYAN}https://supabase.com${NC}"
    echo -e "  • Railway: ${CYAN}https://railway.app${NC}"
    echo ""

    # Auto-open browser (macOS)
    if [[ "$OSTYPE" == "darwin"* ]]; then
        echo -e "${BLUE}正在为你打开 Neon 注册页面...${NC}"
        sleep 1
        open "https://console.neon.tech/signup" 2>/dev/null || true
        echo ""
    fi

    echo -e "${BOLD}请输入你的 DATABASE_URL:${NC}"
    read -p "> " DATABASE_URL

    if [ -z "$DATABASE_URL" ]; then
        echo -e "${RED}❌ DATABASE_URL 不能为空${NC}"
        exit 1
    fi

    # Save to .env.development
    if [ -f ".env.development" ]; then
        # Update existing file
        if grep -q "^DATABASE_URL=" .env.development; then
            # Use @ as delimiter to avoid issues with / in URL
            sed -i.bak "s@^DATABASE_URL=.*@DATABASE_URL=\"$DATABASE_URL\"@" .env.development
            rm -f .env.development.bak
        else
            echo "DATABASE_URL=\"$DATABASE_URL\"" >> .env.development
        fi
    else
        # Create new file
        cat > .env.development <<EOF
# Banana Pro Development Environment
DATABASE_URL="$DATABASE_URL"
DATABASE_PROVIDER="postgresql"
DB_SINGLETON_ENABLED="true"

NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="Banana Pro"
NEXT_PUBLIC_THEME="default"

# 可选：Google Gemini API
# GOOGLE_GEMINI_API_KEY=""
EOF
    fi

    echo -e "${GREEN}✓${NC} DATABASE_URL 已保存到 .env.development"
fi

echo ""
echo -e "${BOLD}Step 2/3: 初始化数据库 Schema${NC}"
echo ""

# Export DATABASE_URL for the commands
export DATABASE_URL

echo -e "${CYAN}运行: pnpm db:push${NC}"
pnpm db:push

if [ $? -ne 0 ]; then
    echo ""
    echo -e "${RED}❌ 数据库初始化失败${NC}"
    echo ""
    echo -e "${YELLOW}可能原因：${NC}"
    echo "  1. DATABASE_URL 格式不正确"
    echo "  2. 数据库连接失败（检查网络/权限）"
    echo "  3. SSL 设置问题（确保 URL 包含 ?sslmode=require）"
    echo ""
    exit 1
fi

echo -e "${GREEN}✓${NC} 数据库 Schema 初始化成功"

echo ""
echo -e "${BOLD}Step 3/3: Seeding 50 个 Prompt 模板${NC}"
echo ""

# Check if dev server is running
DEV_SERVER_RUNNING=false
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    DEV_SERVER_RUNNING=true
    echo -e "${GREEN}✓${NC} 检测到开发服务器正在运行"
else
    echo -e "${YELLOW}⚠${NC}  开发服务器未运行，正在启动..."
    pnpm dev > /tmp/bananapro-dev.log 2>&1 &
    DEV_SERVER_PID=$!

    # Wait for server to be ready (max 60 seconds)
    echo -n "等待服务器启动"
    for i in {1..60}; do
        if curl -s http://localhost:3000 > /dev/null 2>&1; then
            DEV_SERVER_RUNNING=true
            echo ""
            echo -e "${GREEN}✓${NC} 开发服务器已就绪"
            break
        fi
        echo -n "."
        sleep 1
    done
    echo ""

    # Cleanup on exit
    trap "kill $DEV_SERVER_PID 2>/dev/null" EXIT
fi

if [ "$DEV_SERVER_RUNNING" = false ]; then
    echo -e "${RED}❌ 无法启动开发服务器${NC}"
    echo ""
    echo "请手动运行 'pnpm dev' 并重试"
    exit 1
fi

# Trigger seeding
echo -e "${CYAN}执行 Seeding...${NC}"
RESPONSE=$(curl -s -X POST http://localhost:3000/api/seed-prompts -H "Content-Type: application/json")

echo ""

if echo "$RESPONSE" | grep -q "Successfully seeded"; then
    COUNT=$(echo "$RESPONSE" | grep -o '"count":[0-9]*' | grep -o '[0-9]*')
    echo -e "${GREEN}✓ 成功插入 $COUNT 个 Prompt 模板！${NC}"
elif echo "$RESPONSE" | grep -q "already seeded"; then
    echo -e "${YELLOW}ℹ  Prompts 已经存在（数据库不为空）${NC}"
    echo -e "${YELLOW}  如需重新 seed，请先清空 prompt_template 表${NC}"
else
    echo -e "${RED}❌ Seeding 失败${NC}"
    echo -e "${YELLOW}响应: $RESPONSE${NC}"
    exit 1
fi

echo ""
echo -e "${BOLD}${GREEN}"
echo "╔════════════════════════════════════════════════════════════╗"
echo "║                                                            ║"
echo "║                  ✅ 设置完成！                              ║"
echo "║                                                            ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo -e "${NC}"
echo ""
echo -e "${BOLD}🎉 验证结果：${NC}"
echo ""
echo -e "1. 访问: ${CYAN}http://localhost:3000/prompts${NC}"
echo -e "2. 你应该看到 ${BOLD}50 个精选 Prompt 模板${NC}"
echo -e "3. 分为 ${BOLD}10 个类别${NC}（Animals, Sci-Fi, Fantasy...）"
echo ""
echo -e "${BOLD}📊 数据统计：${NC}"
echo -e "  • 总模板数: ${GREEN}50${NC}"
echo -e "  • 分类数: ${GREEN}10${NC}"
echo -e "  • Featured: ${GREEN}10${NC} (每类 1 个)"
echo ""
echo -e "${BOLD}🚀 下一步：${NC}"
echo -e "  ${BLUE}Phase 3 ✅ 完成${NC}"
echo -e "  ${YELLOW}→ 进入 Phase 4: SEO 优化${NC}"
echo ""

# Keep server running if we started it
if [ -n "$DEV_SERVER_PID" ]; then
    echo -e "${YELLOW}开发服务器保持运行中 (PID: $DEV_SERVER_PID)${NC}"
    echo -e "${YELLOW}按 Ctrl+C 停止${NC}"
    echo ""
    wait $DEV_SERVER_PID
fi
