# Kie.ai API Integration Guide

## Overview

Banana Pro now uses **Kie.ai's Nano Banana Pro API** for image generation powered by Google's Gemini 3 Pro Image model.

### Why Kie.ai?

- **Cost-effective**: $0.020 per image (nearly half the price of Google's direct pricing)
- **Same quality**: Powered by Google's Gemini 3 Pro Image
- **Better features**:
  - Native 2K output with intelligent 4K scaling
  - Studio-quality visuals with improved text rendering
  - Stable image editing capabilities
  - Async task-based generation for better reliability

## API Integration

### Architecture

Kie.ai uses a two-step async task pattern:

1. **Create Task** → Returns `taskId`
2. **Poll Status** → Query `taskId` until `status` is `success` or `failed`

This approach is more reliable than synchronous generation for large images.

### Implementation

**New Files Created:**
- [`src/lib/kieai/client.ts`](src/lib/kieai/client.ts) - Kie.ai API client with polling logic
- [`src/lib/kieai/types.ts`](src/lib/kieai/types.ts) - TypeScript type definitions
- [`src/lib/kieai/index.ts`](src/lib/kieai/index.ts) - Public API exports

**Modified Files:**
- [`src/config/index.ts`](src/config/index.ts) - Added `kieai_api_key` and `kieai_api_base`
- [`src/app/api/nano-banana-pro/generate/route.ts`](src/app/api/nano-banana-pro/generate/route.ts) - Switched from Gemini to Kie.ai client

## Getting Started

### 1. Get Your API Key

Visit **https://kie.ai/nano-banana-pro** and:
1. Create an account
2. Complete the recharge/payment
3. Navigate to API dashboard
4. Copy your API key

### 2. Configure Environment Variables

Update your `.env.development` file:

```bash
# Kie.ai API (推荐 - 价格仅为 Google 直接调用的一半)
# 获取 API Key: https://kie.ai/nano-banana-pro
# 定价: $0.020/图片 (1K=1 credit, 2K=2 credits, 4K=5 credits)
KIEAI_API_KEY="your-actual-kieai-api-key-here"
KIEAI_API_BASE="https://api.kie.ai/api/v1"
```

**For production (Vercel)**, add these environment variables:
```
KIEAI_API_KEY=your-actual-kieai-api-key
KIEAI_API_BASE=https://api.kie.ai/api/v1
```

### 3. Test the Integration

Start the development server:

```bash
pnpm dev
```

Visit http://localhost:3000 and test image generation:
- Enter a prompt
- Select resolution (1K, 2K, or 4K)
- Choose aspect ratio
- Click "Generate"

The system will:
1. Create a task via Kie.ai API
2. Poll the task status every 2 seconds (max 60 attempts = 2 minutes)
3. Display the generated image when ready

## API Client Features

### KieAIClient Class

```typescript
import { getKieAIClient } from '@/lib/kieai';

const client = getKieAIClient();

// Generate image with automatic polling
const response = await client.generateImage({
  prompt: "A beautiful sunset over mountains",
  resolution: "2k",
  aspectRatio: "16:9",
  outputFormat: "png", // or "jpg"
});

console.log(response.images[0].url);
```

### Manual Task Control

```typescript
// Step 1: Create task
const createResponse = await client.createTask({
  prompt: "A beautiful sunset",
  resolution: "2k",
  aspectRatio: "16:9",
});

const taskId = createResponse.data.taskId;

// Step 2: Poll task (manual)
const queryResponse = await client.queryTask(taskId);

if (queryResponse.data.status === 'success') {
  console.log('Images:', queryResponse.data.image_urls);
}
```

## Pricing & Credits

| Resolution | Credits | Cost (@ $0.020/image) |
|------------|---------|----------------------|
| 1K (1024px) | 1 credit | $0.020 |
| 2K (2048px) | 2 credits | $0.040 |
| 4K (4096px) | 5 credits | $0.100 |

**Compared to Google Direct Pricing**: Nearly 50% cheaper!

## API Endpoints

### Create Task
```http
POST https://api.kie.ai/api/v1/jobs/createTask
Authorization: Bearer YOUR_API_KEY
Content-Type: application/json

{
  "prompt": "A beautiful sunset",
  "resolution": "2K",
  "aspect_ratio": "16:9",
  "output_format": "png"
}
```

### Query Task
```http
GET https://api.kie.ai/api/v1/jobs/recordInfo?taskId=TASK_ID
Authorization: Bearer YOUR_API_KEY
```

## Supported Parameters

### Required
- `prompt` (string): Text description of the image
- `resolution` (string): `"1K"`, `"2K"`, or `"4K"` (uppercase)
- `aspect_ratio` (string): `"1:1"`, `"16:9"`, `"9:16"`, `"4:3"`, `"3:4"`
- `output_format` (string): `"png"` or `"jpg"`

### Optional
- `negative_prompt` (string): What to avoid in the image
- `seed` (number): Reproducible generation
- `num_images` (number): 1-4 images per request
- `guidance_scale` (number): Creative freedom (default: 7.5)

## Troubleshooting

### Error: "KIEAI_API_KEY is required"

Make sure you've added `KIEAI_API_KEY` to your environment variables.

### Error: "Task timeout: exceeded 60 polling attempts"

The image generation took longer than 2 minutes. This is rare for 1K/2K images but can happen for 4K images.

**Solution**: Increase `maxAttempts` parameter in client:
```typescript
await client.generateImage(request, 2000, 120); // 120 attempts = 4 minutes
```

### Error: "Task failed: ..."

Check:
1. Your API key has sufficient balance
2. Prompt doesn't violate content policy
3. Parameters are valid (resolution in uppercase, etc.)

## Migration from Gemini

If upgrading from direct Gemini API:

1. **No code changes needed** - The same `GenerateImageRequest` interface is used
2. **Environment variables** - Just update `.env` to use `KIEAI_API_KEY`
3. **Credits** - Same credit cost mapping (1K=1, 2K=2, 4K=5)
4. **Response format** - Same `GenerateImageResponse` structure

## Next Steps

After integration:

1. ✅ Test image generation with different prompts
2. ✅ Monitor Kie.ai dashboard for usage
3. ✅ Set up billing alerts
4. ⏳ Deploy to Vercel with environment variables
5. ⏳ Monitor production performance

## Resources

- **Official Docs**: https://kie.ai/nano-banana-pro
- **API Playground**: Test prompts before integrating
- **DEV Tutorial**: https://dev.to/googleai/introducing-nano-banana-pro-complete-developer-tutorial-5fc8
- **Pricing**: https://kie.ai/nano-banana-pro#pricing

---

**Integration completed!** 🎉

The system now uses Kie.ai's cost-effective Nano Banana Pro API while maintaining the same quality and user experience.
