# Database Seeding Scripts

## Overview

This directory contains **secure, local-only** database seeding scripts. These replace the insecure public HTTP endpoints that were removed for security reasons.

## Security

✅ **SAFE**: All scripts run locally via command line
❌ **REMOVED**: Public HTTP endpoints (`/api/seed-*`)
🔒 **WHY**: `NODE_ENV` checks are NOT security mechanisms

## Data Files

### Real Production Content

- **`data/blogs.json`** (32KB)
  - 3 professional blog posts
  - 15,500+ total words
  - SEO-optimized content
  - Exported from production database

- **`data/prompts.json`** (18KB)
  - 50 curated prompt templates
  - 10 categories (Animals, Nature, Sci-Fi, etc.)
  - Production-ready content

### Version Control

These JSON files **must be committed** to git because:
- They contain the real 15,500-word blog content
- They're needed for fresh database deployments
- They serve as data backups
- No sensitive information (all public content)

```bash
git add -f scripts/data/*.json
git commit -m "Add production seed data"
```

## Usage

### Fresh Database Setup

```bash
# 1. Export data from existing database (if available)
pnpm tsx scripts/export-data.ts

# 2. Seed database
pnpm tsx scripts/seed-database.ts
```

### Verify Results

```bash
# Check blog posts
curl http://localhost:3000/blog

# Check prompts
curl http://localhost:3000/prompts

# Check sitemap
curl http://localhost:3000/sitemap.xml | grep "/blog/"
```

## Scripts

### `seed-database.ts`

Main seeding script that loads from JSON files.

**What it seeds:**
- 1 test user (team@bananapro.dev)
- 3 blog posts (from `data/blogs.json`)
- 50 prompt templates (from `data/prompts.json`)

**Features:**
- Idempotent (safe to run multiple times)
- Checks for existing data
- Loads from JSON files
- Transaction-safe

**Exit codes:**
- `0`: Success
- `1`: Failure (check error message)

### `export-data.ts`

Exports current database to JSON files.

**Use cases:**
- Backup before changes
- Create seed data from production
- Update JSON files with latest content

**Output:**
- `data/blogs.json`
- `data/prompts.json`

## Production Deployment

### Option 1: Use Seed Scripts (Recommended for MVP)

```bash
# In CI/CD or first deployment
pnpm tsx scripts/seed-database.ts
```

### Option 2: Database Migrations (Recommended for Scale)

```sql
-- migrations/001_seed_blogs.sql
INSERT INTO post (id, user_id, slug, title, ...) VALUES (...);
```

### Option 3: Admin Dashboard (Recommended for Long-term)

Build authenticated CMS with:
- RBAC authentication
- Role-based access control
- Content management UI
- Version control for changes

## What NOT to Do

❌ **Never create public HTTP seeding endpoints**
```typescript
// DON'T DO THIS
export async function POST() {
  if (process.env.NODE_ENV === 'production') return; // NOT SECURE
  await seedData();
}
```

❌ **Never rely on environment variables for security**
- Preview environments may have `NODE_ENV !== 'production'`
- Staging can be publicly accessible
- Environment vars can be manipulated

✅ **Instead**: Use local scripts or authenticated endpoints with proper RBAC

## Troubleshooting

### Error: "blogs.json not found"

**Solution:**
```bash
# Export from database first
pnpm tsx scripts/export-data.ts

# Or ensure JSON files are committed to git
git pull origin main
```

### Error: "No users found"

This is expected on fresh databases. The script creates a user automatically.

### Error: "Blog posts already seeded"

This is normal - the script is idempotent. It skips existing data.

**To re-seed:**
```sql
-- WARNING: Deletes all data
DELETE FROM post;
DELETE FROM prompt_template;
DELETE FROM user;
```

Then run `pnpm tsx scripts/seed-database.ts` again.

## File Sizes

| File | Size | Description |
|------|------|-------------|
| `blogs.json` | 32KB | 3 blog posts (15,500+ words) |
| `prompts.json` | 18KB | 50 prompt templates |
| `seed-database.ts` | 4.6KB | Main seeding script |
| `export-data.ts` | 2.4KB | Export script |

## Migration from HTTP Endpoints

**Before (INSECURE):**
```bash
curl -X POST http://localhost:3000/api/seed-blogs  # ❌ Public endpoint
```

**After (SECURE):**
```bash
pnpm tsx scripts/seed-database.ts  # ✅ Local execution
```

## Contributing

When adding new seed data:

1. Add content to database manually or via admin UI
2. Export: `pnpm tsx scripts/export-data.ts`
3. Review JSON changes
4. Commit: `git add scripts/data/*.json`
5. Document in this README

## License

All seed data (blogs, prompts) is proprietary content owned by Banana Pro.
