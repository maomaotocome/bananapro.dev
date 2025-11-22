# Database Setup & Seeding Guide

## 🎯 Quick Start (< 5 minutes)

### Step 1: Get a Free PostgreSQL Database

Choose one of these **100% FREE** options:

#### Option A: Neon (Recommended ⭐)
1. Visit [neon.tech](https://neon.tech)
2. Sign up with GitHub (no credit card required)
3. Click "Create Project"
4. Copy the connection string (looks like: `postgresql://user:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require`)

#### Option B: Supabase
1. Visit [supabase.com](https://supabase.com)
2. Sign up and create a new project
3. Go to Project Settings → Database
4. Copy the "Connection string" (URI format)

#### Option C: Railway
1. Visit [railway.app](https://railway.app)
2. Sign up and create a new project
3. Add PostgreSQL from the service catalog
4. Copy the DATABASE_URL from the Variables tab

### Step 2: Configure Environment Variables

1. **Edit `.env.development` file** in the project root:
   ```bash
   # Open with your favorite editor
   code .env.development
   # or
   nano .env.development
   ```

2. **Replace the DATABASE_URL** with your real connection string:
   ```bash
   DATABASE_URL="postgresql://[your-actual-connection-string]"
   ```

3. **Generate AUTH_SECRET** (optional but recommended):
   ```bash
   openssl rand -base64 32
   ```
   Copy the output and paste it as AUTH_SECRET value.

### Step 3: Initialize Database Schema

Run database migration to create all tables:

```bash
pnpm db:push
```

You should see output like:
```
✓ Pushing schema...
✓ Schema pushed successfully!
```

### Step 4: Seed Prompt Templates

**Option A: Using API Endpoint (Recommended)**

1. Make sure dev server is running:
   ```bash
   pnpm dev
   ```

2. In a new terminal, trigger seeding:
   ```bash
   curl -X POST http://localhost:3000/api/seed-prompts
   ```

3. You should see:
   ```json
   {"message":"Successfully seeded prompt templates","count":50}
   ```

**Option B: Using TypeScript Script**

```bash
npx tsx scripts/seed-prompts.ts
```

**Option C: Using Bash Script**

```bash
chmod +x scripts/seed.sh
./scripts/seed.sh
```

### Step 5: Verify Seeding

1. Visit http://localhost:3000/prompts
2. You should see **50 prompt templates** organized into **10 categories**:
   - 🐾 Animals (5 prompts)
   - 🌿 Nature & Landscapes (5 prompts)
   - 🚀 Sci-Fi & Tech (5 prompts)
   - ✨ Fantasy & Magic (5 prompts)
   - 👤 Portraits & People (5 prompts)
   - 🏛️ Architecture (5 prompts)
   - 🍽️ Food & Drinks (5 prompts)
   - 🎨 Abstract & Art (5 prompts)
   - 💼 Business & Marketing (5 prompts)
   - 👗 Fashion & Style (5 prompts)

## 🔧 Troubleshooting

### "DATABASE_URL is not set"
- Make sure `.env.development` exists in project root
- Check that DATABASE_URL is filled with actual connection string
- Restart the dev server: kill it and run `pnpm dev` again

### "Prompts already seeded"
If you need to re-seed:
1. Clear the table:
   ```sql
   DELETE FROM prompt_template;
   ```
2. Run seeding again

### "Failed to connect to database"
- Verify your DATABASE_URL is correct
- Check if your database allows connections from your IP
- For cloud databases, ensure SSL mode is included: `?sslmode=require`

### Empty /prompts page
1. Check browser console for errors
2. Verify seeding completed successfully
3. Check database has data:
   ```bash
   pnpm db:studio
   ```
   This opens Drizzle Studio where you can view your `prompt_template` table

## 📊 What Gets Seeded

The seed script inserts **50 high-quality prompt templates**:
- Each with a category, title, and detailed prompt
- Random initial likes (0-100) and uses (0-500) for social proof
- 10 featured prompts (1 per category)
- All data in English, ready for SEO

## 🎨 Example Prompts

Here are some examples of what gets seeded:

**Animals:**
> "A majestic lion with a flowing golden mane, standing on a rocky outcrop at sunset, dramatic lighting, photorealistic, 8k resolution"

**Sci-Fi:**
> "A futuristic cyberpunk cityscape at night, neon signs reflecting on wet streets, flying cars, holographic advertisements, blade runner style"

**Business:**
> "A modern minimalist product mockup scene, white background, soft shadows, professional studio lighting, e-commerce photography style"

## 🚀 Next Steps

After successful seeding:
1. Test the prompts page: http://localhost:3000/prompts
2. Try copying and using prompts
3. Proceed to **Phase 4: SEO Optimization**

---

**Need Help?** Check [SEEDING.md](./SEEDING.md) for the original seeding documentation.
