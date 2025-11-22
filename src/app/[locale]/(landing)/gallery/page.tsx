import { setRequestLocale } from 'next-intl/server';
import { Metadata } from 'next';

import { GalleryGrid } from '@/shared/blocks/gallery/gallery-grid';
import { envConfigs } from '@/config';

export const metadata: Metadata = {
  title: 'AI Image Gallery - Stunning Nano Banana Pro Creations | 4K Quality',
  description:
    'Explore our AI image gallery featuring stunning creations made with Nano Banana Pro. Browse 4K images with 94% text accuracy, discover creative prompts, and get inspired by community masterpieces. All images available for commercial use.',
  keywords: [
    'ai image gallery',
    'nano banana pro gallery',
    'ai art gallery',
    '4k ai images',
    'ai generated images',
    'creative ai inspiration',
    'text rendering ai images',
    'commercial ai images',
    'photorealistic ai gallery',
    'gemini 3 pro image gallery',
    'ai image examples',
    'best ai images',
  ],
  openGraph: {
    title: 'AI Image Gallery - Stunning Nano Banana Pro Creations',
    description:
      'Explore stunning 4K AI-generated images with 94% text accuracy. Get inspired by our community\'s best creations.',
    type: 'website',
    images: [`${envConfigs.app_url}/logo.png`],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AI Image Gallery - Nano Banana Pro Creations',
    description:
      'Browse stunning 4K AI images created by our community. Find inspiration for your next project.',
    images: [`${envConfigs.app_url}/logo.png`],
  },
};

export default async function GalleryPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ sort?: string; page?: string }>;
}) {
  const { locale } = await params;
  const { sort = 'latest', page = '1' } = await searchParams;

  setRequestLocale(locale);

  // Schema.org structured data for SEO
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
    ],
  };

  const imageGallerySchema = {
    '@context': 'https://schema.org',
    '@type': 'ImageGallery',
    name: 'Nano Banana Pro AI Image Gallery',
    description:
      'Gallery of stunning AI-generated images created with Nano Banana Pro, featuring 4K resolution and 94% text rendering accuracy.',
    url: `${envConfigs.app_url}/gallery`,
    isPartOf: {
      '@type': 'WebSite',
      name: 'Banana Pro',
      url: envConfigs.app_url,
    },
    about: {
      '@type': 'Thing',
      name: 'AI Image Generation',
      description:
        'High-quality AI-generated images created with Google Nano Banana Pro (Gemini 3 Pro Image)',
    },
  };

  const collectionPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'AI Image Gallery - Nano Banana Pro Creations',
    description:
      'Browse stunning 4K AI images with 94% text accuracy. Explore community creations and discover prompts.',
    url: `${envConfigs.app_url}/gallery`,
    isPartOf: {
      '@type': 'WebSite',
      name: 'Banana Pro',
      url: envConfigs.app_url,
    },
  };

  return (
    <>
      {/* Schema.org JSON-LD for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(imageGallerySchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(collectionPageSchema),
        }}
      />

      {/* Header Section */}
      <section className="border-b bg-gradient-to-b from-purple-50/50 to-white dark:from-purple-950/50 dark:to-background py-12 md:py-16">
        <div className="container">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
              AI Image Gallery - Nano Banana Pro Creations
            </h1>
            <p className="text-muted-foreground text-lg sm:text-xl">
              Discover stunning 4K AI-generated images with 94% text rendering accuracy.
              Get inspired by our community's masterpieces and find prompts for your next creative project.
            </p>
          </div>
        </div>
      </section>

      {/* Gallery Grid with Filters */}
      <GalleryGrid initialSort={sort} initialPage={parseInt(page, 10)} />
    </>
  );
}
