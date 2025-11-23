/**
 * Kie.ai Nano Banana Pro API Type Definitions
 * API Documentation: https://kie.ai/nano-banana-pro
 */

export type ImageResolution = '1k' | '2k' | '4k';
export type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3' | '3:4';
export type OutputFormat = 'png' | 'jpg';

/**
 * Request to generate images via Kie.ai
 */
export interface GenerateImageRequest {
  prompt: string;
  negativePrompt?: string;
  resolution: ImageResolution;
  aspectRatio: AspectRatio;
  numImages?: number; // Default 1, max 4
  seed?: number;
  guidanceScale?: number; // Default 7.5
  outputFormat?: OutputFormat; // Default 'png'
}

/**
 * Response from successful image generation
 */
export interface GenerateImageResponse {
  images: Array<{
    url: string;
    width: number;
    height: number;
    seed?: number;
  }>;
  metadata: {
    model: string;
    prompt: string;
    resolution: ImageResolution;
    aspectRatio: AspectRatio;
    generatedAt: string;
    taskId?: string; // Kie.ai task ID for tracking
  };
}

/**
 * Kie.ai API: Create Task Request
 * POST /api/v1/jobs/createTask
 */
export interface CreateTaskRequest {
  prompt: string;
  resolution: '1K' | '2K' | '4K'; // Uppercase required by Kie.ai
  aspect_ratio: AspectRatio;
  output_format: OutputFormat;
  negative_prompt?: string;
  seed?: number;
  num_images?: number;
  guidance_scale?: number;
  image_input?: Array<{
    image_url: string;
    mask_url?: string;
  }>;
  callback_url?: string; // Optional webhook for async notification
}

/**
 * Kie.ai API: Create Task Response
 */
export interface CreateTaskResponse {
  success: boolean;
  message: string;
  data: {
    taskId: string;
  };
}

/**
 * Kie.ai API: Query Task Response
 * GET /api/v1/jobs/recordInfo?taskId={taskId}
 */
export interface QueryTaskResponse {
  success: boolean;
  message: string;
  data: {
    taskId: string;
    status: 'waiting' | 'processing' | 'success' | 'failed';
    image_urls: string[]; // Available when status is 'success'
    error?: string; // Available when status is 'failed'
    created_at?: string;
    completed_at?: string;
  };
}

/**
 * API Error response
 */
export interface KieAIError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

/**
 * Credit cost mapping based on resolution
 * Pricing: $0.020 per image (nearly half of Google's direct pricing)
 * 1K = 1 credit, 2K = 2 credits, 4K = 5 credits
 */
export const RESOLUTION_CREDITS: Record<ImageResolution, number> = {
  '1k': 1,
  '2k': 2,
  '4k': 5,
};

/**
 * Resolution to pixel mapping (square aspect ratio base)
 */
export const RESOLUTION_PIXELS: Record<ImageResolution, { width: number; height: number }> = {
  '1k': { width: 1024, height: 1024 },
  '2k': { width: 2048, height: 2048 },
  '4k': { width: 4096, height: 4096 },
};
