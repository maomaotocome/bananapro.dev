import { respData, respErr } from '@/shared/lib/resp';
import {
  getLatestGalleryImages,
  getMostPopularGalleryImages,
  getMostViewedGalleryImages,
} from '@/shared/models/image_task';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '20', 10);
    const sort = searchParams.get('sort') || 'latest';

    // Validate params
    if (page < 1 || limit < 1 || limit > 100) {
      throw new Error('Invalid pagination parameters');
    }

    const offset = (page - 1) * limit;

    let images;

    switch (sort) {
      case 'popular':
        // Sort by likes (popularity)
        images = await getMostPopularGalleryImages(limit, offset);
        break;

      case 'views':
        // Sort by views (most viewed)
        images = await getMostViewedGalleryImages(limit, offset);
        break;

      case 'latest':
      default:
        // Sort by latest (default)
        images = await getLatestGalleryImages(limit, offset);
        break;
    }

    return respData({
      images,
      page,
      limit,
      sort,
    });
  } catch (error: any) {
    console.error('Gallery API error:', error);
    return respErr(error.message || 'Failed to fetch gallery images');
  }
}
