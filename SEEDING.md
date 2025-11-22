# Database Seeding Guide

This guide explains how to populate the database with sample data for the Nano Banana Pro project.

## Prompt Templates Seeding

The project includes 50 curated prompt templates across 10 categories that need to be added to the database.

### Method 1: Using the API Endpoint (Recommended)

1. **Start the development server:**
   ```bash
   pnpm dev
   ```

2. **Trigger the seed via API:**

   Option A - Using curl:
   ```bash
   curl -X POST http://localhost:3000/api/seed-prompts
   ```

   Option B - Using the bash script:
   ```bash
   chmod +x scripts/seed.sh
   ./scripts/seed.sh
   ```

   Option C - Open in browser:
   ```
   Navigate to http://localhost:3000/api/seed-prompts
   and use a browser extension like REST Client to make a POST request
   ```

3. **Verify the seeding:**
   - Visit http://localhost:3000/prompts
   - You should see 50 prompt templates organized by category

### Method 2: Using the TypeScript Script (Alternative)

If you prefer to use the original TypeScript script:

```bash
npx tsx scripts/seed-prompts.ts
```

Note: This requires tsx to be installed and properly configured to resolve path aliases.

## Expected Result

After successful seeding, you should see:
- **50 total prompt templates**
- **10 categories:**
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
- **10 featured prompts** (1 per category)
- Random initial likes and uses counts for social proof

## Troubleshooting

### "Prompts already seeded"
If you see this message, the database already contains prompt templates. The API endpoint prevents duplicate seeding.

To re-seed:
1. Clear the `prompt_template` table in your database
2. Run the seed command again

### "Failed to seed prompts"
Check the following:
- Development server is running on port 3000
- Database connection is properly configured in `.env`
- Database migrations have been run: `pnpm db:push` or `pnpm db:generate && pnpm db:migrate`

### Empty /prompts page
If the /prompts page shows "No prompts available yet":
1. Check if seeding was successful (look for success message)
2. Verify database connection
3. Check browser console for any API errors

## Production Deployment

For production environments, you should:

1. Run the seed during deployment setup:
   ```bash
   # In your deployment script
   curl -X POST https://your-domain.com/api/seed-prompts
   ```

2. Or use database migration tools to insert the data directly

3. Consider disabling the `/api/seed-prompts` endpoint in production or add authentication

## Database Schema

The `prompt_template` table structure:
```typescript
{
  id: string (UUID)
  category: string (animals, nature, sci-fi, etc.)
  title: string
  prompt: string
  coverImage: string | null
  likes: number
  uses: number
  isFeatured: boolean
  createdAt: Date
  updatedAt: Date
}
```
