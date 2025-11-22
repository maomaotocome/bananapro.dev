import { getGeminiClient, RESOLUTION_CREDITS } from '@/lib/gemini';
import type {
  AspectRatio,
  GenerateImageRequest,
  ImageResolution,
} from '@/lib/gemini';
import { getUuid } from '@/shared/lib/hash';
import { respData, respErr } from '@/shared/lib/resp';
import { promptToSlug, isValidSlug } from '@/shared/lib/slugify';
import {
  consumeCredits,
  CreditTransactionScene,
} from '@/shared/models/credit';
import { createImageTask, isSlugExists } from '@/shared/models/image_task';
import type { NewImageTask } from '@/shared/models/image_task';
import { getRemainingCredits } from '@/shared/models/credit';
import { getUserInfo } from '@/shared/models/user';

export async function POST(request: Request) {
  try {
    const { prompt, resolution, aspectRatio } = await request.json();

    // Validate request
    if (!prompt || typeof prompt !== 'string') {
      throw new Error('Invalid prompt');
    }

    if (!resolution || !['1k', '2k', '4k'].includes(resolution)) {
      throw new Error('Invalid resolution. Must be 1k, 2k, or 4k');
    }

    if (
      !aspectRatio ||
      !['1:1', '16:9', '9:16', '4:3', '3:4'].includes(aspectRatio)
    ) {
      throw new Error('Invalid aspect ratio');
    }

    const trimmedPrompt = prompt.trim();
    if (trimmedPrompt.length === 0) {
      throw new Error('Prompt cannot be empty');
    }

    if (trimmedPrompt.length > 2000) {
      throw new Error('Prompt is too long (max 2000 characters)');
    }

    // Get authenticated user
    const user = await getUserInfo();
    if (!user) {
      throw new Error('Authentication required. Please sign in.');
    }

    // Calculate cost and check credits
    const costCredits = RESOLUTION_CREDITS[resolution as ImageResolution];
    const remainingCredits = await getRemainingCredits(user.id);

    if (remainingCredits < costCredits) {
      throw new Error(
        `Insufficient credits. Required: ${costCredits}, Available: ${remainingCredits}`
      );
    }

    // Generate slug from prompt
    let slug = promptToSlug(trimmedPrompt);

    // Ensure slug is unique (append random suffix if needed)
    if (await isSlugExists(slug)) {
      const randomSuffix = Math.random().toString(36).substring(2, 8);
      slug = `${slug}-${randomSuffix}`;
    }

    // Validate final slug
    if (!isValidSlug(slug)) {
      // Fallback to UUID-based slug if generation fails
      slug = `image-${getUuid().substring(0, 8)}`;
    }

    // Create task ID
    const taskId = getUuid();

    // Consume credits before starting generation
    await consumeCredits({
      userId: user.id,
      credits: costCredits,
      scene: CreditTransactionScene.PAYMENT,
      description: `Nano Banana Pro image generation (${resolution})`,
      metadata: JSON.stringify({
        taskId,
        resolution,
        aspectRatio,
        prompt: trimmedPrompt.substring(0, 100), // Store truncated prompt
      }),
    });

    // Call Gemini API to generate image
    const geminiClient = getGeminiClient();
    const generateRequest: GenerateImageRequest = {
      prompt: trimmedPrompt,
      resolution: resolution as ImageResolution,
      aspectRatio: aspectRatio as AspectRatio,
      numImages: 1,
    };

    let imageUrls: string[] = [];
    let status: 'pending' | 'processing' | 'completed' | 'failed' = 'processing';
    let errorMessage: string | null = null;

    try {
      const geminiResponse = await geminiClient.generateImage(generateRequest);

      if (geminiResponse.images && geminiResponse.images.length > 0) {
        imageUrls = geminiResponse.images.map((img) => img.url);
        status = 'completed';
      } else {
        status = 'failed';
        errorMessage = 'No images returned from Gemini API';
      }
    } catch (apiError: any) {
      console.error('Gemini API error:', apiError);
      status = 'failed';
      errorMessage = apiError.message || 'Image generation failed';
    }

    // Create image task record
    const newTask: NewImageTask = {
      id: taskId,
      userId: user.id,
      prompt: trimmedPrompt,
      resolution: resolution as ImageResolution,
      aspectRatio: aspectRatio as AspectRatio,
      imageUrls: imageUrls.length > 0 ? JSON.stringify(imageUrls) : null,
      slug,
      status,
      creditsUsed: costCredits,
      isPublic: false, // User must explicitly publish
      views: 0,
      likes: 0,
      errorMessage,
    };

    const createdTask = await createImageTask(newTask);

    return respData({
      id: createdTask.id,
      status: createdTask.status,
      slug: createdTask.slug,
      imageUrls: imageUrls,
    });
  } catch (error: any) {
    console.error('Nano Banana Pro generation error:', error);
    return respErr(error.message || 'Failed to generate image');
  }
}
