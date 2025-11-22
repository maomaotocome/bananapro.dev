import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import type { Metadata } from 'next';

import { getImageTaskBySlug, incrementImageTaskViews } from '@/shared/models/image_task';
import { GalleryDetailContent } from '@/shared/blocks/gallery/gallery-detail-content';
import { extractKeywords } from '@/shared/lib/slugify';
import { envConfigs } from '@/config';

interface GalleryDetailPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: GalleryDetailPageProps): Promise<Metadata> {
  const { slug } = await params;

  const imageTask = await getImageTaskBySlug(slug);

  if (!imageTask) {
    return {
      title: 'Image Not Found',
    };
  }

  // Parse first image URL
  let imageUrl = '';
  try {
    const urls = JSON.parse(imageTask.imageUrls || '[]');
    imageUrl = urls[0] || '';
  } catch (e) {
    console.error('Failed to parse image URLs:', e);
  }

  // Extract keywords from prompt for meta keywords
  const keywords = extractKeywords(imageTask.prompt, 10);

  // Generate SEO-optimized title
  const title = `${imageTask.prompt.substring(0, 60)}${imageTask.prompt.length > 60 ? '...' : ''} - AI Generated Image`;

  // Generate description
  const description = `View this stunning AI-generated image created with Nano Banana Pro: "${imageTask.prompt}". ${imageTask.resolution?.toUpperCase()} resolution, ${imageTask.aspectRatio} aspect ratio. Create similar images for free!`;

  return {
    title,
    description,
    keywords: [
      ...keywords,
      'nano banana pro',
      'ai image generator',
      'ai art',
      `${imageTask.resolution} resolution`,
    ],
    openGraph: {
      title,
      description,
      type: 'website',
      images: imageUrl
        ? [
            {
              url: imageUrl,
              width: 1024,
              height: 1024,
              alt: imageTask.prompt,
            },
          ]
        : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: imageUrl ? [imageUrl] : undefined,
    },
  };
}

export default async function GalleryDetailPage({
  params,
}: GalleryDetailPageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const imageTask = await getImageTaskBySlug(slug);

  if (!imageTask || !imageTask.isPublic) {
    notFound();
  }

  // Increment view count (fire and forget - don't await to avoid blocking render)
  incrementImageTaskViews(imageTask.id).catch((err) =>
    console.error('Failed to increment views:', err)
  );

  // Parse image URLs
  let imageUrls: string[] = [];
  try {
    imageUrls = JSON.parse(imageTask.imageUrls || '[]');
  } catch (e) {
    console.error('Failed to parse image URLs:', e);
  }

  if (imageUrls.length === 0) {
    notFound();
  }

  // Generate Schema.org JSON-LD markup for SEO
  const imageUrl = imageUrls[0];
  const pageUrl = `${envConfigs.app_url}/gallery/${slug}`;

  const imageObjectSchema = {
    '@context': 'https://schema.org',
    '@type': 'ImageObject',
    contentUrl: imageUrl,
    url: pageUrl,
    name: imageTask.prompt,
    description: `AI-generated image: ${imageTask.prompt}`,
    creator: {
      '@type': 'Organization',
      name: envConfigs.app_name,
    },
    datePublished: imageTask.createdAt?.toISOString(),
    width: '1024px',
    height: '1024px',
    interactionStatistic: [
      {
        '@type': 'InteractionCounter',
        interactionType: 'https://schema.org/ViewAction',
        userInteractionCount: imageTask.views || 0,
      },
      {
        '@type': 'InteractionCounter',
        interactionType: 'https://schema.org/LikeAction',
        userInteractionCount: imageTask.likes || 0,
      },
    ],
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: envConfigs.app_url,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Gallery',
        item: `${envConfigs.app_url}/gallery`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: imageTask.prompt.substring(0, 50),
        item: pageUrl,
      },
    ],
  };

  return (
    <>
      {/* Schema.org JSON-LD for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(imageObjectSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema),
        }}
      />

      {/* Page Content */}
      <GalleryDetailContent imageTask={imageTask} imageUrls={imageUrls} />
    </>
  );
}
