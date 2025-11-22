/**
 * Local Database Seeding Script
 *
 * SECURITY: This script runs locally via command line, not as a public HTTP endpoint.
 *
 * Usage:
 *   pnpm tsx scripts/seed-database.ts
 *
 * Data source: scripts/data/*.json files (exported from production database)
 */

import { db } from '@/core/db';
import { user, post, promptTemplate } from '@/config/db/schema';
import { getUuid } from '@/shared/lib/hash';
import { PostStatus } from '@/shared/models/post';
import * as fs from 'fs';
import * as path from 'path';

// Load data from JSON files
function loadBlogs() {
  const filePath = path.join(process.cwd(), 'scripts', 'data', 'blogs.json');
  if (!fs.existsSync(filePath)) {
    console.warn('⚠️  blogs.json not found');
    return [];
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function loadPrompts() {
  const filePath = path.join(process.cwd(), 'scripts', 'data', 'prompts.json');
  if (!fs.existsSync(filePath)) {
    console.warn('⚠️  prompts.json not found');
    return [];
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

async function seedUser() {
  console.log('Checking for existing users...');
  const existing = await db().select().from(user).limit(1);

  if (existing.length > 0) {
    console.log('✓ User already exists:', existing[0].email);
    return existing[0].id;
  }

  console.log('Creating test user...');
  const [newUser] = await db()
    .insert(user)
    .values({
      id: getUuid(),
      name: 'Banana Pro Team',
      email: 'team@bananapro.dev',
      emailVerified: true,
      image: '/logo.png',
    })
    .returning();

  console.log('✓ User created:', newUser.email);
  return newUser.id;
}

async function seedBlogs(userId: string) {
  console.log('Checking for existing blog posts...');
  const existing = await db().select().from(post).limit(1);

  if (existing.length > 0) {
    console.log('✓ Blog posts already seeded:', existing.length);
    return;
  }

  const blogsData = loadBlogs();
  if (blogsData.length === 0) {
    console.warn('⚠️  No blog data to seed');
    return;
  }

  console.log('Seeding blog posts...');
  const posts = blogsData.map((blog: any) => ({
    id: getUuid(),
    userId,
    slug: blog.slug,
    type: blog.type,
    title: blog.title,
    description: blog.description,
    content: blog.content,
    categories: blog.categories,
    tags: blog.tags,
    authorName: blog.authorName || 'Banana Pro Team',
    authorImage: blog.authorImage || '/logo.png',
    status: PostStatus.PUBLISHED,
    sort: 0,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
    parentId: null,
    image: null,
  }));

  await db().insert(post).values(posts);
  console.log(`✓ Seeded ${posts.length} blog posts`);
}

async function seedPrompts() {
  console.log('Checking for existing prompts...');
  const existing = await db().select().from(promptTemplate).limit(1);

  if (existing.length > 0) {
    console.log('✓ Prompts already seeded:', existing.length);
    return;
  }

  const promptsData = loadPrompts();
  if (promptsData.length === 0) {
    console.warn('⚠️  No prompt data to seed');
    return;
  }

  console.log('Seeding prompt templates...');
  const prompts = promptsData.map((template: any) => ({
    id: getUuid(),
    userId: null,
    category: template.category,
    title: template.title,
    prompt: template.prompt,
    negativePrompt: template.negativePrompt || null,
    tags: template.tags || null,
    coverImage: null,
    exampleImageUrl: null,
    recommendedResolution: template.recommendedResolution || null,
    recommendedAspectRatio: template.recommendedAspectRatio || null,
    likes: Math.floor(Math.random() * 100),
    uses: Math.floor(Math.random() * 500),
    isFeatured: template.isFeatured || false,
    status: 'active',
    isPublic: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    deletedAt: null,
  }));

  await db().insert(promptTemplate).values(prompts);
  console.log(`✓ Seeded ${prompts.length} prompt templates`);
}

async function main() {
  try {
    console.log('\n╔══════════════════════════════════════╗');
    console.log('║  Banana Pro Database Seeding         ║');
    console.log('╚══════════════════════════════════════╝\n');

    const userId = await seedUser();
    await seedBlogs(userId);
    await seedPrompts();

    console.log('\n✓ Database seeding complete!\n');
    process.exit(0);
  } catch (error) {
    console.error('\n✗ Seeding failed:', error);
    process.exit(1);
  }
}

main();
