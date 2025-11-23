# Security Guidelines

## 🔐 Environment Variables

### Never Commit Real Secrets

**DO NOT** commit real API keys, database URLs, or auth secrets to git.

### File Structure

- **`.env.development`** - Tracked by git, contains **placeholder values only**
- **`.env.example`** - Tracked by git, template for production
- **`.env.local`** - **NOT tracked**, contains **real secrets** (local development)
- **`.env.local.example`** - Tracked by git, shows what to put in `.env.local`

### Setup for New Developers

1. Copy `.env.local.example` to `.env.local`:
   ```bash
   cp .env.local.example .env.local
   ```

2. Fill in your real credentials in `.env.local`:
   ```bash
   KIEAI_API_KEY="your-real-api-key"
   DATABASE_URL="your-real-database-url"
   AUTH_SECRET="your-real-auth-secret"
   ```

3. **Never commit** `.env.local` - it's in `.gitignore`

### Production Deployment

For Vercel/production:
- Add environment variables in deployment settings
- Never commit them to the repository

## 🚨 If You Accidentally Commit Secrets

1. **Immediately revoke/rotate the exposed credentials**
2. Remove from git history:
   ```bash
   git filter-branch --force --index-filter \
     "git rm --cached --ignore-unmatch .env.local" \
     --prune-empty --tag-name-filter cat -- --all
   ```
3. Force push (if working alone):
   ```bash
   git push origin --force --all
   ```
4. Generate new credentials

## 📋 Checklist Before Committing

- [ ] No real API keys in tracked files
- [ ] No real database URLs in tracked files
- [ ] No auth secrets in tracked files
- [ ] `.env.local` is in `.gitignore`
- [ ] Only placeholder values in `.env.development`

## 🔍 What's Safe to Commit

✅ Placeholder values (e.g., `"your-api-key-here"`)
✅ Example configurations
✅ Template files
✅ Public configuration (app name, theme, etc.)

❌ Real API keys
❌ Real database URLs
❌ Auth secrets
❌ Any production credentials
