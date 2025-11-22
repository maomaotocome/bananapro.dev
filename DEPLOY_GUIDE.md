# 推送代码到 GitHub 并部署到 Vercel

## 快速推送

### 步骤 1: 获取 GitHub Token

1. 访问：https://github.com/settings/tokens/new
2. 填写：
   - **Note**: `bananapro-dev`
   - **Expiration**: 30 days
   - **Select scopes**: 勾选 ✅ `repo` (Full control of private repositories)
3. 点击 **Generate token**
4. **复制生成的 token**（格式：`ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`）

### 步骤 2: 推送到 GitHub

**方法 A: 使用脚本（推荐）**

在终端执行：

```bash
cd /Users/yekai/Desktop/projects/bananapro-dev
./push.sh ghp_YOUR_TOKEN_HERE
```

**替换 `ghp_YOUR_TOKEN_HERE` 为你刚才复制的 token！**

---

**方法 B: 手动推送**

```bash
cd /Users/yekai/Desktop/projects/bananapro-dev

# 配置带 token 的 remote URL
git remote set-url origin https://ghp_YOUR_TOKEN@github.com/maomaotocome/bananapro.dev.git

# 推送
git push origin dev
```

---

## 验证推送成功

推送成功后，访问：

https://github.com/maomaotocome/bananapro.dev/tree/dev

应该能看到：
- ✅ 最新的 2 个提交
- ✅ 90 个文件修改
- ✅ 13,149+ 行代码

---

## 部署到 Vercel

### 步骤 1: 导入项目

1. 访问：https://vercel.com/new
2. 选择 **Import Git Repository**
3. 找到并选择：`maomaotocome/bananapro.dev`
4. 点击 **Import**

### 步骤 2: 配置项目

**Framework Preset**: Next.js
**Root Directory**: `./` (保持默认)
**Build Command**: `pnpm build`
**Output Directory**: `.next` (保持默认)

### 步骤 3: 配置环境变量

点击 **Environment Variables**，添加以下变量：

#### 必需的环境变量：

```bash
# 数据库
DATABASE_URL=postgresql://postgres.uxzzswzqfkxwidhgizyc:TWVsoC4W2j3itnAJ@aws-1-us-east-2.pooler.supabase.com:6543/postgres
DATABASE_PROVIDER=postgresql
DB_SINGLETON_ENABLED=true

# Google Gemini API（你的真实 API key）
GOOGLE_GEMINI_API_KEY=your-google-gemini-api-key
GOOGLE_GEMINI_MODEL=gemini-3.0-pro-image
GOOGLE_GEMINI_API_BASE=https://generativelanguage.googleapis.com/v1beta/models

# Auth Secret（生成一个新的）
AUTH_SECRET=<运行: openssl rand -base64 32>

# App URL（Vercel 自动分配的域名，首次部署后再更新）
NEXT_PUBLIC_APP_URL=https://your-project.vercel.app
NEXT_PUBLIC_APP_NAME=Banana Pro

# 主题
NEXT_PUBLIC_THEME=default
NEXT_PUBLIC_APPEARANCE=system
```

#### 可选的环境变量（如果需要）：

```bash
# Google Analytics（已配置）
# google_analytics_id 已在数据库中配置，无需环境变量

# Email（如果使用 Resend）
RESEND_API_KEY=re_xxxxxxxxxxxxx

# 支付（如果需要）
STRIPE_SECRET_KEY=sk_xxxxxxxxxxxxx
STRIPE_PUBLISHABLE_KEY=pk_xxxxxxxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx

# 存储（如果需要）
AWS_ACCESS_KEY_ID=xxxxxxxxxxxxx
AWS_SECRET_ACCESS_KEY=xxxxxxxxxxxxx
AWS_REGION=us-east-1
AWS_S3_BUCKET=bananapro-images
```

### 步骤 4: 部署

1. 点击 **Deploy**
2. 等待 2-3 分钟完成构建
3. 部署成功后，访问生成的 URL

### 步骤 5: 更新 APP_URL

1. 复制 Vercel 生成的域名（如：`bananapro-dev.vercel.app`）
2. 在 Vercel 项目设置中更新环境变量：
   ```
   NEXT_PUBLIC_APP_URL=https://bananapro-dev.vercel.app
   ```
3. 触发重新部署（Settings → Deployments → Redeploy）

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
