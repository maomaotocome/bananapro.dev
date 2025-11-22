/**
 * Local Database Seeding Script
 *
 * SECURITY: This script runs locally via command line, not as a public HTTP endpoint.
 *
 * Usage:
 *   pnpm tsx scripts/seed-database.ts
 *
 * For production seeding, use:
 *   - Admin-authenticated endpoints with proper RBAC
 *   - Database migration scripts in CI/CD pipeline
 *   - CMS/admin dashboard with role-based access
 */

import { db } from '@/core/db';
import { user, post, promptTemplate } from '@/config/db/schema';
import { getUuid } from '@/shared/lib/hash';
import { PostType, PostStatus } from '@/shared/models/post';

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
    console.log('✓ Blog posts already seeded');
    return;
  }

  console.log('Seeding blog posts...');
  // Note: Blog post content omitted for brevity
  // In production, load from JSON/YAML files or CMS

  const posts = [
    {
      id: getUuid(),
      userId,
      slug: 'example-post',
      type: PostType.ARTICLE,
      title: 'Example Blog Post',
      description: 'Example description',
      content: '# Example Content',
      status: PostStatus.PUBLISHED,
      authorName: 'Banana Pro Team',
      authorImage: '/logo.png',
      sort: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
      parentId: null,
      image: null,
      categories: null,
      tags: null,
    },
  ];

  await db().insert(post).values(posts);
  console.log(`✓ Seeded ${posts.length} blog posts`);
}

async function seedPrompts() {
  console.log('Checking for existing prompts...');
  const existing = await db().select().from(promptTemplate).limit(1);

  if (existing.length > 0) {
    console.log('✓ Prompts already seeded');
    return;
  }

  console.log('Seeding prompt templates...');
  // In production, load from JSON/YAML files

  const prompts = [
    {
      id: getUuid(),
      userId: null, // Admin-created
      category: 'animals',
      title: 'Example Prompt',
      prompt: 'A stunning AI-generated image',
      likes: 0,
      uses: 0,
      isFeatured: false,
      status: 'active',
      isPublic: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: null,
      negativePrompt: null,
      tags: null,
      coverImage: null,
      exampleImageUrl: null,
      recommendedResolution: null,
      recommendedAspectRatio: null,
    },
  ];

  await db().insert(promptTemplate).values(prompts);
  console.log(`✓ Seeded ${prompts.length} prompt templates`);
}

async function main() {
  try {
    console.log('Starting database seeding...\n');

    const userId = await seedUser();
    await seedBlogs(userId);
    await seedPrompts();

    console.log('\n✓ Database seeding complete!');
    process.exit(0);
  } catch (error) {
    console.error('✗ Seeding failed:', error);
    process.exit(1);
  }
}

main();
