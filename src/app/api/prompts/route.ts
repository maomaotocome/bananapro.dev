import { respData, respErr } from '@/shared/lib/resp';
import {
  getPromptTemplates,
  getPromptTemplatesCount,
  PROMPT_CATEGORIES,
} from '@/shared/models/prompt_template';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const page = parseInt(searchParams.get('page') || '1', 10);
    const limit = parseInt(searchParams.get('limit') || '50', 10);
    const category = searchParams.get('category') || undefined;
    const featured = searchParams.get('featured');

    // Validate params
    if (page < 1 || limit < 1 || limit > 100) {
      throw new Error('Invalid pagination parameters');
    }

    const isFeatured =
      featured === 'true' ? true : featured === 'false' ? false : undefined;

    const [templates, total] = await Promise.all([
      getPromptTemplates({ category, isFeatured, page, limit }),
      getPromptTemplatesCount({ category, isFeatured }),
    ]);

    return respData({
      templates,
      categories: PROMPT_CATEGORIES,
      total,
      page,
      limit,
    });
  } catch (error: any) {
    console.error('Prompts API error:', error);
    return respErr(error.message || 'Failed to fetch prompts');
  }
}
