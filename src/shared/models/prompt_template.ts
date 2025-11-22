import { and, count, desc, eq, inArray, sql } from 'drizzle-orm';

import { db } from '@/core/db';
import { promptTemplate } from '@/config/db/schema';

export type PromptTemplate = typeof promptTemplate.$inferSelect;
export type NewPromptTemplate = typeof promptTemplate.$inferInsert;
export type UpdatePromptTemplate = Partial<
  Omit<NewPromptTemplate, 'id' | 'createdAt'>
>;

export enum PromptCategory {
  ANIMALS = 'animals',
  NATURE = 'nature',
  SCIFI = 'sci-fi',
  FANTASY = 'fantasy',
  PORTRAITS = 'portraits',
  ARCHITECTURE = 'architecture',
  FOOD = 'food',
  ABSTRACT = 'abstract',
  BUSINESS = 'business',
  FASHION = 'fashion',
}

export const PROMPT_CATEGORIES = [
  { value: PromptCategory.ANIMALS, label: 'Animals', icon: '🐾' },
  { value: PromptCategory.NATURE, label: 'Nature & Landscapes', icon: '🌿' },
  { value: PromptCategory.SCIFI, label: 'Sci-Fi & Tech', icon: '🚀' },
  { value: PromptCategory.FANTASY, label: 'Fantasy & Magic', icon: '✨' },
  { value: PromptCategory.PORTRAITS, label: 'Portraits & People', icon: '👤' },
  { value: PromptCategory.ARCHITECTURE, label: 'Architecture', icon: '🏛️' },
  { value: PromptCategory.FOOD, label: 'Food & Drinks', icon: '🍽️' },
  { value: PromptCategory.ABSTRACT, label: 'Abstract & Art', icon: '🎨' },
  { value: PromptCategory.BUSINESS, label: 'Business & Marketing', icon: '💼' },
  { value: PromptCategory.FASHION, label: 'Fashion & Style', icon: '👗' },
];

/**
 * Create a new prompt template
 */
export async function createPromptTemplate(
  data: NewPromptTemplate
): Promise<PromptTemplate> {
  const [result] = await db().insert(promptTemplate).values(data).returning();
  return result;
}

/**
 * Update a prompt template
 */
export async function updatePromptTemplate(
  id: string,
  data: UpdatePromptTemplate
): Promise<PromptTemplate | null> {
  const [result] = await db()
    .update(promptTemplate)
    .set(data)
    .where(eq(promptTemplate.id, id))
    .returning();
  return result || null;
}

/**
 * Get prompt template by ID
 */
export async function getPromptTemplateById(
  id: string
): Promise<PromptTemplate | null> {
  const [result] = await db()
    .select()
    .from(promptTemplate)
    .where(eq(promptTemplate.id, id))
    .limit(1);
  return result || null;
}

/**
 * Get all prompt templates with optional filtering
 */
export async function getPromptTemplates({
  category,
  isFeatured,
  page = 1,
  limit = 50,
}: {
  category?: string;
  isFeatured?: boolean;
  page?: number;
  limit?: number;
} = {}): Promise<PromptTemplate[]> {
  return db()
    .select()
    .from(promptTemplate)
    .where(
      and(
        category ? eq(promptTemplate.category, category) : undefined,
        isFeatured !== undefined
          ? eq(promptTemplate.isFeatured, isFeatured)
          : undefined
      )
    )
    .orderBy(
      desc(promptTemplate.isFeatured),
      desc(promptTemplate.uses),
      desc(promptTemplate.likes)
    )
    .limit(limit)
    .offset((page - 1) * limit);
}

/**
 * Get prompt templates count
 */
export async function getPromptTemplatesCount({
  category,
  isFeatured,
}: {
  category?: string;
  isFeatured?: boolean;
} = {}): Promise<number> {
  const [result] = await db()
    .select({ count: count() })
    .from(promptTemplate)
    .where(
      and(
        category ? eq(promptTemplate.category, category) : undefined,
        isFeatured !== undefined
          ? eq(promptTemplate.isFeatured, isFeatured)
          : undefined
      )
    );
  return result?.count || 0;
}

/**
 * Get featured prompt templates
 */
export async function getFeaturedPromptTemplates(
  limit: number = 8
): Promise<PromptTemplate[]> {
  return db()
    .select()
    .from(promptTemplate)
    .where(eq(promptTemplate.isFeatured, true))
    .orderBy(desc(promptTemplate.uses), desc(promptTemplate.likes))
    .limit(limit);
}

/**
 * Get templates grouped by category
 */
export async function getPromptTemplatesByCategory(): Promise<
  Record<string, PromptTemplate[]>
> {
  const allTemplates = await db()
    .select()
    .from(promptTemplate)
    .orderBy(desc(promptTemplate.uses), desc(promptTemplate.likes));

  const grouped: Record<string, PromptTemplate[]> = {};

  for (const template of allTemplates) {
    if (!grouped[template.category]) {
      grouped[template.category] = [];
    }
    grouped[template.category].push(template);
  }

  return grouped;
}

/**
 * Increment use count for a template
 */
export async function incrementPromptTemplateUses(id: string): Promise<void> {
  await db()
    .update(promptTemplate)
    .set({ uses: sql`${promptTemplate.uses} + 1` })
    .where(eq(promptTemplate.id, id));
}

/**
 * Increment like count for a template
 */
export async function incrementPromptTemplateLikes(id: string): Promise<void> {
  await db()
    .update(promptTemplate)
    .set({ likes: sql`${promptTemplate.likes} + 1` })
    .where(eq(promptTemplate.id, id));
}

/**
 * Get popular templates (most used)
 */
export async function getPopularPromptTemplates(
  limit: number = 10
): Promise<PromptTemplate[]> {
  return db()
    .select()
    .from(promptTemplate)
    .orderBy(desc(promptTemplate.uses), desc(promptTemplate.likes))
    .limit(limit);
}
