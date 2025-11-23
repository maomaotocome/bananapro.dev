import { respData, respErr } from '@/shared/lib/resp';
import { getImageTaskById, updateImageTask } from '@/shared/models/image_task';
import { getUserInfo } from '@/shared/models/user';
import { getKieAIClient } from '@/lib/kieai';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      throw new Error('Task ID is required');
    }

    // Get authenticated user
    const user = await getUserInfo();
    if (!user) {
      throw new Error('Authentication required. Please sign in.');
    }

    // Query task by ID
    const task = await getImageTaskById(id);

    if (!task) {
      throw new Error('Task not found');
    }

    // Ensure user can only query their own tasks
    if (task.userId !== user.id) {
      throw new Error('You do not have permission to view this task');
    }

    // Parse metadata
    let metadata: any = {};
    let errorMessage: string | null = null;
    if (task.metadata) {
      try {
        metadata = JSON.parse(task.metadata);
        errorMessage = metadata.error || null;
      } catch {
        // Ignore parse errors
      }
    }

    // If task is still processing, check Kie.ai status
    if (task.status === 'processing' && metadata.kieaiTaskId) {
      try {
        const kieaiClient = getKieAIClient();
        const queryResponse = await kieaiClient.queryTask(metadata.kieaiTaskId);

        console.log(`[Kie.ai] Polling task ${metadata.kieaiTaskId}: ${queryResponse.data.status}`);

        if (queryResponse.success) {
          const kieaiStatus = queryResponse.data.status;

          // Update task if Kie.ai reports completion
          if (kieaiStatus === 'success') {
            const imageUrls = queryResponse.data.image_urls;

            await updateImageTask(task.id, {
              status: 'completed',
              imageUrls: JSON.stringify(imageUrls),
              metadata: JSON.stringify({
                ...metadata,
                completedAt: new Date().toISOString(),
              }),
            });

            return respData({
              id: task.id,
              status: 'completed',
              prompt: task.prompt,
              resolution: task.resolution,
              aspectRatio: task.aspectRatio,
              imageUrls,
              slug: task.slug,
              isPublic: task.isPublic,
              views: task.views,
              likes: task.likes,
              creditsUsed: task.creditsUsed,
              errorMessage: null,
              createdAt: task.createdAt,
              updatedAt: new Date(),
            });
          } else if (kieaiStatus === 'failed') {
            const errorMsg = queryResponse.data.error || 'Generation failed';

            await updateImageTask(task.id, {
              status: 'failed',
              metadata: JSON.stringify({
                ...metadata,
                error: errorMsg,
                failedAt: new Date().toISOString(),
              }),
            });

            return respData({
              id: task.id,
              status: 'failed',
              prompt: task.prompt,
              resolution: task.resolution,
              aspectRatio: task.aspectRatio,
              imageUrls: [],
              slug: task.slug,
              isPublic: task.isPublic,
              views: task.views,
              likes: task.likes,
              creditsUsed: task.creditsUsed,
              errorMessage: errorMsg,
              createdAt: task.createdAt,
              updatedAt: new Date(),
            });
          }

          // Still processing - return current status
          return respData({
            id: task.id,
            status: 'processing',
            prompt: task.prompt,
            resolution: task.resolution,
            aspectRatio: task.aspectRatio,
            imageUrls: [],
            slug: task.slug,
            kieaiStatus,
            message: 'Task is still being processed. Please poll again in a few seconds.',
            createdAt: task.createdAt,
            updatedAt: task.updatedAt,
          });
        }
      } catch (queryError: any) {
        console.error('Failed to query Kie.ai status:', queryError);
        // Continue to return database status
      }
    }

    // Parse image URLs from database
    let imageUrls: string[] = [];
    if (task.imageUrls) {
      try {
        imageUrls = JSON.parse(task.imageUrls);
      } catch (parseError) {
        console.error('Failed to parse imageUrls:', parseError);
      }
    }

    // Return current database status
    return respData({
      id: task.id,
      status: task.status,
      prompt: task.prompt,
      resolution: task.resolution,
      aspectRatio: task.aspectRatio,
      imageUrls,
      slug: task.slug,
      isPublic: task.isPublic,
      views: task.views,
      likes: task.likes,
      creditsUsed: task.creditsUsed,
      errorMessage,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    });
  } catch (error: any) {
    console.error('Query task error:', error);
    return respErr(error.message || 'Failed to query task');
  }
}
