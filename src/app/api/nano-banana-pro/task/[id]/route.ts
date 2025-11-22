import { respData, respErr } from '@/shared/lib/resp';
import { getImageTaskById } from '@/shared/models/image_task';
import { getUserInfo } from '@/shared/models/user';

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

    // Parse image URLs from JSON
    let imageUrls: string[] = [];
    if (task.imageUrls) {
      try {
        imageUrls = JSON.parse(task.imageUrls);
      } catch (parseError) {
        console.error('Failed to parse imageUrls:', parseError);
      }
    }

    // Return task data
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
      errorMessage: task.errorMessage,
      createdAt: task.createdAt,
      updatedAt: task.updatedAt,
    });
  } catch (error: any) {
    console.error('Query task error:', error);
    return respErr(error.message || 'Failed to query task');
  }
}
