import { respData, respErr } from '@/shared/lib/resp';
import { getImageTaskById, updateImageTask } from '@/shared/models/image_task';
import { getUserInfo } from '@/shared/models/user';

export async function POST(request: Request) {
  try {
    const { imageTaskId } = await request.json();

    if (!imageTaskId) {
      throw new Error('Image task ID is required');
    }

    // Get authenticated user
    const user = await getUserInfo();
    if (!user) {
      throw new Error('Authentication required. Please sign in.');
    }

    // Get the image task
    const task = await getImageTaskById(imageTaskId);

    if (!task) {
      throw new Error('Image task not found');
    }

    // Ensure user owns this task
    if (task.userId !== user.id) {
      throw new Error('You do not have permission to publish this task');
    }

    // Ensure task is completed successfully
    if (task.status !== 'completed') {
      throw new Error('Only completed tasks can be published to gallery');
    }

    // Check if already public
    if (task.isPublic) {
      return respData({ message: 'Image is already published to gallery' });
    }

    // Update task to make it public
    await updateImageTask(imageTaskId, {
      isPublic: true,
    });

    return respData({
      message: 'Successfully published to gallery',
      slug: task.slug,
    });
  } catch (error: any) {
    console.error('Publish to gallery error:', error);
    return respErr(error.message || 'Failed to publish to gallery');
  }
}
