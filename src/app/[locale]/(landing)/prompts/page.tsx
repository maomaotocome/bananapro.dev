import { setRequestLocale } from 'next-intl/server';
import type { Metadata } from 'next';

import { PromptLibraryContent } from '@/shared/blocks/prompts/prompt-library-content';
import {
  getPromptTemplatesByCategory,
  PROMPT_CATEGORIES,
} from '@/shared/models/prompt_template';
import { envConfigs } from '@/config';

export const metadata: Metadata = {
  title: '50+ AI Image Prompts Library for Nano Banana Pro | Free Prompt Templates',
  description:
    'Browse 50+ curated AI image prompts for Nano Banana Pro across 10 categories: Animals, Sci-Fi, Fantasy, Business, Nature, and more. Perfect for creating stunning 4K images with 94% text accuracy. Copy and use instantly!',
  keywords: [
    'ai image prompts',
    'nano banana pro prompts',
    'best ai art prompts',
    'image generation prompts',
    'creative prompts library',
    'free ai prompts',
    '4k image prompts',
    'text rendering prompts',
    'midjourney alternative prompts',
    'gemini 3 pro image prompts',
    'photorealistic ai prompts',
    'commercial ai image prompts',
  ],
  openGraph: {
    title: '50+ AI Image Prompts Library - Nano Banana Pro',
    description:
      'Browse 50+ curated prompt templates across 10 categories for stunning AI image generation with 94% text accuracy.',
    type: 'website',
    images: [`${envConfigs.app_url}/logo.png`],
  },
  twitter: {
    card: 'summary_large_image',
    title: '50+ AI Image Prompts Library - Nano Banana Pro',
    description:
      'Browse 50+ curated prompt templates for stunning AI image generation.',
    images: [`${envConfigs.app_url}/logo.png`],
  },
};

export default async function PromptsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const { locale } = await params;
  const { category } = await searchParams;

  setRequestLocale(locale);

  // Fetch prompts grouped by category
  const templatesByCategory = await getPromptTemplatesByCategory();

  // Calculate total prompts
  const totalPrompts = Object.values(templatesByCategory).reduce(
    (sum, prompts) => sum + prompts.length,
    0
  );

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
        name: 'Prompts Library',
        item: `${envConfigs.app_url}/prompts`,
      },
    ],
  };

  const collectionPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'AI Image Prompts Library for Nano Banana Pro',
    description:
      'Browse 50+ curated AI image prompts across 10 categories for creating stunning images with Nano Banana Pro.',
    url: `${envConfigs.app_url}/prompts`,
    isPartOf: {
      '@type': 'WebSite',
      name: 'Banana Pro',
      url: envConfigs.app_url,
    },
    numberOfItems: totalPrompts,
    about: {
      '@type': 'Thing',
      name: 'AI Image Generation Prompts',
      description:
        'Curated prompts for generating high-quality AI images with perfect text rendering.',
    },
  };

  // Create ItemList for featured prompts
  const allPrompts = Object.values(templatesByCategory).flat();
  const featuredPrompts = allPrompts.filter((p) => p.isFeatured).slice(0, 10);

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Featured AI Image Prompts',
    description: 'Top-rated prompt templates for AI image generation',
    numberOfItems: featuredPrompts.length,
    itemListElement: featuredPrompts.map((prompt, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'CreativeWork',
        name: prompt.title,
        text: prompt.prompt,
        about: prompt.category,
        interactionStatistic: [
          {
            '@type': 'InteractionCounter',
            interactionType: 'https://schema.org/LikeAction',
            userInteractionCount: prompt.likes || 0,
          },
          {
            '@type': 'InteractionCounter',
            interactionType: 'https://schema.org/UseAction',
            userInteractionCount: prompt.uses || 0,
          },
        ],
      },
    })),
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
          __html: JSON.stringify(collectionPageSchema),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(itemListSchema),
        }}
      />

      {/* Hero Section */}
      <section className="border-b bg-gradient-to-b from-purple-50/50 to-white dark:from-purple-950/50 dark:to-background py-12 md:py-16">
        <div className="container">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
              50+ AI Image Prompts for Nano Banana Pro
            </h1>
            <p className="text-muted-foreground text-lg sm:text-xl">
              Browse our curated collection of {totalPrompts} professional prompts across 10 categories.
              Create stunning 4K images with 94% text accuracy. Click any prompt to use it instantly!
            </p>
          </div>
        </div>
      </section>

      {/* Prompts Content */}
      <PromptLibraryContent
        templatesByCategory={templatesByCategory}
        categories={PROMPT_CATEGORIES}
        initialCategory={category}
      />
    </>
  );
}
