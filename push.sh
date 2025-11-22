#!/bin/bash

# 推送到 bananapro.dev 仓库
# 使用方法: ./push.sh YOUR_GITHUB_TOKEN

if [ -z "$1" ]; then
  echo "❌ 错误: 请提供 GitHub Personal Access Token"
  echo ""
  echo "使用方法:"
  echo "  ./push.sh ghp_YOUR_TOKEN_HERE"
  echo ""
  echo "如何获取 token:"
  echo "  1. 访问: https://github.com/settings/tokens"
  echo "  2. 点击 'Generate new token (classic)'"
  echo "  3. 勾选 'repo' 权限"
  echo "  4. 生成并复制 token"
  echo ""
  exit 1
fi

TOKEN=$1

echo "╔══════════════════════════════════════╗"
echo "║  推送到 bananapro.dev                ║"
echo "╚══════════════════════════════════════╝"
echo ""

# 检查是否有待推送的提交
COMMITS=$(git log origin/dev..HEAD --oneline 2>/dev/null | wc -l | tr -d ' ')

if [ "$COMMITS" = "0" ]; then
  echo "⚠️  没有新的提交需要推送"
  exit 0
fi

echo "待推送提交: $COMMITS 个"
echo ""

# 显示待推送的提交
git log origin/dev..HEAD --oneline

echo ""
echo "推送中..."

# 配置 remote URL 包含 token
git remote set-url origin "https://${TOKEN}@github.com/maomaotocome/bananapro.dev.git"

# 推送到 dev 分支
if git push origin dev; then
  echo ""
  echo "✅ 推送成功!"
  echo ""
  echo "查看代码: https://github.com/maomaotocome/bananapro.dev/tree/dev"
  echo ""
  echo "下一步:"
  echo "  1. 在 Vercel 导入项目: https://vercel.com/new"
  echo "  2. 选择仓库: maomaotocome/bananapro.dev"
  echo "  3. 分支: dev"
  echo "  4. 配置环境变量 (DATABASE_URL, GOOGLE_GEMINI_API_KEY, etc.)"
else
  echo ""
  echo "❌ 推送失败!"
  echo ""
  echo "可能的原因:"
  echo "  1. Token 权限不足（需要 'repo' 权限）"
  echo "  2. Token 已过期"
  echo "  3. 仓库不存在或无权限访问"
  echo ""
  echo "请检查 token 并重试"
  exit 1
fi
