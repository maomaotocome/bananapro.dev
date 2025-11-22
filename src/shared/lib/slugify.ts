/**
 * Slugify utility for converting prompts to SEO-friendly URL slugs
 * Used for /gallery/[slug] pages
 *
 * Example:
 * Input: "a majestic lion wearing a crown on a throne"
 * Output: "majestic-lion-wearing-crown-throne"
 */

// English stop words to remove for cleaner slugs
const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from',
  'has', 'he', 'in', 'is', 'it', 'its', 'of', 'on', 'that', 'the',
  'to', 'was', 'will', 'with', 'the', 'this', 'but', 'they', 'have',
  'had', 'what', 'when', 'where', 'who', 'which', 'why', 'how',
]);

/**
 * Convert a prompt text to a URL-friendly slug
 * @param prompt - The input prompt text
 * @param maxLength - Maximum slug length (default: 100)
 * @returns SEO-friendly slug
 */
export function promptToSlug(prompt: string, maxLength: number = 100): string {
  return prompt
    .toLowerCase()
    .trim()
    // Remove special characters except spaces, hyphens, and alphanumeric
    .replace(/[^a-z0-9\s-]/g, '')
    // Split into words
    .split(/\s+/)
    // Remove stop words
    .filter((word) => word && !STOP_WORDS.has(word))
    // Join with hyphens
    .join('-')
    // Replace multiple hyphens with single hyphen
    .replace(/-+/g, '-')
    // Remove leading/trailing hyphens
    .replace(/^-|-$/g, '')
    // Limit length
    .substring(0, maxLength)
    // Ensure no trailing hyphen after substring
    .replace(/-$/g, '');
}

/**
 * Generate a unique slug by appending a short hash if needed
 * @param baseSlug - The base slug
 * @param existingSlugs - Array of existing slugs to check against
 * @returns Unique slug
 */
export function ensureUniqueSlug(
  baseSlug: string,
  existingSlugs: string[]
): string {
  if (!existingSlugs.includes(baseSlug)) {
    return baseSlug;
  }

  // Append a short random string to make it unique
  const randomSuffix = Math.random().toString(36).substring(2, 8);
  return `${baseSlug}-${randomSuffix}`;
}

/**
 * Extract keywords from prompt for SEO meta tags
 * @param prompt - The input prompt text
 * @param maxKeywords - Maximum number of keywords (default: 10)
 * @returns Array of keywords
 */
export function extractKeywords(
  prompt: string,
  maxKeywords: number = 10
): string[] {
  return prompt
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !STOP_WORDS.has(word))
    .slice(0, maxKeywords);
}

/**
 * Validate if a slug meets requirements
 * @param slug - The slug to validate
 * @returns true if valid
 */
export function isValidSlug(slug: string): boolean {
  // Must be 3-100 characters, lowercase alphanumeric with hyphens
  const slugRegex = /^[a-z0-9]([a-z0-9-]{1,98}[a-z0-9])?$/;
  return slugRegex.test(slug);
}
