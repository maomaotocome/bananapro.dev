/**
 * Google Gemini 3 Pro Image API Type Definitions
 * For Nano Banana Pro image generation
 */

export type ImageResolution = '1k' | '2k' | '4k';

export type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3' | '3:4';

export interface GenerateImageRequest {
  prompt: string;
  negativePrompt?: string;
  resolution: ImageResolution;
  aspectRatio: AspectRatio;
  numImages?: number; // Default 1, max 4
  seed?: number;
  guidanceScale?: number; // Default 7.5
}

export interface GenerateImageResponse {
  images: Array<{
    url: string;
    width: number;
    height: number;
    seed: number;
  }>;
  metadata: {
    model: string;
    prompt: string;
    resolution: ImageResolution;
    aspectRatio: AspectRatio;
    generatedAt: string;
  };
}

export interface GeminiAPIError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

/**
 * Credit cost mapping based on resolution
 * 1K = 1 credit, 2K = 2 credits, 4K = 5 credits
 */
export const RESOLUTION_CREDITS: Record<ImageResolution, number> = {
  '1k': 1,
  '2k': 2,
  '4k': 5,
};

/**
 * Resolution to pixel mapping (approximate)
 */
export const RESOLUTION_PIXELS: Record<ImageResolution, { width: number; height: number }> = {
  '1k': { width: 1024, height: 1024 },
  '2k': { width: 2048, height: 2048 },
  '4k': { width: 4096, height: 4096 },
};
