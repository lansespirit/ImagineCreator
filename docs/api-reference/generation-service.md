# Generation Service API Documentation

_Advanced AI Image Generation & Processing Engine_

## Service Overview

The Generation Service is ImagineCreator's core AI image creation engine, providing state-of-the-art text-to-image generation, image editing, and advanced processing capabilities. This service orchestrates multiple AI models to deliver professional-quality visual content at scale.

### Service Information
- **Service Name**: Generation Service  
- **Version**: v1.0
- **Port**: 8094
- **Base URL**: `/api/v1/generation`
- **Health Check**: `GET /health`
- **OpenAPI Documentation**: `/api-docs`
- **WebSocket Endpoint**: `wss://api.imaginecreator.com/ws/generation`

### Business Value
- **Multi-Model AI Engine**: Integration with Stable Diffusion XL, DALL-E 3, Midjourney, and custom models
- **Real-Time Processing**: WebSocket-based progress updates and streaming previews
- **Enterprise Scale**: Support for 10,000+ concurrent generations with intelligent queue management
- **Advanced Editing**: Inpainting, outpainting, upscaling, and style transfer capabilities

## Unified Response Format

All endpoints follow the standardized response structure defined in the [API System Architecture](../architecture/api-system-architecture.md):

```json
{
  "success": true|false,
  "data": {}, // Response payload
  "error": {  // Present when success=false
    "code": "ERROR_CODE", 
    "message": "Human readable message",
    "details": {},
    "supportId": "err_abc123def456"
  },
  "meta": {
    "requestId": "req_abc123",
    "timestamp": "2025-07-28T10:30:00Z", 
    "version": "v1.0"
  }
}
```

## 数据模型

### GenerationTask 生成任务模型

```typescript
interface GenerationTask {
  id: string; // 任务唯一标识
  userId: string; // 用户ID
  status: GenerationStatus; // 任务状态

  // 输入配置
  input: GenerationInput; // 生成输入
  template?: TemplateInfo; // 使用的模板

  // 输出结果
  output?: GenerationOutput; // 生成结果
  artifacts: GenerationArtifact[]; // 生成的资源文件

  // 进度信息
  progress: GenerationProgress; // 生成进度

  // 配置信息
  config: GenerationConfig; // 生成配置
  metadata: GenerationMetadata; // 元数据

  // 费用信息
  costs: GenerationCosts; // 费用详情

  // 时间信息
  createdAt: Date; // 创建时间
  startedAt?: Date; // 开始时间
  completedAt?: Date; // 完成时间
  estimatedCompletion?: Date; // 预计完成时间

  // 质量评估
  qualityAssessment?: QualityAssessment; // 质量评估结果
}

// 生成状态
enum GenerationStatus {
  PENDING = 'pending', // 等待中
  QUEUED = 'queued', // 已排队
  PROCESSING = 'processing', // 处理中
  POST_PROCESSING = 'post_processing', // 后处理中
  COMPLETED = 'completed', // 已完成
  FAILED = 'failed', // 失败
  CANCELLED = 'cancelled', // 已取消
  PARTIAL = 'partial', // 部分完成
}

// 生成输入
interface GenerationInput {
  // 主要输入
  prompt: string; // 主提示词
  negativePrompt?: string; // 负面提示词
  referenceImage?: string; // 参考图像URL

  // 图像参数
  width: number; // 宽度
  height: number; // 高度
  aspectRatio?: string; // 宽高比 (16:9, 1:1等)

  // 生成参数
  style?: string; // 风格
  quality: 'draft' | 'standard' | 'high' | 'ultra'; // 质量等级
  count: number; // 生成数量 (1-16)

  // 高级参数
  advanced?: AdvancedParameters; // 高级参数

  // 编辑模式
  editingMode?: EditingMode; // 编辑模式
  editingInput?: EditingInput; // 编辑输入
}

// 高级参数
interface AdvancedParameters {
  seed?: number; // 随机种子
  steps?: number; // 生成步数 (20-150)
  cfgScale?: number; // CFG Scale (1-20)
  samplerName?: string; // 采样器名称
  clipSkip?: number; // CLIP跳过层数

  // 控制网络
  controlNet?: {
    enabled: boolean;
    type: string; // canny, depth, pose等
    image: string; // 控制图像
    strength: number; // 控制强度 (0-1)
  };

  // LoRA模型
  lora?: {
    model: string; // LoRA模型名称
    strength: number; // LoRA强度 (0-1)
  }[];

  // 面部修复
  faceRestoration?: {
    enabled: boolean;
    method: 'CodeFormer' | 'GFPGAN';
    strength: number;
  };

  // 高分辨率修复
  hiresUpscale?: {
    enabled: boolean;
    upscaler: string;
    scale: number; // 放大倍数
    denoising: number; // 去噪强度
  };
}

// 编辑模式
enum EditingMode {
  TEXT_TO_IMAGE = 'text_to_image',
  IMAGE_TO_IMAGE = 'image_to_image',
  INPAINTING = 'inpainting',
  OUTPAINTING = 'outpainting',
  UPSCALING = 'upscaling',
  STYLE_TRANSFER = 'style_transfer',
  BACKGROUND_REMOVAL = 'background_removal',
  OBJECT_REPLACEMENT = 'object_replacement',
}

// 编辑输入
interface EditingInput {
  sourceImage?: string; // 源图像
  maskImage?: string; // 遮罩图像
  targetRegion?: BoundingBox; // 目标区域
  referenceStyle?: string; // 参考风格图像
  editStrength?: number; // 编辑强度 (0-1)
  preserveOriginal?: boolean; // 保留原始内容
}

// 边界框
interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

// 生成进度
interface GenerationProgress {
  percentage: number; // 完成百分比 (0-100)
  currentStep: number; // 当前步骤
  totalSteps: number; // 总步骤数
  stage: GenerationStage; // 当前阶段
  stageDescription: string; // 阶段描述
  eta: number; // 预计剩余时间(秒)

  // 详细进度
  preprocessing: ProgressStage; // 预处理进度
  generation: ProgressStage; // 生成进度
  postprocessing: ProgressStage; // 后处理进度
}

// 生成阶段
enum GenerationStage {
  INITIALIZING = 'initializing',
  PREPROCESSING = 'preprocessing',
  GENERATING = 'generating',
  POSTPROCESSING = 'postprocessing',
  FINALIZING = 'finalizing',
}

// 阶段进度
interface ProgressStage {
  status: 'pending' | 'running' | 'completed';
  progress: number; // 0-100
  message?: string;
}

// 生成输出
interface GenerationOutput {
  images: GeneratedImage[]; // 生成的图像
  metadata: OutputMetadata; // 输出元数据
  statistics: GenerationStats; // 生成统计
}

// 生成的图像
interface GeneratedImage {
  id: string; // 图像ID
  url: string; // 图像URL
  thumbnailUrl: string; // 缩略图URL
  format: 'png' | 'jpg' | 'webp'; // 图像格式
  size: {
    width: number;
    height: number;
    fileSize: number; // 文件大小(字节)
  };

  // 质量信息
  quality: {
    score: number; // 质量评分 (0-1)
    metrics: QualityMetrics; // 质量指标
  };

  // 生成信息
  seed: number; // 使用的种子
  model: string; // 使用的模型
  parameters: any; // 生成参数

  // 元数据
  exif?: Record<string, any>; // EXIF信息
  hash: string; // 图像哈希
}

// 质量指标
interface QualityMetrics {
  clarity: number; // 清晰度
  colorBalance: number; // 色彩平衡
  composition: number; // 构图
  adherence: number; // 提示词契合度
  aesthetics: number; // 美学评分
  technical: number; // 技术质量
}

// 输出元数据
interface OutputMetadata {
  totalImages: number; // 总图像数
  successfulImages: number; // 成功生成的图像数
  failedImages: number; // 失败的图像数
  averageQuality: number; // 平均质量分
  processingTime: number; // 总处理时间(秒)
  modelInfo: ModelInfo; // 模型信息
}

// 模型信息
interface ModelInfo {
  name: string; // 模型名称
  version: string; // 模型版本
  provider: string; // 提供商
  type: 'text-to-image' | 'image-to-image' | 'inpainting' | 'upscaling';
  capabilities: string[]; // 支持的功能
}
```

### GenerationQueue 生成队列模型

```typescript
interface GenerationQueue {
  position: number; // 队列位置
  estimatedWaitTime: number; // 预计等待时间(秒)
  queueLength: number; // 队列长度
  priority: QueuePriority; // 优先级
  fastTrackAvailable: boolean; // 是否可使用快速通道
  fastTrackCost: number; // 快速通道费用
}

enum QueuePriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
}
```

## 图像生成接口

### 创建生成任务

```http
POST /api/v1/generation/tasks
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "input": {
    "prompt": "A serene mountain landscape at golden hour, professional photography, highly detailed, 8K resolution",
    "negativePrompt": "blurry, low quality, cartoon, anime",
    "width": 1024,
    "height": 768,
    "quality": "high",
    "count": 4,
    "style": "photorealistic"
  },
  "config": {
    "model": "stable-diffusion-xl",
    "priority": "normal",
    "enableQualityCheck": true,
    "saveToGallery": true
  },
  "advanced": {
    "seed": 42,
    "steps": 50,
    "cfgScale": 7.5,
    "samplerName": "DPM++ 2M Karras"
  }
}
```

**响应示例**:

```json
{
  "success": true,
  "data": {
    "id": "gen_abc123def456",
    "status": "queued",
    "queueInfo": {
      "position": 5,
      "estimatedWaitTime": 120,
      "queueLength": 23,
      "priority": "normal"
    },
    "costs": {
      "credits": 8,
      "estimatedTime": 180
    },
    "createdAt": "2025-07-19T10:30:00Z",
    "estimatedCompletion": "2025-07-19T10:33:00Z"
  }
}
```

### 获取任务状态和进度

```http
GET /api/v1/generation/tasks/{taskId}
Authorization: Bearer <access-token>
```

**响应示例**:

```json
{
  "success": true,
  "data": {
    "id": "gen_abc123def456",
    "status": "processing",
    "progress": {
      "percentage": 65,
      "currentStep": 33,
      "totalSteps": 50,
      "stage": "generating",
      "stageDescription": "正在生成第3张图像",
      "eta": 45,
      "preprocessing": {
        "status": "completed",
        "progress": 100
      },
      "generation": {
        "status": "running",
        "progress": 65,
        "message": "使用 Stable Diffusion XL 生成中"
      },
      "postprocessing": {
        "status": "pending",
        "progress": 0
      }
    },
    "partialResults": [
      {
        "id": "img_1",
        "url": "https://cdn.imagecreator.com/generations/gen_abc123def456/img_1.png",
        "thumbnailUrl": "https://cdn.imagecreator.com/thumbnails/gen_abc123def456/img_1_thumb.jpg",
        "quality": {
          "score": 0.87,
          "metrics": {
            "clarity": 0.91,
            "colorBalance": 0.85,
            "composition": 0.89,
            "adherence": 0.84,
            "aesthetics": 0.88
          }
        }
      }
    ],
    "estimatedCompletion": "2025-07-19T10:32:15Z"
  }
}
```

### 获取完成的任务结果

```http
GET /api/v1/generation/tasks/{taskId}/results
Authorization: Bearer <access-token>
```

**响应示例**:

```json
{
  "success": true,
  "data": {
    "taskId": "gen_abc123def456",
    "status": "completed",
    "output": {
      "images": [
        {
          "id": "img_1",
          "url": "https://cdn.imagecreator.com/generations/gen_abc123def456/img_1.png",
          "thumbnailUrl": "https://cdn.imagecreator.com/thumbnails/gen_abc123def456/img_1_thumb.jpg",
          "format": "png",
          "size": {
            "width": 1024,
            "height": 768,
            "fileSize": 2048576
          },
          "quality": {
            "score": 0.87,
            "metrics": {
              "clarity": 0.91,
              "colorBalance": 0.85,
              "composition": 0.89,
              "adherence": 0.84,
              "aesthetics": 0.88,
              "technical": 0.86
            }
          },
          "seed": 42,
          "model": "stable-diffusion-xl-v1.0",
          "hash": "sha256:abc123..."
        }
      ],
      "metadata": {
        "totalImages": 4,
        "successfulImages": 4,
        "failedImages": 0,
        "averageQuality": 0.86,
        "processingTime": 156,
        "modelInfo": {
          "name": "Stable Diffusion XL",
          "version": "1.0",
          "provider": "Stability AI",
          "type": "text-to-image"
        }
      },
      "statistics": {
        "totalSteps": 50,
        "averageStepsPerImage": 50,
        "totalTokensUsed": 156,
        "gpuTimeUsed": 45.2
      }
    },
    "qualityAssessment": {
      "overallRating": "excellent",
      "feedback": [
        "图像清晰度很高",
        "色彩平衡良好",
        "构图符合摄影美学",
        "很好地体现了提示词要求"
      ],
      "suggestions": [
        "可以尝试调整CFG Scale以获得更好的细节",
        "考虑使用不同的采样器来改善纹理"
      ]
    },
    "costs": {
      "creditsUsed": 8,
      "actualTime": 156,
      "breakdown": {
        "baseGeneration": 6,
        "qualityEnhancement": 1,
        "postProcessing": 1
      }
    }
  }
}
```

### 取消生成任务

```http
DELETE /api/v1/generation/tasks/{taskId}
Authorization: Bearer <access-token>
```

## 图像编辑接口

### 图像到图像转换

```http
POST /api/v1/generation/image-to-image
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "sourceImage": "https://example.com/source-image.jpg",
  "prompt": "Transform this landscape into a winter scene with snow",
  "strength": 0.7,
  "preserveComposition": true,
  "config": {
    "width": 1024,
    "height": 768,
    "quality": "high",
    "steps": 40
  }
}
```

### 图像修复(Inpainting)

```http
POST /api/v1/generation/inpaint
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "sourceImage": "https://example.com/source-image.jpg",
  "maskImage": "https://example.com/mask-image.png",
  "prompt": "Replace the object with a beautiful flower garden",
  "inpaintingFill": "original",
  "maskBlur": 4,
  "config": {
    "strength": 0.8,
    "steps": 50,
    "preserveBackground": true
  }
}
```

### 图像扩展(Outpainting)

```http
POST /api/v1/generation/outpaint
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "sourceImage": "https://example.com/source-image.jpg",
  "expandDirection": "all",
  "expandRatio": 1.5,
  "prompt": "Extend the landscape naturally in all directions",
  "seamBlending": true,
  "config": {
    "quality": "high",
    "preserveStyle": true
  }
}
```

### 图像放大

```http
POST /api/v1/generation/upscale
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "sourceImage": "https://example.com/source-image.jpg",
  "scaleFactor": 4,
  "upscaler": "ESRGAN",
  "enhanceFaces": true,
  "preserveDetails": true,
  "config": {
    "outputFormat": "png",
    "quality": "ultra"
  }
}
```

### 背景移除

```http
POST /api/v1/generation/remove-background
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "sourceImage": "https://example.com/source-image.jpg",
  "method": "ai_automatic",
  "refinement": {
    "edgeSmoothing": true,
    "featherRadius": 2
  },
  "outputFormat": "png"
}
```

## 批量生成接口

### 创建批量生成任务

```http
POST /api/v1/generation/batch
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "tasks": [
    {
      "prompt": "A cat sitting in a garden",
      "config": {"width": 512, "height": 512}
    },
    {
      "prompt": "A dog running in a park",
      "config": {"width": 512, "height": 512}
    }
  ],
  "batchConfig": {
    "parallelism": 3,
    "priority": "normal",
    "notifyOnComplete": true,
    "failOnFirstError": false
  }
}
```

### 获取批量任务状态

```http
GET /api/v1/generation/batch/{batchId}
Authorization: Bearer <access-token>
```

## 模型管理接口

### 获取可用模型列表

```http
GET /api/v1/generation/models
Authorization: Bearer <access-token>
Query Parameters:
  - type: 模型类型过滤
  - provider: 提供商过滤
  - capability: 功能过滤
```

**响应示例**:

```json
{
  "success": true,
  "data": [
    {
      "id": "stable-diffusion-xl",
      "name": "Stable Diffusion XL",
      "version": "1.0",
      "provider": "Stability AI",
      "type": "text-to-image",
      "capabilities": ["txt2img", "img2img", "inpainting"],
      "supportedSizes": [
        { "width": 512, "height": 512 },
        { "width": 768, "height": 768 },
        { "width": 1024, "height": 1024 }
      ],
      "credits": {
        "perImage": 2,
        "highQuality": 3
      },
      "performance": {
        "averageTime": 15,
        "qualityRating": 4.8
      },
      "status": "active"
    }
  ]
}
```

### 获取模型详情

```http
GET /api/v1/generation/models/{modelId}
Authorization: Bearer <access-token>
```

## 队列管理接口

### 获取队列状态

```http
GET /api/v1/generation/queue/status
Authorization: Bearer <access-token>
```

**响应示例**:

```json
{
  "success": true,
  "data": {
    "totalJobs": 156,
    "runningJobs": 23,
    "queuedJobs": 133,
    "averageWaitTime": 180,
    "systemLoad": {
      "cpu": 0.75,
      "gpu": 0.82,
      "memory": 0.68
    },
    "priorities": {
      "urgent": 3,
      "high": 12,
      "normal": 95,
      "low": 23
    }
  }
}
```

### 使用快速通道

```http
POST /api/v1/generation/tasks/{taskId}/fast-track
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "acceptCost": true,
  "paymentMethod": "credits"
}
```

## 实时WebSocket接口

### 订阅生成进度

```javascript
const ws = new WebSocket('ws://localhost:8094/ws?token=your-jwt-token');

// 订阅特定任务进度
ws.send(
  JSON.stringify({
    type: 'subscribe',
    channel: 'generation_progress',
    taskId: 'gen_abc123def456',
  })
);

// 接收进度更新
ws.onmessage = event => {
  const data = JSON.parse(event.data);

  switch (data.type) {
    case 'progress_update':
      console.log(`Progress: ${data.progress.percentage}%`);
      break;
    case 'partial_result':
      console.log('Partial image ready:', data.imageUrl);
      break;
    case 'task_completed':
      console.log('Generation completed:', data.results);
      break;
    case 'task_failed':
      console.log('Generation failed:', data.error);
      break;
  }
};
```

### 流式预览

```javascript
// 启用流式预览
ws.send(
  JSON.stringify({
    type: 'enable_streaming',
    taskId: 'gen_abc123def456',
    previewInterval: 10, // 每10步发送一次预览
  })
);

ws.onmessage = event => {
  const data = JSON.parse(event.data);
  if (data.type === 'streaming_preview') {
    // 显示生成过程中的预览图像
    updatePreview(data.previewImage);
  }
};
```

## 错误代码说明

| 错误代码                          | HTTP状态 | 描述             | 解决方案                 |
| --------------------------------- | -------- | ---------------- | ------------------------ |
| `GENERATION_INVALID_INPUT`        | 400      | 生成输入无效     | 检查输入参数格式         |
| `GENERATION_QUOTA_EXCEEDED`       | 429      | 生成配额超限     | 等待配额重置或升级账户   |
| `GENERATION_QUEUE_FULL`           | 503      | 生成队列已满     | 稍后重试或使用快速通道   |
| `GENERATION_MODEL_UNAVAILABLE`    | 503      | 模型不可用       | 选择其他模型或稍后重试   |
| `GENERATION_TIMEOUT`              | 408      | 生成超时         | 降低复杂度或增加超时时间 |
| `GENERATION_CONTENT_BLOCKED`      | 422      | 内容被阻止       | 修改提示词符合内容政策   |
| `GENERATION_INSUFFICIENT_CREDITS` | 402      | 积分不足         | 充值积分                 |
| `GENERATION_SIZE_NOT_SUPPORTED`   | 400      | 不支持的图像尺寸 | 使用支持的尺寸           |

## 配额和限制

### 用户限制

| 用户类型 | 每日生成数 | 并发任务数 | 最大分辨率 | 队列优先级 |
| -------- | ---------- | ---------- | ---------- | ---------- |
| 免费用户 | 20         | 1          | 512x512    | 低         |
| 普通用户 | 100        | 3          | 1024x1024  | 普通       |
| 付费用户 | 500        | 8          | 2048x2048  | 高         |
| 企业用户 | 无限制     | 20         | 4096x4096  | 紧急       |

### 技术限制

- **最大图像尺寸**: 4096x4096
- **最大批量大小**: 50个任务
- **最大生成数量**: 16张/任务
- **最长等待时间**: 30分钟

## 示例代码

### JavaScript/TypeScript客户端

```typescript
import { GenerationServiceAPI } from '@imagine-creator/api-sdk';

const genAPI = new GenerationServiceAPI({
  baseURL: 'https://api.imagecreator.com',
  apiKey: 'your-api-key',
});

// 文本生成图像
const task = await genAPI.createTask({
  input: {
    prompt: 'A beautiful sunset over the mountains',
    width: 1024,
    height: 768,
    quality: 'high',
    count: 4,
  },
  config: {
    model: 'stable-diffusion-xl',
    enableQualityCheck: true,
  },
});

console.log('Task created:', task.id);

// 实时监听进度
const progressSubscription = genAPI.subscribeToProgress(task.id, progress => {
  console.log(`Progress: ${progress.percentage}%`);

  if (progress.status === 'completed') {
    console.log('Generation completed!');
    progressSubscription.unsubscribe();
  }
});

// 获取最终结果
const results = await genAPI.waitForCompletion(task.id);
console.log('Generated images:', results.output.images);

// 图像编辑
const editTask = await genAPI.editImage({
  mode: 'image_to_image',
  sourceImage: 'https://example.com/source.jpg',
  prompt: 'Transform into anime style',
  strength: 0.7,
});
```

### Python客户端

```python
import asyncio
from imagine_creator_sdk import GenerationService

# 初始化服务
gen_service = GenerationService(
    base_url='https://api.imagecreator.com',
    api_key='your-api-key'
)

async def generate_images():
    # 创建生成任务
    task = await gen_service.create_task({
        'input': {
            'prompt': 'A cyberpunk cityscape at night',
            'width': 1024,
            'height': 1024,
            'quality': 'high',
            'count': 2
        },
        'config': {
            'model': 'stable-diffusion-xl'
        }
    })

    print(f"Task created: {task['id']}")

    # 监听进度
    async for progress in gen_service.stream_progress(task['id']):
        print(f"Progress: {progress['percentage']}%")

        if progress['status'] == 'completed':
            break

    # 获取结果
    results = await gen_service.get_results(task['id'])

    for i, image in enumerate(results['output']['images']):
        print(f"Image {i+1}: {image['url']}")
        print(f"Quality score: {image['quality']['score']}")

# 运行异步任务
asyncio.run(generate_images())
```

### cURL示例

```bash
# 创建生成任务
curl -X POST "https://api.imagecreator.com/api/v1/generation/tasks" \
  -H "Authorization: Bearer your-jwt-token" \
  -H "Content-Type: application/json" \
  -d '{
    "input": {
      "prompt": "A serene mountain landscape",
      "width": 1024,
      "height": 768,
      "quality": "high",
      "count": 2
    },
    "config": {
      "model": "stable-diffusion-xl"
    }
  }'

# 获取任务状态
curl -X GET "https://api.imagecreator.com/api/v1/generation/tasks/gen_abc123def456" \
  -H "Authorization: Bearer your-jwt-token"

# 图像到图像转换
curl -X POST "https://api.imagecreator.com/api/v1/generation/image-to-image" \
  -H "Authorization: Bearer your-jwt-token" \
  -H "Content-Type: application/json" \
  -d '{
    "sourceImage": "https://example.com/source.jpg",
    "prompt": "Transform into oil painting style",
    "strength": 0.8
  }'
```

## 相关文档

- [AI Agent Service API](./ai-agent-service.md) - AI代理服务接口
- [Template Service API](./template-service.md) - 模板管理接口
- [User Service API](./user-service.md) - 用户管理接口
- [图像生成技术文档](../technical/image-generation-pipeline.md)

---

**服务负责人**: 图像生成团队  
**文档版本**: v1.0  
**最后更新**: 2025-07-19
