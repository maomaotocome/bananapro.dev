/**
 * Kie.ai Nano Banana Pro API Client
 * Handles image generation requests via Kie.ai's Gemini 3 Pro Image API
 *
 * API Documentation: https://kie.ai/nano-banana-pro
 * Pricing: $0.020 per image (nearly half of Google's direct pricing)
 *
 * Features:
 * - Native 2K output with intelligent 4K scaling
 * - Studio-quality visuals with improved text rendering
 * - Stable image editing capabilities
 * - Async task-based generation (create → poll → results)
 */

import { envConfigs } from '@/config';

import type {
  CreateTaskRequest,
  CreateTaskResponse,
  QueryTaskResponse,
  GenerateImageRequest,
  GenerateImageResponse,
} from './types';

class KieAIClient {
  private apiKey: string;
  private apiBase: string;

  constructor(apiKey?: string, apiBase?: string) {
    this.apiKey = apiKey || envConfigs.kieai_api_key;
    this.apiBase = apiBase || envConfigs.kieai_api_base || 'https://api.kie.ai/api/v1';

    if (!this.apiKey) {
      throw new Error('KIEAI_API_KEY is required');
    }
  }

  /**
   * Step 1: Create a new image generation task
   * This initiates the async image generation process
   */
  async createTask(request: GenerateImageRequest): Promise<CreateTaskResponse> {
    try {
      const body: CreateTaskRequest = {
        prompt: request.prompt,
        resolution: request.resolution.toUpperCase() as '1K' | '2K' | '4K',
        aspect_ratio: request.aspectRatio,
        output_format: request.outputFormat || 'png',
      };

      // Add optional parameters
      if (request.negativePrompt) {
        body.negative_prompt = request.negativePrompt;
      }
      if (request.seed !== undefined) {
        body.seed = request.seed;
      }
      if (request.numImages !== undefined) {
        body.num_images = request.numImages;
      }
      if (request.guidanceScale !== undefined) {
        body.guidance_scale = request.guidanceScale;
      }

      const response = await fetch(`${this.apiBase}/jobs/createTask`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(`Kie.ai API Error: ${error.message || response.statusText}`);
      }

      const data: CreateTaskResponse = await response.json();

      if (!data.success) {
        throw new Error(`Task creation failed: ${data.message}`);
      }

      return data;
    } catch (error) {
      console.error('Failed to create task:', error);
      throw error;
    }
  }

  /**
   * Step 2: Query task status and get results
   * Poll this endpoint until status is 'success' or 'failed'
   */
  async queryTask(taskId: string): Promise<QueryTaskResponse> {
    try {
      const response = await fetch(
        `${this.apiBase}/jobs/recordInfo?taskId=${taskId}`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
          },
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(`Kie.ai API Error: ${error.message || response.statusText}`);
      }

      const data: QueryTaskResponse = await response.json();

      if (!data.success) {
        throw new Error(`Task query failed: ${data.message}`);
      }

      return data;
    } catch (error) {
      console.error('Failed to query task:', error);
      throw error;
    }
  }

  /**
   * Generate image with polling (waits until completion)
   * This is a convenience method that handles the full async flow
   *
   * @param request - Image generation parameters
   * @param pollInterval - Milliseconds between status checks (default: 2000)
   * @param maxAttempts - Maximum polling attempts (default: 60 = 2 minutes)
   */
  async generateImage(
    request: GenerateImageRequest,
    pollInterval: number = 2000,
    maxAttempts: number = 60
  ): Promise<GenerateImageResponse> {
    // Step 1: Create task
    const createResponse = await this.createTask(request);
    const taskId = createResponse.data.taskId;

    console.log(`[Kie.ai] Task created: ${taskId}`);

    // Step 2: Poll for results
    let attempts = 0;
    while (attempts < maxAttempts) {
      attempts++;

      // Wait before polling
      await new Promise(resolve => setTimeout(resolve, pollInterval));

      const queryResponse = await this.queryTask(taskId);
      const status = queryResponse.data.status;

      console.log(`[Kie.ai] Task ${taskId} status: ${status} (attempt ${attempts}/${maxAttempts})`);

      if (status === 'success') {
        // Task completed successfully
        return {
          images: queryResponse.data.image_urls.map((url: string, idx: number) => ({
            url,
            width: this.getImageDimensions(request.resolution, request.aspectRatio).width,
            height: this.getImageDimensions(request.resolution, request.aspectRatio).height,
            seed: request.seed,
          })),
          metadata: {
            model: 'nano-banana-pro',
            prompt: request.prompt,
            resolution: request.resolution,
            aspectRatio: request.aspectRatio,
            generatedAt: new Date().toISOString(),
            taskId,
          },
        };
      } else if (status === 'failed') {
        throw new Error(`Task failed: ${queryResponse.data.error || 'Unknown error'}`);
      }

      // Status is still 'waiting' or 'processing', continue polling
    }

    throw new Error(`Task timeout: exceeded ${maxAttempts} polling attempts`);
  }

  /**
   * Calculate image dimensions based on resolution and aspect ratio
   */
  private getImageDimensions(resolution: string, aspectRatio: string): { width: number; height: number } {
    const baseSize = {
      '1k': 1024,
      '2k': 2048,
      '4k': 4096,
    }[resolution.toLowerCase()] || 1024;

    const [widthRatio, heightRatio] = aspectRatio.split(':').map(Number);
    const ratio = widthRatio / heightRatio;

    if (ratio === 1) {
      return { width: baseSize, height: baseSize };
    } else if (ratio > 1) {
      // Landscape
      const height = Math.round(baseSize / ratio);
      return { width: baseSize, height };
    } else {
      // Portrait
      const width = Math.round(baseSize * ratio);
      return { width, height: baseSize };
    }
  }

  /**
   * Validate API key by making a test request
   */
  async validateApiKey(): Promise<boolean> {
    try {
      // Create a minimal test task
      const response = await this.createTask({
        prompt: 'test',
        resolution: '1k',
        aspectRatio: '1:1',
      });
      return response.success;
    } catch {
      return false;
    }
  }
}

// Singleton instance
let kieaiClient: KieAIClient | null = null;

export function getKieAIClient(): KieAIClient {
  if (!kieaiClient) {
    kieaiClient = new KieAIClient();
  }
  return kieaiClient;
}

export { KieAIClient };
