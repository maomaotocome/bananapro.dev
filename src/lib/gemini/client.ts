/**
 * Google Gemini 3 Pro Image API Client
 * Handles image generation requests to Nano Banana Pro
 */

import { envConfigs } from '@/config';

import type {
  GenerateImageRequest,
  GenerateImageResponse,
  GeminiAPIError,
} from './types';

class GeminiClient {
  private apiKey: string;
  private apiBase: string;
  private model: string;

  constructor(
    apiKey?: string,
    apiBase?: string,
    model?: string
  ) {
    this.apiKey = apiKey || envConfigs.google_gemini_api_key;
    this.apiBase = apiBase || envConfigs.google_gemini_api_base;
    this.model = model || envConfigs.google_gemini_model;

    if (!this.apiKey) {
      throw new Error('GOOGLE_GEMINI_API_KEY is required');
    }
  }

  /**
   * Generate images using Nano Banana Pro (Gemini 3 Pro Image)
   */
  async generateImage(
    request: GenerateImageRequest
  ): Promise<GenerateImageResponse> {
    try {
      const response = await fetch(
        `${this.apiBase}/${this.model}:generateImages?key=${this.apiKey}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            prompt: request.prompt,
            negative_prompt: request.negativePrompt,
            image_size: this.getImageSize(request.resolution, request.aspectRatio),
            num_images: request.numImages || 1,
            seed: request.seed,
            guidance_scale: request.guidanceScale || 7.5,
          }),
        }
      );

      if (!response.ok) {
        const error: GeminiAPIError = await response.json();
        throw new Error(`Gemini API Error: ${error.message}`);
      }

      const data = await response.json();

      return {
        images: data.images.map((img: any) => ({
          url: img.url,
          width: img.width,
          height: img.height,
          seed: img.seed,
        })),
        metadata: {
          model: this.model,
          prompt: request.prompt,
          resolution: request.resolution,
          aspectRatio: request.aspectRatio,
          generatedAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      console.error('Failed to generate image:', error);
      throw error;
    }
  }

  /**
   * Convert resolution and aspect ratio to Gemini API image size format
   */
  private getImageSize(resolution: string, aspectRatio: string): string {
    const baseSize = {
      '1k': 1024,
      '2k': 2048,
      '4k': 4096,
    }[resolution] || 1024;

    const [width, height] = aspectRatio.split(':').map(Number);
    const ratio = width / height;

    if (ratio === 1) {
      return `${baseSize}x${baseSize}`;
    } else if (ratio > 1) {
      // Landscape
      const calcHeight = Math.round(baseSize / ratio);
      return `${baseSize}x${calcHeight}`;
    } else {
      // Portrait
      const calcWidth = Math.round(baseSize * ratio);
      return `${calcWidth}x${baseSize}`;
    }
  }

  /**
   * Validate API key by making a simple test request
   */
  async validateApiKey(): Promise<boolean> {
    try {
      const response = await fetch(
        `${this.apiBase}/${this.model}?key=${this.apiKey}`
      );
      return response.ok;
    } catch {
      return false;
    }
  }
}

// Singleton instance
let geminiClient: GeminiClient | null = null;

export function getGeminiClient(): GeminiClient {
  if (!geminiClient) {
    geminiClient = new GeminiClient();
  }
  return geminiClient;
}

export { GeminiClient };
