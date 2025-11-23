# Vercel 快速部署 - 5 分钟上线

## 🎯 一键部署链接

**直接点击下面的按钮开始部署：**

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/maomaotocome/bananapro.dev&project-name=banana-pro&repository-name=banana-pro)

---

## 📋 环境变量清单（复制粘贴）

部署时需要添加以下环境变量。**在 Vercel 部署页面的 "Environment Variables" 部分，逐个添加：**

### 1. 数据库配置（3个）

```
DATABASE_URL
postgresql://postgres.uxzzswzqfkxwidhgizyc:TWVsoC4W2j3itnAJ@aws-1-us-east-2.pooler.supabase.com:6543/postgres
```

```
DATABASE_PROVIDER
postgresql
```

```
DB_SINGLETON_ENABLED
true
```

---

### 2. Kie.ai API 配置（2个）

```
KIEAI_API_KEY
f9887408de5dfa0205ac6afe1e3e30ed
```

```
KIEAI_API_BASE
https://api.kie.ai/api/v1
```

---

### 3. Auth Secret（1个）⚠️ 需要生成

**在本地终端运行：**
```bash
openssl rand -base64 32
```

**复制输出结果，然后添加：**
```
AUTH_SECRET
[粘贴刚才生成的值]
```

---

### 4. App 配置（3个）

```
NEXT_PUBLIC_APP_NAME
Banana Pro
```

```
NEXT_PUBLIC_THEME
default
```

```
NEXT_PUBLIC_APPEARANCE
system
```

---

## ⚡ 快速步骤

### 步骤 1: 点击部署按钮
点击上面的 "Deploy with Vercel" 按钮

### 步骤 2: 连接 GitHub
- 选择你的 GitHub 账号
- 授权 Vercel 访问仓库

### 步骤 3: 配置项目
- **Repository Name**: `banana-pro` (或自定义)
- **Framework Preset**: Next.js (自动检测)

### 步骤 4: 添加环境变量
**重要：** 按照上面的清单逐个添加环境变量

**技巧：** 复制整个值（包括多行的 DATABASE_URL），Vercel 会自动处理

### 步骤 5: 部署
点击 **Deploy** 按钮，等待 2-5 分钟

---

## ✅ 部署后检查清单

部署成功后，访问你的网站并检查：

- [ ] 首页正常加载
- [ ] 可以注册/登录
- [ ] 数据库连接正常
- [ ] GA4 tracking 工作（查看页面源码是否有 gtag.js）
- [ ] 可以生成图片（需要登录并有 credits）

---

## 🔧 部署后立即做的事

### 1. 添加 APP_URL

部署成功后，你会得到一个域名，如 `banana-pro.vercel.app`

**立即添加环境变量：**
1. 进入 Vercel 项目 → **Settings** → **Environment Variables**
2. 添加：
   ```
   NEXT_PUBLIC_APP_URL
   https://banana-pro.vercel.app
   ```
3. 选择所有环境
4. 保存后触发重新部署

### 2. 配置 GA4（如果需要）

GA4 measurement ID 已在数据库配置：`G-LCCFRXYWLY`

验证：
1. 访问你的网站
2. 打开浏览器开发者工具 → Network
3. 搜索 `gtag` 或 `analytics`
4. 应该能看到请求发送到 `www.google-analytics.com`

### 3. 配置自定义域名（可选）

1. 在 Vercel 项目 → **Settings** → **Domains**
2. 添加你的域名（如 `bananapro.dev`）
3. 按照提示配置 DNS
4. 等待 DNS 生效（10-30 分钟）
5. 更新 `NEXT_PUBLIC_APP_URL` 为自定义域名

---

## 🚨 常见问题

### Q: 构建失败 - "DATABASE_URL is required"
**A**: 确保在环境变量中添加了 `DATABASE_URL`

### Q: 页面 500 错误
**A**: 检查：
1. 所有环境变量是否都添加了
2. `AUTH_SECRET` 是否正确生成
3. 查看 Vercel 构建日志中的错误信息

### Q: 图片生成失败
**A**: 检查：
1. `KIEAI_API_KEY` 是否正确
2. Kie.ai 账号是否有余额
3. 查看 Vercel Functions 日志

### Q: 如何查看日志？
**A**: Vercel 项目 → **Logs** 标签

---

## 📊 监控部署

### 实时监控
- **Vercel Dashboard**: https://vercel.com/dashboard
- **Analytics**: 内置的访问统计
- **Logs**: 实时查看错误和警告

### GA4 监控
- **Real-time Reports**: https://analytics.google.com/
- Property: Banana Pro (`G-LCCFRXYWLY`)

---

## 🎉 完成！

部署成功后，你的网站就上线了！

**分享你的网站：**
- 生产环境：`https://your-domain.vercel.app`
- GitHub: https://github.com/maomaotocome/bananapro.dev

**下一步：**
1. 测试所有功能
2. 添加初始 credits 给测试用户
3. 配置支付网关（Stripe/Creem）
4. 提交 sitemap 到 Google Search Console
5. 开始 SEO 优化和推广

---

## 📞 需要帮助？

- **Vercel 文档**: https://vercel.com/docs
- **Next.js 文档**: https://nextjs.org/docs
- **项目 README**: [README.md](README.md)
- **异步架构**: [ASYNC_ARCHITECTURE.md](ASYNC_ARCHITECTURE.md)
