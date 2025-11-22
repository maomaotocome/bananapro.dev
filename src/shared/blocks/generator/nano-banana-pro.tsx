'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CreditCard,
  Download,
  Heart,
  Loader2,
  Sparkles,
  User,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { toast } from 'sonner';

import { Link } from '@/core/i18n/navigation';
import { RESOLUTION_CREDITS } from '@/lib/gemini';
import type { AspectRatio, ImageResolution } from '@/lib/gemini';
import { LazyImage } from '@/shared/blocks/common';
import { Button } from '@/shared/components/ui/button';
import { Label } from '@/shared/components/ui/label';
import { Progress } from '@/shared/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { Textarea } from '@/shared/components/ui/textarea';
import { useAppContext } from '@/shared/contexts/app';

interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  resolution: ImageResolution;
  aspectRatio: AspectRatio;
}

interface NanoBananaProGeneratorProps {
  className?: string;
}

const RESOLUTION_OPTIONS: { value: ImageResolution; label: string }[] = [
  { value: '1k', label: '1K (1024px)' },
  { value: '2k', label: '2K (2048px)' },
  { value: '4k', label: '4K (4096px)' },
];

const ASPECT_RATIO_OPTIONS: { value: AspectRatio; label: string }[] = [
  { value: '1:1', label: 'Square (1:1)' },
  { value: '16:9', label: 'Landscape (16:9)' },
  { value: '9:16', label: 'Portrait (9:16)' },
  { value: '4:3', label: 'Classic (4:3)' },
  { value: '3:4', label: 'Portrait (3:4)' },
];

const MAX_PROMPT_LENGTH = 2000;
const POLL_INTERVAL = 3000;

export function NanoBananaProGenerator({
  className = '',
}: NanoBananaProGeneratorProps) {
  const t = useTranslations('generator');
  const searchParams = useSearchParams();

  const [resolution, setResolution] = useState<ImageResolution>('1k');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [prompt, setPrompt] = useState('');
  const [generatedImages, setGeneratedImages] = useState<GeneratedImage[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [taskId, setTaskId] = useState<string | null>(null);
  const [downloadingImageId, setDownloadingImageId] = useState<string | null>(
    null
  );

  const { user, isCheckSign, setIsShowSignModal, fetchUserCredits } =
    useAppContext();

  // Pre-fill prompt from URL query params (from gallery CTA)
  useEffect(() => {
    const promptParam = searchParams.get('prompt');
    if (promptParam) {
      setPrompt(promptParam);
    }
  }, [searchParams]);

  const promptLength = prompt.trim().length;
  const remainingCredits = user?.credits?.remainingCredits ?? 0;
  const isPromptTooLong = promptLength > MAX_PROMPT_LENGTH;
  const costCredits = RESOLUTION_CREDITS[resolution];

  const pollTaskStatus = useCallback(async (id: string): Promise<boolean> => {
    try {
      const resp = await fetch(`/api/nano-banana-pro/task/${id}`);
      if (!resp.ok) {
        throw new Error(`Request failed: ${resp.status}`);
      }

      const { code, message, data } = await resp.json();
      if (code !== 0) {
        throw new Error(message || 'Query task failed');
      }

      const task = data;

      if (task.status === 'completed') {
        const images = JSON.parse(task.imageUrls || '[]');
        if (images.length > 0) {
          setGeneratedImages(
            images.map((url: string, index: number) => ({
              id: `${task.id}-${index}`,
              url,
              prompt: task.prompt,
              resolution: task.resolution,
              aspectRatio: task.aspectRatio,
            }))
          );
          toast.success('Image generated successfully!');
        }
        setProgress(100);
        setIsGenerating(false);
        setTaskId(null);
        await fetchUserCredits();
        return true;
      }

      if (task.status === 'failed') {
        toast.error('Image generation failed. Please try again.');
        setIsGenerating(false);
        setTaskId(null);
        await fetchUserCredits();
        return true;
      }

      if (task.status === 'processing') {
        setProgress((prev) => Math.min(prev + 10, 90));
      }

      return false;
    } catch (error: any) {
      console.error('Poll task error:', error);
      toast.error(`Task query failed: ${error.message}`);
      setIsGenerating(false);
      setTaskId(null);
      return true;
    }
  }, [fetchUserCredits]);

  useEffect(() => {
    if (!taskId || !isGenerating) {
      return;
    }

    let cancelled = false;

    const tick = async () => {
      if (!taskId || cancelled) return;
      const completed = await pollTaskStatus(taskId);
      if (completed) {
        cancelled = true;
      }
    };

    tick();

    const interval = setInterval(async () => {
      if (cancelled || !taskId) {
        clearInterval(interval);
        return;
      }
      const completed = await pollTaskStatus(taskId);
      if (completed) {
        clearInterval(interval);
      }
    }, POLL_INTERVAL);

    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [taskId, isGenerating, pollTaskStatus]);

  const handleGenerate = async () => {
    if (!user) {
      setIsShowSignModal(true);
      return;
    }

    if (remainingCredits < costCredits) {
      toast.error('Insufficient credits. Please top up to continue.');
      return;
    }

    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt) {
      toast.error('Please enter a prompt before generating.');
      return;
    }

    setIsGenerating(true);
    setProgress(20);
    setGeneratedImages([]);

    try {
      const resp = await fetch('/api/nano-banana-pro/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: trimmedPrompt,
          resolution,
          aspectRatio,
        }),
      });

      if (!resp.ok) {
        throw new Error(`Request failed: ${resp.status}`);
      }

      const { code, message, data } = await resp.json();
      if (code !== 0) {
        throw new Error(message || 'Failed to create image task');
      }

      const newTaskId = data?.id;
      if (!newTaskId) {
        throw new Error('Task ID missing in response');
      }

      setTaskId(newTaskId);
      setProgress(40);
      await fetchUserCredits();
    } catch (error: any) {
      console.error('Generate error:', error);
      toast.error(`Failed to generate: ${error.message}`);
      setIsGenerating(false);
      setTaskId(null);
    }
  };

  const handleDownloadImage = async (image: GeneratedImage) => {
    try {
      setDownloadingImageId(image.id);
      const resp = await fetch(image.url);
      if (!resp.ok) throw new Error('Failed to fetch image');

      const blob = await resp.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `nano-banana-pro-${image.id}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(blobUrl), 200);
      toast.success('Image downloaded');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download image');
    } finally {
      setDownloadingImageId(null);
    }
  };

  const handlePublishToGallery = async (image: GeneratedImage) => {
    try {
      const resp = await fetch('/api/gallery/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageTaskId: image.id.split('-')[0],
        }),
      });

      if (!resp.ok) throw new Error('Failed to publish');

      const { code, message } = await resp.json();
      if (code !== 0) throw new Error(message);

      toast.success('Published to gallery!');
    } catch (error: any) {
      console.error('Publish error:', error);
      toast.error(`Failed to publish: ${error.message}`);
    }
  };

  return (
    <section className={`py-8 md:py-12 ${className}`}>
      <div className="container">
        <div className="mx-auto max-w-5xl">
          {/* Giant Prompt Input - Hero Element */}
          <div className="mb-6 space-y-4">
            <Label htmlFor="nano-prompt" className="text-lg font-semibold">
              {t('prompt_label', { default: 'Enter your imagination' })}
            </Label>
            <Textarea
              id="nano-prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={t('prompt_placeholder', {
                default:
                  'Describe the image you want to create... (e.g., "a futuristic city at sunset with flying cars")',
              })}
              className="min-h-40 text-base resize-none"
              disabled={isGenerating}
            />
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>
                {promptLength} / {MAX_PROMPT_LENGTH}
              </span>
              {isPromptTooLong && (
                <span className="text-destructive">
                  {t('prompt_too_long', { default: 'Prompt is too long' })}
                </span>
              )}
            </div>
          </div>

          {/* Resolution & Aspect Ratio Selectors */}
          <div className="mb-6 grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>{t('resolution', { default: 'Resolution' })}</Label>
              <Select
                value={resolution}
                onValueChange={(val) => setResolution(val as ImageResolution)}
                disabled={isGenerating}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {RESOLUTION_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label} ({RESOLUTION_CREDITS[option.value]}{' '}
                      {t('credits', { default: 'credits' })})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>{t('aspect_ratio', { default: 'Aspect Ratio' })}</Label>
              <Select
                value={aspectRatio}
                onValueChange={(val) => setAspectRatio(val as AspectRatio)}
                disabled={isGenerating}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ASPECT_RATIO_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Generate Button */}
          {isCheckSign ? (
            <Button className="w-full" disabled size="lg">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              {t('checking_account', { default: 'Checking account...' })}
            </Button>
          ) : user ? (
            <Button
              size="lg"
              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              onClick={handleGenerate}
              disabled={
                isGenerating || !prompt.trim() || isPromptTooLong
              }
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  {t('generating', { default: 'Generating...' })}
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-5 w-5" />
                  {t('generate_image', { default: 'Generate Image' })}
                </>
              )}
            </Button>
          ) : (
            <Button
              size="lg"
              className="w-full"
              onClick={() => setIsShowSignModal(true)}
            >
              <User className="mr-2 h-5 w-5" />
              {t('sign_in_to_generate', {
                default: 'Sign in to generate',
              })}
            </Button>
          )}

          {/* Credits Info */}
          <div className="mt-4 text-center text-sm">
            {user && remainingCredits > 0 ? (
              <p>
                <span className="text-primary font-semibold">
                  {costCredits} {t('credits', { default: 'credits' })}
                </span>{' '}
                · {t('you_have', { default: 'You have' })}{' '}
                <span className="font-semibold">{remainingCredits}</span>{' '}
                {t('credits_remaining', { default: 'credits remaining' })}
              </p>
            ) : user ? (
              <Link href="/pricing">
                <Button variant="link" size="sm">
                  <CreditCard className="mr-2 h-4 w-4" />
                  {t('buy_credits', { default: 'Buy Credits' })}
                </Button>
              </Link>
            ) : (
              <p className="text-muted-foreground">
                {t('free_signup_tip', {
                  default: '100% Free · No sign-up required',
                })}
              </p>
            )}
          </div>

          {/* Progress Bar */}
          {isGenerating && (
            <div className="mt-6 space-y-2 rounded-lg border bg-muted/50 p-4">
              <div className="flex items-center justify-between text-sm">
                <span>{t('progress', { default: 'Progress' })}</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
              <p className="text-center text-xs text-muted-foreground">
                {t('generating_message', {
                  default: 'Creating your masterpiece...',
                })}
              </p>
            </div>
          )}

          {/* Generated Images */}
          {generatedImages.length > 0 && (
            <div className="mt-8 space-y-4">
              <h3 className="text-xl font-semibold">
                {t('your_images', { default: 'Your Images' })}
              </h3>
              <div className="grid gap-6 sm:grid-cols-2">
                {generatedImages.map((image) => (
                  <div
                    key={image.id}
                    className="group relative overflow-hidden rounded-lg border bg-card"
                  >
                    <LazyImage
                      src={image.url}
                      alt={image.prompt}
                      className="aspect-square w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 transition-opacity group-hover:opacity-100">
                      <div className="flex h-full items-center justify-center gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handleDownloadImage(image)}
                          disabled={downloadingImageId === image.id}
                        >
                          {downloadingImageId === image.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <>
                              <Download className="mr-2 h-4 w-4" />
                              Download
                            </>
                          )}
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => handlePublishToGallery(image)}
                        >
                          <Heart className="mr-2 h-4 w-4" />
                          Publish
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
