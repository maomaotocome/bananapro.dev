import { ImageIcon } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { getLatestGalleryImages } from '@/shared/models/image_task';
import { LazyImage } from '@/shared/blocks/common';
import { Button } from '@/shared/components/ui/button';

interface TodaysGalleryProps {
  className?: string;
  limit?: number;
}

export async function TodaysGallery({
  className = '',
  limit = 8,
}: TodaysGalleryProps) {
  let galleryImages: Awaited<
    ReturnType<typeof getLatestGalleryImages>
  > = [];
  let galleryError = false;

  try {
    galleryImages = await getLatestGalleryImages(limit);
  } catch (error) {
    galleryError = true;
    console.error('[Nano Banana Pro] Failed to load gallery', error);
  }

  if (galleryImages.length === 0 && !galleryError) {
    return null;
  }

  return (
    <section className={`py-16 md:py-24 ${className}`}>
      <div className="container">
        <div className="mx-auto max-w-7xl">
          {/* Section Header */}
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Today&apos;s Gallery
            </h2>
            <p className="text-muted-foreground mx-auto max-w-2xl text-lg">
              Explore stunning AI-generated images created by our community.
              Get inspired and create your own masterpiece.
            </p>
          </div>

          {/* Gallery Grid */}
          {galleryError ? (
            <div className="rounded-xl border border-dashed bg-card/40 p-8 text-center text-sm text-muted-foreground">
              <p className="mb-4 font-medium text-foreground">
                The Nano Banana Pro gallery is warming up.
              </p>
              <p>
                We&apos;re syncing recent creations. Please explore prompts or
                try generating an image, then revisit this section in a minute.
              </p>
            </div>
          ) : (
            <>
              <div className="mb-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {galleryImages.map((image) => {
                  // Parse image URLs from JSON
                  let imageUrl = '';
                  try {
                    const urls = JSON.parse(image.imageUrls || '[]');
                    imageUrl = urls[0] || '';
                  } catch (e) {
                    console.error('Failed to parse image URLs:', e);
                  }

                  if (!imageUrl) return null;

                  return (
                    <Link
                      key={image.id}
                      href={`/gallery/${image.slug}`}
                      className="group"
                    >
                      <div className="overflow-hidden rounded-lg border bg-card transition-all hover:shadow-lg">
                        {/* Image */}
                        <div className="relative aspect-square overflow-hidden bg-muted">
                          <LazyImage
                            src={imageUrl}
                            alt={image.prompt}
                            className="h-full w-full object-cover transition-transform group-hover:scale-105"
                          />

                          {/* Overlay on Hover */}
                          <div className="absolute inset-0 bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
                            <div className="flex h-full flex-col justify-end p-4">
                              <p className="line-clamp-2 text-sm text-white">
                                {image.prompt}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Image Stats */}
                        <div className="flex items-center justify-between border-t p-3 text-xs text-muted-foreground">
                          <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1">
                              <svg
                                className="h-4 w-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                                />
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                />
                              </svg>
                              {image.views || 0}
                            </span>
                            <span className="flex items-center gap-1">
                              <svg
                                className="h-4 w-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                                />
                              </svg>
                              {image.likes || 0}
                            </span>
                          </div>
                          <span className="text-primary font-medium">
                            {image.resolution?.toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* View All Button */}
              <div className="text-center">
                <Link href="/gallery">
                  <Button size="lg" variant="outline">
                    <ImageIcon className="mr-2 h-5 w-5" />
                    View Full Gallery
                  </Button>
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
