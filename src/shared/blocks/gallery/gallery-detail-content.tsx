'use client';

import { Download, Heart, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Link, useRouter } from '@/core/i18n/navigation';
import type { ImageTask } from '@/shared/models/image_task';
import { LazyImage } from '@/shared/blocks/common';
import { Button } from '@/shared/components/ui/button';
import { Badge } from '@/shared/components/ui/badge';

interface GalleryDetailContentProps {
  imageTask: ImageTask;
  imageUrls: string[];
}

export function GalleryDetailContent({
  imageTask,
  imageUrls,
}: GalleryDetailContentProps) {
  const router = useRouter();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const [localLikes, setLocalLikes] = useState(imageTask.likes || 0);

  const mainImageUrl = imageUrls[0];

  const handleDownload = async () => {
    if (!mainImageUrl) return;

    try {
      setIsDownloading(true);
      const response = await fetch(mainImageUrl);
      if (!response.ok) throw new Error('Failed to fetch image');

      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${imageTask.slug || imageTask.id}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 200);

      toast.success('Image downloaded successfully!');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download image');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleLike = async () => {
    try {
      setIsLiking(true);

      const response = await fetch(`/api/gallery/${imageTask.id}/like`, {
        method: 'POST',
      });

      if (!response.ok) throw new Error('Failed to like image');

      const { code } = await response.json();
      if (code !== 0) throw new Error('Failed to like image');

      setLocalLikes((prev) => prev + 1);
      toast.success('Liked!');
    } catch (error) {
      console.error('Like error:', error);
      toast.error('Failed to like image');
    } finally {
      setIsLiking(false);
    }
  };

  const handleUseThisPrompt = () => {
    // Encode prompt for URL
    const encodedPrompt = encodeURIComponent(imageTask.prompt);
    router.push(`/nano-banana-pro?prompt=${encodedPrompt}`);
  };

  return (
    <div className="bg-gradient-to-b from-purple-50/30 to-white dark:from-purple-950/30 dark:to-background min-h-screen py-12 md:py-16">
      <div className="container">
        <div className="mx-auto max-w-7xl">
          {/* Breadcrumb */}
          <nav className="mb-6 text-sm" aria-label="Breadcrumb">
            <ol className="flex items-center gap-2">
              <li>
                <Link
                  href="/"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Home
                </Link>
              </li>
              <li className="text-muted-foreground">/</li>
              <li>
                <Link
                  href="/gallery"
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  Gallery
                </Link>
              </li>
              <li className="text-muted-foreground">/</li>
              <li className="text-foreground font-medium">
                {imageTask.prompt.substring(0, 30)}...
              </li>
            </ol>
          </nav>

          <div className="grid gap-8 lg:grid-cols-[1fr_400px]">
            {/* Main Image Section */}
            <div className="space-y-6">
              {/* Image */}
              <div className="overflow-hidden rounded-lg border bg-card shadow-lg">
                <LazyImage
                  src={mainImageUrl}
                  alt={imageTask.prompt}
                  className="w-full"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-3">
                <Button
                  size="lg"
                  onClick={handleDownload}
                  disabled={isDownloading}
                  variant="outline"
                >
                  <Download className="mr-2 h-4 w-4" />
                  {isDownloading ? 'Downloading...' : 'Download'}
                </Button>

                <Button
                  size="lg"
                  onClick={handleLike}
                  disabled={isLiking}
                  variant="outline"
                >
                  <Heart className="mr-2 h-4 w-4" />
                  Like ({localLikes})
                </Button>

                <Button
                  size="lg"
                  onClick={handleUseThisPrompt}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                >
                  <Sparkles className="mr-2 h-4 w-4" />
                  Use This Prompt
                </Button>
              </div>
            </div>

            {/* Sidebar - Image Details */}
            <div className="space-y-6">
              <div className="rounded-lg border bg-card p-6 shadow-sm">
                <h1 className="mb-4 text-2xl font-bold">Image Details</h1>

                {/* Prompt */}
                <div className="mb-6">
                  <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                    Prompt
                  </h2>
                  <p className="text-foreground leading-relaxed">
                    {imageTask.prompt}
                  </p>
                </div>

                {/* Stats */}
                <div className="mb-6 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-muted-foreground mb-1 text-xs uppercase tracking-wide">
                      Views
                    </p>
                    <p className="text-2xl font-bold">{imageTask.views || 0}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1 text-xs uppercase tracking-wide">
                      Likes
                    </p>
                    <p className="text-2xl font-bold">{localLikes}</p>
                  </div>
                </div>

                {/* Technical Details */}
                <div className="space-y-3 border-t pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground text-sm">
                      Resolution
                    </span>
                    <Badge variant="secondary">
                      {imageTask.resolution?.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground text-sm">
                      Aspect Ratio
                    </span>
                    <Badge variant="secondary">{imageTask.aspectRatio}</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground text-sm">
                      Created
                    </span>
                    <span className="text-foreground text-sm">
                      {imageTask.createdAt
                        ? new Date(imageTask.createdAt).toLocaleDateString(
                            'en-US',
                            {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            }
                          )
                        : 'Unknown'}
                    </span>
                  </div>
                </div>
              </div>

              {/* CTA Card - Flywheel Effect */}
              <div className="rounded-lg border border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50 p-6 dark:border-purple-800 dark:from-purple-950/50 dark:to-pink-950/50">
                <h3 className="mb-2 text-lg font-bold">
                  Love this style? Create your own!
                </h3>
                <p className="text-muted-foreground mb-4 text-sm">
                  Click &quot;Use This Prompt&quot; to generate similar images
                  with your own creative twist. It&apos;s free and takes
                  seconds!
                </p>
                <Button
                  onClick={handleUseThisPrompt}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                  size="lg"
                >
                  <Sparkles className="mr-2 h-5 w-5" />
                  Use This Prompt
                </Button>
              </div>

              {/* Back to Gallery */}
              <Link href="/gallery" className="block">
                <Button variant="outline" className="w-full" size="lg">
                  ← Back to Gallery
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
