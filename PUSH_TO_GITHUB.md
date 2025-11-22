# 推送到 GitHub 指南

## 当前状态

- ✅ 本地有 2 个待推送的提交
- ✅ 包含 Phase 4-5 所有工作（13,149+ 行代码）
- ✅ 安全检查通过（没有 .env 文件）

## 方法 1: 使用 GitHub Personal Access Token (最简单)

### 步骤 1: 创建 GitHub Token

1. 访问：https://github.com/settings/tokens
2. 点击 "Generate new token" → "Generate new token (classic)"
3. 设置：
   - **Note**: `bananapro-dev-push`
   - **Expiration**: 30 days
   - **Scopes**: 勾选 `repo` (完整权限)
4. 点击 "Generate token"
5. **复制生成的 token**（格式：`ghp_xxxxxxxxxxxx`）

### 步骤 2: 配置 Git 使用 Token

在终端执行：

```bash
cd /Users/yekai/Desktop/projects/bananapro-dev

# 配置 Git 使用 HTTPS + token
git remote set-url origin https://ghp_YOUR_TOKEN_HERE@github.com/shipanyai/shipany-template-two.git

# 推送
git push origin dev
```

**替换 `ghp_YOUR_TOKEN_HERE` 为你刚才复制的 token！**

---

## 方法 2: 使用 SSH Key (推荐长期使用)

### 步骤 1: 生成 SSH Key

```bash
# 生成新的 SSH key
ssh-keygen -t ed25519 -C "your-email@example.com"

# 按 Enter 使用默认位置
# 设置密码或直接 Enter 跳过
```

### 步骤 2: 添加 SSH Key 到 GitHub

```bash
# 复制公钥
cat ~/.ssh/id_ed25519.pub
```

1. 访问：https://github.com/settings/ssh/new
2. Title: `MacBook - bananapro-dev`
3. Key: 粘贴刚才复制的公钥内容
4. 点击 "Add SSH key"

### 步骤 3: 测试并推送

```bash
# 测试 SSH 连接
ssh -T git@github.com

# 应该看到: "Hi username! You've successfully authenticated..."

# 推送
git push origin dev
```

---

## 方法 3: 使用 GitHub Desktop (图形界面)

1. 下载：https://desktop.github.com/
2. 安装后登录 GitHub 账号
3. File → Add Local Repository → 选择项目目录
4. 点击 "Push origin" 按钮

---

## 验证推送成功

推送后访问：https://github.com/shipanyai/shipany-template-two/tree/dev

应该能看到最新的 2 个提交：
- `first commit 20251123.`
- `first commit 202511230213.`

---

## 快速命令（使用 Token）

**一键执行**（替换 YOUR_TOKEN）：

```bash
cd /Users/yekai/Desktop/projects/bananapro-dev && \
git remote set-url origin https://ghp_YOUR_TOKEN@github.com/shipanyai/shipany-template-two.git && \
git push origin dev
```

---

## 推送内容预览

**本次推送包含：**

### Phase 4: SEO 优化
- ✅ Landing page 文案优化（599 行）
- ✅ 首页 SEO metadata + 4 JSON-LD schemas
- ✅ Prompts 页面 SEO + 3 schemas
- ✅ Gallery 页面 SEO + 3 schemas
- ✅ Dynamic sitemap.xml（含 bug 修复）
- ✅ Image sitemap
- ✅ 3 篇博客文章（15,500+ 字）
- ✅ 安全的本地 seeding 脚本

### Phase 5: Analytics 集成
- ✅ GA4 配置文档（PHASE5_GUIDE.md - 574 行）
- ✅ GA4 测试脚本（test-ga4-config.ts）
- ✅ GA4 生产配置脚本（configure-ga4.ts）
- ✅ 完整的 Search Console 设置指南

### 安全特性
- ✅ 删除所有不安全的公共 seeding endpoints
- ✅ 使用本地脚本替代 HTTP endpoints
- ✅ .env 文件已正确排除（只推送 .env.example）
- ✅ 数据库凭证未泄露

---

**总计：90 个文件修改，13,149+ 行代码！**
