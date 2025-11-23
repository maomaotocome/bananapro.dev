# Async Image Generation Architecture

## 🏗️ Overview

Banana Pro uses an **asynchronous task-based architecture** for image generation to avoid serverless timeouts and provide a better user experience.

## 📊 Flow Diagram

```
Client                 Backend API              Database            Kie.ai API
  |                         |                       |                    |
  |  POST /generate         |                       |                    |
  |------------------------>|                       |                    |
  |                         |                       |                    |
  |                         | 1. Validate           |                    |
  |                         | 2. Deduct credits     |                    |
  |                         |                       |                    |
  |                         | 3. Create task        |                    |
  |                         | (status: pending)     |                    |
  |                         |---------------------> |                    |
  |                         |                       |                    |
  |                         | 4. Call createTask    |                    |
  |                         |-------------------------------------->      |
  |                         |                       |                    |
  |                         | 5. Get taskId         |                    |
  |                         |<--------------------------------------      |
  |                         |                       |                    |
  |                         | 6. Update status      |                    |
  |                         | (status: processing)  |                    |
  |                         |---------------------> |                    |
  |                         |                       |                    |
  |  {taskId, status}       |                       |                    |
  |<------------------------|                       |                    |
  |                         |                       |                    |
  |                         |                       |                    |
  | (Client polls every 2-3 seconds)                |                    |
  |                         |                       |                    |
  |  GET /task/{id}         |                       |                    |
  |------------------------>|                       |                    |
  |                         | 1. Get from DB        |                    |
  |                         |<--------------------- |                    |
  |                         |                       |                    |
  |                         | 2. If processing,     |                    |
  |                         |    query Kie.ai       |                    |
  |                         |-------------------------------------->      |
  |                         |                       |                    |
  |                         | 3. Get status         |                    |
  |                         |<--------------------------------------      |
  |                         |                       |                    |
  |                         | 4. If completed,      |                    |
  |                         |    update DB          |                    |
  |                         |---------------------> |                    |
  |                         |                       |                    |
  |  {status, imageUrls}    |                       |                    |
  |<------------------------|                       |                    |
```

## 🔄 Status Flow

```
pending → processing → completed
                    ↓
                  failed
```

### Status Meanings

- **`pending`**: Task created in DB, but Kie.ai task creation failed
- **`processing`**: Kie.ai task created successfully, waiting for completion
- **`completed`**: Image generation successful, URLs available
- **`failed`**: Generation failed (either at creation or processing)

## 📝 API Endpoints

### 1. Create Task

**`POST /api/nano-banana-pro/generate`**

**Request:**
```json
{
  "prompt": "A beautiful sunset over mountains",
  "resolution": "2k",
  "aspectRatio": "16:9"
}
```

**Response (Immediate):**
```json
{
  "success": true,
  "data": {
    "id": "task-uuid",
    "status": "processing",
    "slug": "beautiful-sunset-over-mountains",
    "kieaiTaskId": "kie-task-id",
    "message": "Task created successfully. Poll /api/nano-banana-pro/task/{id} for status."
  }
}
```

**Behavior:**
1. ✅ Validates request
2. ✅ Deducts credits **immediately**
3. ✅ Creates task in DB with `status: 'pending'`
4. ✅ Calls `kieai.createTask()` (does NOT wait for completion)
5. ✅ Updates DB to `status: 'processing'`
6. ✅ Returns task ID **immediately** (< 2 seconds)

### 2. Poll Task Status

**`GET /api/nano-banana-pro/task/:id`**

**Response (Processing):**
```json
{
  "success": true,
  "data": {
    "id": "task-uuid",
    "status": "processing",
    "prompt": "A beautiful sunset over mountains",
    "resolution": "2k",
    "aspectRatio": "16:9",
    "imageUrls": [],
    "kieaiStatus": "waiting",
    "message": "Task is still being processed. Please poll again in a few seconds.",
    "createdAt": "2025-01-23T12:00:00Z",
    "updatedAt": "2025-01-23T12:00:00Z"
  }
}
```

**Response (Completed):**
```json
{
  "success": true,
  "data": {
    "id": "task-uuid",
    "status": "completed",
    "prompt": "A beautiful sunset over mountains",
    "resolution": "2k",
    "aspectRatio": "16:9",
    "imageUrls": [
      "https://storage.kie.ai/images/abc123.png"
    ],
    "slug": "beautiful-sunset-over-mountains",
    "creditsUsed": 2,
    "createdAt": "2025-01-23T12:00:00Z",
    "updatedAt": "2025-01-23T12:00:15Z"
  }
}
```

**Behavior:**
1. ✅ Reads task from database
2. ✅ If `status === 'processing'`, queries Kie.ai for current status
3. ✅ If Kie.ai reports `success`, updates DB and returns images
4. ✅ If Kie.ai reports `failed`, updates DB with error
5. ✅ If still processing, returns current status

## 💡 Client Implementation

### React Example

```typescript
async function generateImage(prompt: string, resolution: string, aspectRatio: string) {
  // 1. Create task
  const createResponse = await fetch('/api/nano-banana-pro/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, resolution, aspectRatio }),
  });

  const { data } = await createResponse.json();
  const taskId = data.id;

  console.log('Task created:', taskId);

  // 2. Poll for completion
  const pollInterval = setInterval(async () => {
    const statusResponse = await fetch(`/api/nano-banana-pro/task/${taskId}`);
    const { data: task } = await statusResponse.json();

    console.log('Task status:', task.status);

    if (task.status === 'completed') {
      clearInterval(pollInterval);
      console.log('Images ready:', task.imageUrls);
      // Display images
    } else if (task.status === 'failed') {
      clearInterval(pollInterval);
      console.error('Generation failed:', task.errorMessage);
    }
  }, 2000); // Poll every 2 seconds

  // 3. Timeout after 2 minutes
  setTimeout(() => {
    clearInterval(pollInterval);
    console.error('Task timeout');
  }, 120000);
}
```

## ⚡ Performance Benefits

### Before (Synchronous)
- ❌ HTTP request open for 10-120 seconds
- ❌ Serverless function billed for entire duration
- ❌ Risk of timeout on slow generations
- ❌ User sees loading spinner for entire time

### After (Asynchronous)
- ✅ HTTP request returns in < 2 seconds
- ✅ Serverless function billed only for task creation
- ✅ No timeout risk
- ✅ User can navigate away and check back later
- ✅ Can show progress UI with polling

## 🛡️ Error Handling

### Task Creation Fails
- Status: `pending`
- Error in metadata
- Credits already deducted (consider refund logic)

### Kie.ai Task Creation Fails
- Status: `failed`
- Error message stored in metadata

### Generation Fails
- Status: `failed`
- Error from Kie.ai stored in metadata

### Timeout on Client
- Task continues processing on Kie.ai
- User can check status later via task ID

## 🔮 Future Improvements

1. **Webhooks**: Use Kie.ai's callback URL feature
2. **Background Jobs**: Use job queue (Bull, etc.) for processing
3. **Real-time Updates**: WebSockets for instant status updates
4. **Auto-retry**: Retry failed tasks automatically
5. **Credit Refunds**: Refund credits on permanent failures

## 📚 Related Files

- [src/app/api/nano-banana-pro/generate/route.ts](src/app/api/nano-banana-pro/generate/route.ts)
- [src/app/api/nano-banana-pro/task/[id]/route.ts](src/app/api/nano-banana-pro/task/[id]/route.ts)
- [src/lib/kieai/client.ts](src/lib/kieai/client.ts)
- [src/shared/models/image_task.ts](src/shared/models/image_task.ts)
