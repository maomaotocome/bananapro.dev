import { respData, respErr } from '@/shared/lib/resp';
import {
  getImageTaskById,
  incrementImageTaskLikes,
} from '@/shared/models/image_task';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id) {
      throw new Error('Image task ID is required');
    }

    // Verify image exists and is public
    const imageTask = await getImageTaskById(id);

    if (!imageTask) {
      throw new Error('Image not found');
    }

    if (!imageTask.isPublic) {
      throw new Error('Image is not public');
    }

    // Increment likes
    await incrementImageTaskLikes(id);

    return respData({ message: 'Image liked successfully' });
  } catch (error: any) {
    console.error('Like image error:', error);
    return respErr(error.message || 'Failed to like image');
  }
}
