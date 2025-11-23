import { getKieAIClient, RESOLUTION_CREDITS } from '@/lib/kieai';
import type {
  AspectRatio,
  GenerateImageRequest,
  ImageResolution,
} from '@/lib/kieai';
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

    // Create Kie.ai task (async - don't wait for completion)
    const kieaiClient = getKieAIClient();
    let kieaiTaskId: string | null = null;
    let initialStatus: 'pending' | 'processing' | 'completed' | 'failed' = 'pending';
    let metadata: any = {
      resolution,
      aspectRatio,
      prompt: trimmedPrompt.substring(0, 100),
    };

    try {
      // Only create the task on Kie.ai, don't wait for completion
      const createResponse = await kieaiClient.createTask({
        prompt: trimmedPrompt,
        resolution: resolution as ImageResolution,
        aspectRatio: aspectRatio as AspectRatio,
        numImages: 1,
      });

      if (createResponse.success) {
        kieaiTaskId = createResponse.data.taskId;
        initialStatus = 'processing';
        metadata.kieaiTaskId = kieaiTaskId;

        console.log(`[Kie.ai] Task created: ${kieaiTaskId} for user task: ${taskId}`);
      } else {
        initialStatus = 'failed';
        metadata.error = 'Failed to create Kie.ai task';
      }
    } catch (apiError: any) {
      console.error('Failed to create Kie.ai task:', apiError);
      initialStatus = 'failed';
      metadata.error = apiError.message || 'API connection failed';
    }

    // Create image task record immediately (before generation completes)
    const newTask: NewImageTask = {
      id: taskId,
      userId: user.id,
      prompt: trimmedPrompt,
      resolution: resolution as ImageResolution,
      aspectRatio: aspectRatio as AspectRatio,
      imageUrls: null, // Will be updated when generation completes
      slug,
      status: initialStatus,
      creditsUsed: costCredits,
      isPublic: false,
      views: 0,
      likes: 0,
      metadata: JSON.stringify(metadata),
    };

    const createdTask = await createImageTask(newTask);

    // Return task ID immediately - client should poll /api/nano-banana-pro/task/[id]
    return respData({
      id: createdTask.id,
      status: createdTask.status,
      slug: createdTask.slug,
      kieaiTaskId,
      message: initialStatus === 'processing'
        ? 'Task created successfully. Poll /api/nano-banana-pro/task/{id} for status.'
        : 'Task creation failed. Check task status for details.',
    });
  } catch (error: any) {
    console.error('Nano Banana Pro generation error:', error);
    return respErr(error.message || 'Failed to generate image');
  }
}
