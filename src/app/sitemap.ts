import { MetadataRoute } from 'next';

import { envConfigs } from '@/config';
import { db } from '@/core/db';
import { imageTask, post } from '@/config/db/schema';
import { eq } from 'drizzle-orm';
import { PROMPT_CATEGORIES } from '@/shared/models/prompt_template';

export const dynamic = 'force-dynamic';
export const revalidate = 3600; // Revalidate every hour

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = envConfigs.app_url || 'http://localhost:3000';

  // Static pages with priority and change frequency
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/nano-banana-pro`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/prompts`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/gallery`,
      lastModified: new Date(),
      changeFrequency: 'hourly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/pricing`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/activity`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/settings`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.3,
    },
  ];

  // Prompt categories
  const promptCategoryPages: MetadataRoute.Sitemap = PROMPT_CATEGORIES.map(
    (category) => ({
      url: `${baseUrl}/prompts?category=${category.value}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
    })
  );

  try {
    // Fetch published gallery images (public images only)
    const galleryImages = await db()
      .select({
        slug: imageTask.slug,
        updatedAt: imageTask.updatedAt,
      })
      .from(imageTask)
      .where(eq(imageTask.isPublic, true))
      .limit(1000); // Limit to prevent sitemap from being too large

    const galleryPages: MetadataRoute.Sitemap = galleryImages.map((image) => ({
      url: `${baseUrl}/gallery/${image.slug}`,
      lastModified: image.updatedAt || new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    }));

    // Fetch published blog posts
    const blogPosts = await db()
      .select({
        slug: post.slug,
        updatedAt: post.updatedAt,
      })
      .from(post)
      .where(eq(post.status, 'published'))
      .limit(500);

    const blogPages: MetadataRoute.Sitemap = blogPosts.map((blogPost) => ({
      url: `${baseUrl}/blog/${blogPost.slug}`,
      lastModified: blogPost.updatedAt || new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }));

    // Combine all pages
    return [
      ...staticPages,
      ...promptCategoryPages,
      ...galleryPages,
      ...blogPages,
    ];
  } catch (error) {
    console.error('Error generating sitemap:', error);
    // Return at least static pages if database query fails
    return [...staticPages, ...promptCategoryPages];
  }
}
