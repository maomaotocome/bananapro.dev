import { envConfigs } from '@/config';
import { db } from '@/core/db';
import { imageTask } from '@/config/db/schema';
import { eq } from 'drizzle-orm';

export const dynamic = 'force-dynamic';
export const revalidate = 3600; // Revalidate every hour

export async function GET() {
  const baseUrl = envConfigs.app_url || 'http://localhost:3000';

  try {
    // Fetch public gallery images
    const galleryImages = await db()
      .select({
        slug: imageTask.slug,
        prompt: imageTask.prompt,
        imageUrls: imageTask.imageUrls,
        resolution: imageTask.resolution,
        aspectRatio: imageTask.aspectRatio,
        updatedAt: imageTask.updatedAt,
      })
      .from(imageTask)
      .where(eq(imageTask.isPublic, true))
      .limit(1000); // Google recommends max 50,000 URLs per sitemap

    // Build image sitemap XML
    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${galleryImages
  .map((image) => {
    // Parse image URLs
    let imageUrls: string[] = [];
    try {
      imageUrls = JSON.parse(image.imageUrls || '[]');
    } catch (e) {
      console.error('Failed to parse image URLs:', e);
    }

    if (imageUrls.length === 0) return '';

    // Get first image URL
    const imageUrl = imageUrls[0];

    // Sanitize prompt for XML (escape special characters)
    const sanitizedPrompt = (image.prompt || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');

    const title = sanitizedPrompt.substring(0, 100);
    const caption = `AI-generated image created with Nano Banana Pro: ${sanitizedPrompt}`;

    return `  <url>
    <loc>${baseUrl}/gallery/${image.slug}</loc>
    <lastmod>${(image.updatedAt || new Date()).toISOString()}</lastmod>
    <image:image>
      <image:loc>${imageUrl}</image:loc>
      <image:title>${title}</image:title>
      <image:caption>${caption.substring(0, 256)}</image:caption>
      <image:geo_location>Worldwide</image:geo_location>
      <image:license>${baseUrl}/terms-of-service</image:license>
    </image:image>
  </url>`;
  })
  .filter((entry) => entry !== '')
  .join('\n')}
</urlset>`;

    return new Response(sitemap, {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=3600, s-maxage=3600',
      },
    });
  } catch (error) {
    console.error('Error generating image sitemap:', error);

    // Return empty sitemap on error
    const emptySitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
</urlset>`;

    return new Response(emptySitemap, {
      headers: {
        'Content-Type': 'application/xml',
      },
      status: 500,
    });
  }
}
