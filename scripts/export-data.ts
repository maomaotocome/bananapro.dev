/**
 * Export Database Data to JSON
 *
 * This script exports existing data from the database to JSON files
 * for backup and re-seeding purposes.
 */

import { db } from '@/core/db';
import { post, promptTemplate } from '@/config/db/schema';
import { eq } from 'drizzle-orm';
import * as fs from 'fs';
import * as path from 'path';

async function exportBlogs() {
  console.log('Exporting blog posts...');

  const blogs = await db()
    .select()
    .from(post)
    .where(eq(post.status, 'published'));

  const dataDir = path.join(process.cwd(), 'scripts', 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const blogsData = blogs.map((blog) => ({
    slug: blog.slug,
    type: blog.type,
    title: blog.title,
    description: blog.description,
    content: blog.content,
    categories: blog.categories,
    tags: blog.tags,
    authorName: blog.authorName,
    authorImage: blog.authorImage,
  }));

  fs.writeFileSync(
    path.join(dataDir, 'blogs.json'),
    JSON.stringify(blogsData, null, 2)
  );

  console.log(`✓ Exported ${blogs.length} blog posts to scripts/data/blogs.json`);
}

async function exportPrompts() {
  console.log('Exporting prompt templates...');

  const prompts = await db()
    .select()
    .from(promptTemplate)
    .where(eq(promptTemplate.status, 'active'));

  const dataDir = path.join(process.cwd(), 'scripts', 'data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const promptsData = prompts.map((prompt) => ({
    category: prompt.category,
    title: prompt.title,
    prompt: prompt.prompt,
    negativePrompt: prompt.negativePrompt,
    tags: prompt.tags,
    recommendedResolution: prompt.recommendedResolution,
    recommendedAspectRatio: prompt.recommendedAspectRatio,
    isFeatured: prompt.isFeatured,
  }));

  fs.writeFileSync(
    path.join(dataDir, 'prompts.json'),
    JSON.stringify(promptsData, null, 2)
  );

  console.log(`✓ Exported ${prompts.length} prompt templates to scripts/data/prompts.json`);
}

async function main() {
  try {
    console.log('Starting data export...\n');

    await exportBlogs();
    await exportPrompts();

    console.log('\n✓ Data export complete!');
    console.log('\nTo restore data, run:');
    console.log('  pnpm tsx scripts/seed-database.ts');

    process.exit(0);
  } catch (error) {
    console.error('✗ Export failed:', error);
    process.exit(1);
  }
}

main();
