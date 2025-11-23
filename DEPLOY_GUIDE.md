# Vercel 部署指南 - Banana Pro

## 🚀 快速部署（3 步完成）

### 前提条件

✅ 代码已推送到 GitHub: https://github.com/maomaotocome/bananapro.dev/tree/dev

---

## 步骤 1: 导入项目到 Vercel

### 1.1 登录 Vercel

访问 **https://vercel.com/new**，使用 GitHub 账号登录

### 1.2 导入 GitHub 仓库

1. 点击 **Import Git Repository**
2. 找到 `maomaotocome/bananapro.dev`
3. 点击 **Import**

### 1.3 配置项目设置

- **Framework Preset**: Next.js （自动检测）
- **Root Directory**: `./` （保持默认）
- **Build Command**: `pnpm build` （自动检测）
- **Output Directory**: `.next` （保持默认）
- **Install Command**: `pnpm install` （自动检测）

---

## 步骤 2: 配置环境变量 ⚠️ 重要

点击 **Environment Variables**，添加以下变量：

### 必需的环境变量（复制粘贴到 Vercel）

```bash
# === 数据库配置 ===
DATABASE_URL=postgresql://postgres.uxzzswzqfkxwidhgizyc:TWVsoC4W2j3itnAJ@aws-1-us-east-2.pooler.supabase.com:6543/postgres
DATABASE_PROVIDER=postgresql
DB_SINGLETON_ENABLED=true

# === Kie.ai API（推荐 - 已配置好）===
KIEAI_API_KEY=f9887408de5dfa0205ac6afe1e3e30ed
KIEAI_API_BASE=https://api.kie.ai/api/v1

# === Auth Secret（需要生成）===
# 在本地终端运行: openssl rand -base64 32
# 然后复制输出的值填入下面
AUTH_SECRET=your-generated-auth-secret-here

# === App 配置 ===
NEXT_PUBLIC_APP_NAME=Banana Pro
NEXT_PUBLIC_THEME=default
NEXT_PUBLIC_APPEARANCE=system
```

**⚠️ 注意：**
- `AUTH_SECRET` 需要你在本地终端运行 `openssl rand -base64 32` 生成
- `NEXT_PUBLIC_APP_URL` 等部署成功后再添加

### 如何添加环境变量

1. 在 Key 框输入变量名（如 `DATABASE_URL`）
2. 在 Value 框输入对应的值
3. 选择环境：**Production**, **Preview**, **Development** 都勾选
4. 点击 **Add**
5. 重复以上步骤添加所有变量

---

## 步骤 3: 部署项目

### 3.1 开始部署

1. 确认所有环境变量已添加
2. 点击 **Deploy** 按钮
3. 等待构建完成（通常 2-5 分钟）

### 3.2 监控部署过程

你会看到实时的构建日志：
- ✅ Installing dependencies (pnpm install)
- ✅ Building application (pnpm build)
- ✅ Deploying to production

### 3.3 部署成功

部署成功后，你会看到：
- 🎉 Congratulations! 页面
- 生成的域名，如：`bananapro-dev.vercel.app`
- **Visit** 按钮可以直接访问网站

---

## 步骤 4: 部署后配置

### 4.1 添加 APP_URL 环境变量

1. 复制 Vercel 生成的域名（如 `bananapro-dev.vercel.app`）
2. 进入 Vercel 项目 → **Settings** → **Environment Variables**
3. 添加新变量：
   ```
   NEXT_PUBLIC_APP_URL=https://bananapro-dev.vercel.app
   ```
4. 选择所有环境（Production, Preview, Development）
5. 点击 **Save**

### 4.2 触发重新部署

1. 进入 **Deployments** 标签
2. 找到最新的部署
3. 点击右侧的 **⋮** → **Redeploy**
4. 选择 **Use existing Build Cache** → **Redeploy**

---

## 部署后验证

### 1. 检查首页

访问：`https://your-project.vercel.app`

应该能看到：
- ✅ Nano Banana Pro 首页
- ✅ SEO metadata 正确
- ✅ GA4 tracking 脚本加载

### 2. 检查 GA4

1. 访问：https://analytics.google.com/
2. 选择 Banana Pro 属性（G-LCCFRXYWLY）
3. 查看 Real-time reports
4. 访问你的网站，应该能在 GA4 看到活跃用户

### 3. 检查 Sitemap

访问：
- `https://your-project.vercel.app/sitemap.xml`
- `https://your-project.vercel.app/image-sitemap.xml`

### 4. 检查博客

访问：
- `https://your-project.vercel.app/blog`
- `https://your-project.vercel.app/blog/how-to-guide`

---

## 常见问题

### Q: 构建失败 - "DATABASE_URL is required"

**A**: 确保在 Vercel 环境变量中添加了 `DATABASE_URL`

### Q: 页面 500 错误

**A**: 检查：
1. 数据库连接是否正常
2. 环境变量是否都配置正确
3. Vercel 构建日志中的错误信息

### Q: 图片生成失败

**A**: 检查 `GOOGLE_GEMINI_API_KEY` 是否有效

### Q: GA4 没有数据

**A**:
1. 检查 `google_analytics_id` 是否在数据库中正确配置
2. 使用浏览器开发者工具检查 gtag.js 是否加载
3. 检查是否被广告拦截器拦截

---

## 自定义域名（可选）

### 在 Vercel 添加自定义域名

1. 在 Vercel 项目中：Settings → Domains
2. 添加域名：`bananapro.dev`
3. 配置 DNS：
   ```
   Type: A
   Name: @
   Value: 76.76.21.21

   Type: CNAME
   Name: www
   Value: cname.vercel-dns.com
   ```
4. 等待 DNS 生效（通常 10-30 分钟）
5. 更新 `NEXT_PUBLIC_APP_URL` 为 `https://bananapro.dev`

---

## 部署清单

部署完成后的检查清单：

- [ ] 代码成功推送到 GitHub
- [ ] Vercel 导入项目成功
- [ ] 所有环境变量已配置
- [ ] 首次部署成功
- [ ] 首页正常访问
- [ ] GA4 tracking 工作正常
- [ ] Sitemap 可访问
- [ ] 博客页面正常
- [ ] 图片生成功能正常
- [ ] Prompts 库正常
- [ ] Gallery 正常
- [ ] 自定义域名配置（如需要）

---

**准备好了？开始推送吧！** 🚀

```bash
./push.sh ghp_YOUR_TOKEN_HERE
```
