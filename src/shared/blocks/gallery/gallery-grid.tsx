'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';

import { Link } from '@/core/i18n/navigation';
import { LazyImage } from '@/shared/blocks/common';
import { Button } from '@/shared/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';

interface GalleryImage {
  id: string;
  slug: string;
  prompt: string;
  imageUrls: string;
  resolution: string;
  views: number;
  likes: number;
  createdAt: Date;
}

interface GalleryGridProps {
  initialSort?: string;
  initialPage?: number;
}

const ITEMS_PER_PAGE = 20;

export function GalleryGrid({
  initialSort = 'latest',
  initialPage = 1,
}: GalleryGridProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [images, setImages] = useState<GalleryImage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [sortBy, setSortBy] = useState(initialSort);

  // Use ref for current page to avoid useEffect re-triggering
  const currentPageRef = useRef(initialPage);

  // Fetch images from API
  const fetchImages = useCallback(
    async (page: number, sort: string, append = false) => {
      try {
        if (append) {
          setIsLoadingMore(true);
        } else {
          setIsLoading(true);
        }

        const response = await fetch(
          `/api/gallery?page=${page}&limit=${ITEMS_PER_PAGE}&sort=${sort}`
        );

        if (!response.ok) {
          throw new Error('Failed to fetch gallery images');
        }

        const { code, data } = await response.json();

        if (code !== 0 || !data) {
          throw new Error('Invalid response from server');
        }

        const newImages = data.images || [];

        if (append) {
          setImages((prev) => [...prev, ...newImages]);
        } else {
          setImages(newImages);
        }

        setHasMore(newImages.length === ITEMS_PER_PAGE);
      } catch (error) {
        console.error('Error fetching gallery images:', error);
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    []
  );

  // Initial load and sort change - only triggers on sortBy change
  useEffect(() => {
    currentPageRef.current = 1;
    fetchImages(1, sortBy, false);
  }, [sortBy, fetchImages]);

  // Handle sort change
  const handleSortChange = (newSort: string) => {
    setSortBy(newSort);
    setHasMore(true);

    // Update URL
    const params = new URLSearchParams(searchParams.toString());
    params.set('sort', newSort);
    params.set('page', '1');
    router.push(`?${params.toString()}`, { scroll: false });
  };

  // Handle load more
  const handleLoadMore = async () => {
    const nextPage = currentPageRef.current + 1;
    currentPageRef.current = nextPage;

    await fetchImages(nextPage, sortBy, true);

    // Update URL
    const params = new URLSearchParams(searchParams.toString());
    params.set('page', nextPage.toString());
    router.push(`?${params.toString()}`, { scroll: false });
  };

  return (
    <section className="py-12 md:py-16">
      <div className="container">
        <div className="mx-auto max-w-7xl">
          {/* Sort Filter */}
          <div className="mb-8 flex items-center justify-between">
            <p className="text-muted-foreground text-sm">
              {images.length > 0 && `Showing ${images.length} images`}
            </p>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Sort by:</span>
              <Select value={sortBy} onValueChange={handleSortChange}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="latest">Latest</SelectItem>
                  <SelectItem value="popular">Most Popular</SelectItem>
                  <SelectItem value="views">Most Viewed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Loading State */}
          {isLoading ? (
            <div className="flex min-h-[400px] items-center justify-center">
              <div className="text-center">
                <Loader2 className="text-primary mx-auto mb-4 h-12 w-12 animate-spin" />
                <p className="text-muted-foreground">Loading gallery...</p>
              </div>
            </div>
          ) : images.length === 0 ? (
            /* Empty State */
            <div className="flex min-h-[400px] items-center justify-center">
              <div className="text-center">
                <div className="bg-muted mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full">
                  <svg
                    className="text-muted-foreground h-10 w-10"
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
                <h3 className="mb-2 text-lg font-semibold">No images yet</h3>
                <p className="text-muted-foreground mb-4">
                  Be the first to create and publish an image!
                </p>
                <Link href="/nano-banana-pro">
                  <Button>Create Image</Button>
                </Link>
              </div>
            </div>
          ) : (
            /* Gallery Grid */
            <>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {images.map((image) => {
                  // Parse first image URL from JSON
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
                              <p className="line-clamp-3 text-sm text-white">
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

              {/* Load More Button */}
              {hasMore && (
                <div className="mt-12 text-center">
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={handleLoadMore}
                    disabled={isLoadingMore}
                  >
                    {isLoadingMore ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      'Load More Images'
                    )}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
