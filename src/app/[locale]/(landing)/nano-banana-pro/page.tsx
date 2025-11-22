import { setRequestLocale } from 'next-intl/server';
import { Metadata } from 'next';

import { NanoBananaProGenerator } from '@/shared/blocks/generator/nano-banana-pro';
import { TodaysGallery } from '@/shared/blocks/gallery/todays-gallery';

export const metadata: Metadata = {
  title: 'Nano Banana Pro - Free AI Image Generator | Create Stunning Images',
  description:
    'Generate stunning AI images for free with Google\'s Nano Banana Pro. Create high-quality images in 1K, 2K, and 4K resolutions. Perfect for marketing, design, and creative projects.',
  keywords: [
    'nano banana pro',
    'ai image generator',
    'free image generator',
    'gemini image generator',
    'text to image',
    'ai art generator',
    '4k image generator',
  ],
  openGraph: {
    title: 'Nano Banana Pro - Free AI Image Generator',
    description:
      'Create stunning AI images with Google\'s Nano Banana Pro. Free, fast, and high-quality.',
    type: 'website',
  },
};

export default async function NanoBananaProPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  return (
    <>
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-purple-50 via-pink-50 to-white dark:from-purple-950 dark:via-pink-950 dark:to-background py-16 md:py-24">
        <div className="container">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="mb-6 text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
              Free{' '}
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Nano Banana Pro
              </span>{' '}
              AI Image Generator
            </h1>
            <p className="text-muted-foreground mb-8 text-lg sm:text-xl">
              Create stunning, high-quality images with Google&apos;s latest AI
              model. Generate professional visuals in seconds for marketing,
              design, and creative projects.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <svg
                  className="h-5 w-5 text-green-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                <span>100% Free</span>
              </div>
              <div className="flex items-center gap-2">
                <svg
                  className="h-5 w-5 text-green-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                <span>Up to 4K Resolution</span>
              </div>
              <div className="flex items-center gap-2">
                <svg
                  className="h-5 w-5 text-green-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                <span>Multiple Aspect Ratios</span>
              </div>
              <div className="flex items-center gap-2">
                <svg
                  className="h-5 w-5 text-green-600"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 13l4 4L19 7"
                  />
                </svg>
                <span>No Watermarks</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Generator Component */}
      <NanoBananaProGenerator />

      {/* Today's Gallery */}
      <TodaysGallery className="bg-muted/50" limit={8} />

      {/* Features Section */}
      <section className="bg-muted py-16 md:py-24">
        <div className="container">
          <div className="mx-auto max-w-4xl">
            <h2 className="mb-12 text-center text-3xl font-bold">
              Why Choose Nano Banana Pro?
            </h2>
            <div className="grid gap-8 md:grid-cols-2">
              <div className="rounded-lg border bg-card p-6">
                <div className="bg-primary/10 mb-4 flex h-12 w-12 items-center justify-center rounded-lg">
                  <svg
                    className="text-primary h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                </div>
                <h3 className="mb-2 text-xl font-semibold">
                  Lightning Fast Generation
                </h3>
                <p className="text-muted-foreground">
                  Powered by Google&apos;s latest Gemini technology, generate
                  stunning images in seconds. No waiting, no hassle.
                </p>
              </div>

              <div className="rounded-lg border bg-card p-6">
                <div className="bg-primary/10 mb-4 flex h-12 w-12 items-center justify-center rounded-lg">
                  <svg
                    className="text-primary h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <h3 className="mb-2 text-xl font-semibold">
                  Multiple Resolutions
                </h3>
                <p className="text-muted-foreground">
                  Choose from 1K, 2K, or 4K resolutions to match your project
                  needs. Perfect for web, print, and social media.
                </p>
              </div>

              <div className="rounded-lg border bg-card p-6">
                <div className="bg-primary/10 mb-4 flex h-12 w-12 items-center justify-center rounded-lg">
                  <svg
                    className="text-primary h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
                    />
                  </svg>
                </div>
                <h3 className="mb-2 text-xl font-semibold">
                  Flexible Aspect Ratios
                </h3>
                <p className="text-muted-foreground">
                  Support for Square (1:1), Landscape (16:9), Portrait (9:16),
                  and more. Adapt to any platform or use case.
                </p>
              </div>

              <div className="rounded-lg border bg-card p-6">
                <div className="bg-primary/10 mb-4 flex h-12 w-12 items-center justify-center rounded-lg">
                  <svg
                    className="text-primary h-6 w-6"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                </div>
                <h3 className="mb-2 text-xl font-semibold">
                  Commercial Use Allowed
                </h3>
                <p className="text-muted-foreground">
                  Use generated images for your business, marketing campaigns,
                  and commercial projects without restrictions.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
