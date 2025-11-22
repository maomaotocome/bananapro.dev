/**
 * Gemini API Module
 * Exports for Nano Banana Pro image generation
 */

export { getGeminiClient, GeminiClient } from './client';
export type {
  GenerateImageRequest,
  GenerateImageResponse,
  GeminiAPIError,
  ImageResolution,
  AspectRatio,
} from './types';
export { RESOLUTION_CREDITS, RESOLUTION_PIXELS } from './types';
