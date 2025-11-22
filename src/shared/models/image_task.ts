import { and, desc, eq, sql } from 'drizzle-orm';

import { getDB } from '@/config/db';
import { imageTask } from '@/config/db/schema';
import type { ImageResolution, AspectRatio } from '@/lib/gemini';

export type ImageTask = typeof imageTask.$inferSelect;
export type NewImageTask = typeof imageTask.$inferInsert;

/**
 * Create a new image generation task
 */
export async function createImageTask(task: NewImageTask): Promise<ImageTask> {
  const db = await getDB();
  const [newTask] = await db.insert(imageTask).values(task).returning();
  return newTask;
}

/**
 * Get image task by ID
 */
export async function getImageTaskById(id: string): Promise<ImageTask | null> {
  const db = await getDB();
  const [task] = await db
    .select()
    .from(imageTask)
    .where(eq(imageTask.id, id))
    .limit(1);
  return task || null;
}

/**
 * Get image task by slug (for /gallery/[slug] pages)
 */
export async function getImageTaskBySlug(
  slug: string
): Promise<ImageTask | null> {
  const db = await getDB();
  const [task] = await db
    .select()
    .from(imageTask)
    .where(and(eq(imageTask.slug, slug), eq(imageTask.isPublic, true)))
    .limit(1);
  return task || null;
}

/**
 * Update image task
 */
export async function updateImageTask(
  id: string,
  updates: Partial<NewImageTask>
): Promise<ImageTask | null> {
  const db = await getDB();
  const [updated] = await db
    .update(imageTask)
    .set(updates)
    .where(eq(imageTask.id, id))
    .returning();
  return updated || null;
}

/**
 * Get user's image tasks
 */
export async function getUserImageTasks(
  userId: string,
  limit: number = 20,
  offset: number = 0
): Promise<ImageTask[]> {
  const db = await getDB();
  return db
    .select()
    .from(imageTask)
    .where(eq(imageTask.userId, userId))
    .orderBy(desc(imageTask.createdAt))
    .limit(limit)
    .offset(offset);
}

/**
 * Get latest public gallery images (for "Today's Gallery")
 */
export async function getLatestGalleryImages(
  limit: number = 8,
  offset: number = 0
): Promise<ImageTask[]> {
  const db = await getDB();
  return db
    .select()
    .from(imageTask)
    .where(
      and(
        eq(imageTask.isPublic, true),
        eq(imageTask.status, 'completed')
      )
    )
    .orderBy(desc(imageTask.createdAt))
    .limit(limit)
    .offset(offset);
}

/**
 * Get most viewed gallery images (sorted by views)
 */
export async function getMostViewedGalleryImages(
  limit: number = 20,
  offset: number = 0
): Promise<ImageTask[]> {
  const db = await getDB();
  return db
    .select()
    .from(imageTask)
    .where(
      and(
        eq(imageTask.isPublic, true),
        eq(imageTask.status, 'completed')
      )
    )
    .orderBy(desc(imageTask.views), desc(imageTask.createdAt))
    .limit(limit)
    .offset(offset);
}

/**
 * Get most popular gallery images (sorted by likes, then views)
 */
export async function getMostPopularGalleryImages(
  limit: number = 20,
  offset: number = 0
): Promise<ImageTask[]> {
  const db = await getDB();
  return db
    .select()
    .from(imageTask)
    .where(
      and(
        eq(imageTask.isPublic, true),
        eq(imageTask.status, 'completed')
      )
    )
    .orderBy(desc(imageTask.likes), desc(imageTask.views), desc(imageTask.createdAt))
    .limit(limit)
    .offset(offset);
}

/**
 * Increment view count for an image task
 */
export async function incrementImageTaskViews(id: string): Promise<void> {
  const db = await getDB();
  await db
    .update(imageTask)
    .set({ views: sql`${imageTask.views} + 1` })
    .where(eq(imageTask.id, id));
}

/**
 * Increment like count for an image task
 */
export async function incrementImageTaskLikes(id: string): Promise<void> {
  const db = await getDB();
  await db
    .update(imageTask)
    .set({ likes: sql`${imageTask.likes} + 1` })
    .where(eq(imageTask.id, id));
}

/**
 * Check if a slug already exists
 */
export async function isSlugExists(slug: string): Promise<boolean> {
  const db = await getDB();
  const [existing] = await db
    .select({ id: imageTask.id })
    .from(imageTask)
    .where(eq(imageTask.slug, slug))
    .limit(1);
  return !!existing;
}
