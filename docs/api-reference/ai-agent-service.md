# AI Agent Service API 文档

## 概述

AI Agent Service是ImagineCreator的核心AI编排服务，负责协调多个AI代理进行智能图像生成。服务集成了多种AI模型，提供智能提示词优化、风格迁移、图像增强等高级功能。

## 服务信息

- **服务名称**: AI Agent Service
- **版本**: v1.0
- **端口**: 8092
- **基础URL**: `/api/v1/ai-agents`
- **健康检查**: `GET /health`
- **OpenAPI文档**: `/api-docs`
- **WebSocket端点**: `ws://localhost:8092/ws`

## 数据模型

### AIAgent AI代理模型
```typescript
interface AIAgent {
  id: string;                    // 代理唯一标识
  name: string;                  // 代理名称
  type: AIAgentType;             // 代理类型
  description: string;           // 代理描述
  
  // 配置信息
  config: AIAgentConfig;         // 代理配置
  capabilities: Capability[];    // 能力列表
  supportedModels: string[];     // 支持的模型
  
  // 状态信息
  status: 'active' | 'inactive' | 'maintenance'; // 状态
  version: string;               // 版本
  lastUpdated: Date;             // 最后更新时间
  
  // 性能指标
  performance: AgentPerformance; // 性能统计
  
  // 访问控制
  accessLevel: 'public' | 'premium' | 'admin'; // 访问级别
  requiredCredits: number;       // 所需积分
}

// AI代理类型
enum AIAgentType {
  PROMPT_OPTIMIZER = 'prompt_optimizer',     // 提示词优化器
  STYLE_ANALYZER = 'style_analyzer',         // 风格分析器
  IMAGE_ENHANCER = 'image_enhancer',         // 图像增强器
  CONTENT_MODERATOR = 'content_moderator',   // 内容审核器
  QUALITY_ASSESSOR = 'quality_assessor',     // 质量评估器
  TAG_GENERATOR = 'tag_generator',           // 标签生成器
  PROMPT_TRANSLATOR = 'prompt_translator'    // 提示词翻译器
}

// 代理配置
interface AIAgentConfig {
  model: {
    name: string;                // 模型名称
    version: string;             // 模型版本
    provider: string;            // 提供商 (OpenAI, Anthropic, etc)
    endpoint?: string;           // 自定义端点
  };
  
  parameters: {
    temperature?: number;        // 温度参数
    maxTokens?: number;          // 最大令牌数
    topP?: number;               // Top-p采样
    frequencyPenalty?: number;   // 频率惩罚
    presencePenalty?: number;    // 存在惩罚
  };
  
  constraints: {
    maxRequestsPerMinute: number; // 每分钟最大请求数
    maxConcurrentRequests: number; // 最大并发请求数
    timeoutSeconds: number;       // 超时时间
  };
  
  features: {
    streaming: boolean;          // 支持流式输出
    caching: boolean;            // 支持缓存
    batching: boolean;           // 支持批处理
  };
}

// 代理能力
interface Capability {
  name: string;                  // 能力名称
  description: string;           // 能力描述
  inputTypes: string[];          // 支持的输入类型
  outputTypes: string[];         // 支持的输出类型
  quality: 'basic' | 'standard' | 'premium'; // 质量等级
}

// 性能统计
interface AgentPerformance {
  totalRequests: number;         // 总请求数
  successRate: number;           // 成功率
  averageResponseTime: number;   // 平均响应时间(ms)
  qualityScore: number;          // 质量评分
  userSatisfaction: number;      // 用户满意度
  uptime: number;                // 运行时间百分比
}
```

### AITask AI任务模型
```typescript
interface AITask {
  id: string;                    // 任务唯一标识
  type: AITaskType;              // 任务类型
  status: TaskStatus;            // 任务状态
  
  // 输入数据
  input: TaskInput;              // 输入数据
  context: TaskContext;          // 任务上下文
  
  // 输出数据
  output?: TaskOutput;           // 输出结果
  intermediateResults?: any[];   // 中间结果
  
  // 代理信息
  assignedAgents: string[];      // 分配的代理ID
  currentAgent?: string;         // 当前执行代理
  
  // 执行信息
  priority: number;              // 优先级 (1-10)
  retryCount: number;            // 重试次数
  maxRetries: number;            // 最大重试次数
  
  // 时间信息
  createdAt: Date;               // 创建时间
  startedAt?: Date;              // 开始时间
  completedAt?: Date;            // 完成时间
  estimatedDuration?: number;    // 预估耗时(秒)
  
  // 用户信息
  userId: string;                // 用户ID
  sessionId?: string;            // 会话ID
  
  // 费用信息
  creditsRequired: number;       // 所需积分
  creditsConsumed: number;       // 已消耗积分
}

// 任务类型
enum AITaskType {
  PROMPT_OPTIMIZATION = 'prompt_optimization',
  STYLE_ANALYSIS = 'style_analysis',
  IMAGE_ENHANCEMENT = 'image_enhancement',
  CONTENT_MODERATION = 'content_moderation',
  QUALITY_ASSESSMENT = 'quality_assessment',
  TAG_GENERATION = 'tag_generation',
  PROMPT_TRANSLATION = 'prompt_translation',
  BATCH_PROCESSING = 'batch_processing'
}

// 任务状态
enum TaskStatus {
  PENDING = 'pending',           // 等待中
  QUEUED = 'queued',            // 已排队
  RUNNING = 'running',          // 执行中
  COMPLETED = 'completed',      // 已完成
  FAILED = 'failed',            // 失败
  CANCELLED = 'cancelled',      // 已取消
  TIMEOUT = 'timeout'           // 超时
}

// 任务输入
interface TaskInput {
  prompt?: string;               // 提示词
  image?: string;                // 图像URL或base64
  text?: string;                 // 文本内容
  parameters?: Record<string, any>; // 附加参数
  options?: TaskOptions;         // 任务选项
}

// 任务选项
interface TaskOptions {
  language?: string;             // 语言偏好
  style?: string;                // 风格偏好
  quality?: 'draft' | 'standard' | 'high'; // 质量等级
  enableCaching?: boolean;       // 启用缓存
  streaming?: boolean;           // 流式输出
}

// 任务输出
interface TaskOutput {
  result: any;                   // 主要结果
  confidence: number;            // 置信度
  metadata: {
    processingTime: number;      // 处理时间
    modelUsed: string;           // 使用的模型
    tokensUsed?: number;         // 使用的令牌数
    qualityMetrics?: Record<string, number>; // 质量指标
  };
  alternatives?: any[];          // 备选结果
}
```

## AI代理管理接口

### 获取可用代理列表
```http
GET /api/v1/ai-agents
Authorization: Bearer <access-token>
Query Parameters:
  - type: 代理类型过滤
  - accessLevel: 访问级别过滤
  - status: 状态过滤
  - capability: 能力过滤
```

**响应示例**:
```json
{
  "success": true,
  "data": [
    {
      "id": "agent_prompt_optimizer_v1",
      "name": "智能提示词优化器",
      "type": "prompt_optimizer",
      "description": "使用先进的NLP技术优化图像生成提示词，提高生成质量和准确性",
      "capabilities": [
        {
          "name": "prompt_enhancement",
          "description": "提示词增强和优化",
          "quality": "premium"
        },
        {
          "name": "keyword_extraction",
          "description": "关键词提取和分析",
          "quality": "standard"
        }
      ],
      "status": "active",
      "accessLevel": "public",
      "requiredCredits": 2,
      "performance": {
        "successRate": 0.96,
        "averageResponseTime": 1200,
        "qualityScore": 4.7,
        "userSatisfaction": 4.8
      }
    }
  ]
}
```

### 获取代理详情
```http
GET /api/v1/ai-agents/{agentId}
Authorization: Bearer <access-token>
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "id": "agent_prompt_optimizer_v1",
    "name": "智能提示词优化器",
    "type": "prompt_optimizer",
    "description": "使用GPT-4和专有算法优化图像生成提示词",
    "config": {
      "model": {
        "name": "gpt-4-turbo",
        "version": "1.0",
        "provider": "OpenAI"
      },
      "parameters": {
        "temperature": 0.7,
        "maxTokens": 2048,
        "topP": 0.9
      },
      "constraints": {
        "maxRequestsPerMinute": 60,
        "maxConcurrentRequests": 10,
        "timeoutSeconds": 30
      }
    },
    "capabilities": [
      {
        "name": "prompt_enhancement",
        "description": "将简单描述转换为详细的专业提示词",
        "inputTypes": ["text"],
        "outputTypes": ["text"],
        "quality": "premium"
      }
    ],
    "supportedModels": ["gpt-4-turbo", "gpt-3.5-turbo", "claude-3"],
    "performance": {
      "totalRequests": 45672,
      "successRate": 0.962,
      "averageResponseTime": 1156,
      "qualityScore": 4.73,
      "userSatisfaction": 4.81,
      "uptime": 0.998
    }
  }
}
```

## 任务管理接口

### 创建AI任务
```http
POST /api/v1/ai-agents/tasks
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "type": "prompt_optimization",
  "input": {
    "prompt": "一只可爱的小猫",
    "parameters": {
      "style": "realistic",
      "detail_level": "high"
    },
    "options": {
      "language": "zh-CN",
      "quality": "high"
    }
  },
  "context": {
    "userId": "user_123456",
    "templateId": "template_abc123",
    "generationId": "gen_def456"
  },
  "priority": 5
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "id": "task_xyz789",
    "type": "prompt_optimization",
    "status": "pending",
    "assignedAgents": ["agent_prompt_optimizer_v1"],
    "estimatedDuration": 15,
    "creditsRequired": 2,
    "createdAt": "2025-07-19T10:30:00Z",
    "queuePosition": 3
  }
}
```

### 获取任务状态
```http
GET /api/v1/ai-agents/tasks/{taskId}
Authorization: Bearer <access-token>
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "id": "task_xyz789",
    "type": "prompt_optimization",
    "status": "completed",
    "input": {
      "prompt": "一只可爱的小猫",
      "parameters": {
        "style": "realistic",
        "detail_level": "high"
      }
    },
    "output": {
      "result": {
        "optimizedPrompt": "A adorable fluffy kitten with soft fur, sitting gracefully with bright sparkling eyes, realistic photography style, high detail, professional lighting, 8K resolution, shallow depth of field",
        "improvements": [
          "添加了具体的外观描述",
          "指定了摄影风格和技术参数",
          "增强了视觉细节描述"
        ],
        "keywords": ["kitten", "fluffy", "realistic", "photography", "high detail"],
        "styleAnalysis": {
          "primaryStyle": "realistic photography",
          "confidence": 0.94
        }
      },
      "confidence": 0.94,
      "metadata": {
        "processingTime": 1340,
        "modelUsed": "gpt-4-turbo",
        "tokensUsed": 156,
        "qualityMetrics": {
          "clarity": 0.95,
          "specificity": 0.92,
          "creativity": 0.87
        }
      }
    },
    "assignedAgents": ["agent_prompt_optimizer_v1"],
    "creditsConsumed": 2,
    "createdAt": "2025-07-19T10:30:00Z",
    "startedAt": "2025-07-19T10:30:05Z",
    "completedAt": "2025-07-19T10:30:20Z"
  }
}
```

### 获取用户任务列表
```http
GET /api/v1/ai-agents/tasks
Authorization: Bearer <access-token>
Query Parameters:
  - status: 任务状态过滤
  - type: 任务类型过滤
  - page: 页码
  - limit: 每页数量
  - dateFrom: 开始日期
  - dateTo: 结束日期
```

### 取消任务
```http
DELETE /api/v1/ai-agents/tasks/{taskId}
Authorization: Bearer <access-token>
```

## 专业AI服务接口

### 提示词优化
```http
POST /api/v1/ai-agents/optimize-prompt
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "prompt": "美丽的风景",
  "targetStyle": "photorealistic",
  "language": "zh-CN",
  "options": {
    "enhanceDetails": true,
    "addTechnicalTerms": true,
    "optimizeForModel": "stable-diffusion"
  }
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "originalPrompt": "美丽的风景",
    "optimizedPrompt": "A breathtaking natural landscape with rolling hills covered in lush green vegetation, crystal clear lake reflecting the azure sky, majestic mountains in the background with snow-capped peaks, golden hour lighting, professional landscape photography, high resolution, ultra detailed, cinematic composition",
    "improvements": [
      "添加了具体的自然元素描述",
      "指定了光照条件和时间",
      "增加了摄影技术参数",
      "优化了英文表达"
    ],
    "analysis": {
      "originalLanguage": "zh-CN",
      "detailLevel": "basic",
      "styleClarity": "low",
      "technicalSpecificity": "none"
    },
    "optimizedAnalysis": {
      "detailLevel": "high",
      "styleClarity": "high",
      "technicalSpecificity": "professional",
      "estimatedQuality": 0.92
    },
    "processingTime": 1240,
    "creditsUsed": 2
  }
}
```

### 风格分析
```http
POST /api/v1/ai-agents/analyze-style
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "input": {
    "type": "image",
    "data": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ..."
  },
  "analysisDepth": "detailed"
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "styles": [
      {
        "name": "Impressionism",
        "confidence": 0.87,
        "characteristics": ["soft brushstrokes", "light emphasis", "outdoor scenes"]
      },
      {
        "name": "Post-Impressionism", 
        "confidence": 0.65,
        "characteristics": ["bold colors", "geometric forms"]
      }
    ],
    "dominantColors": [
      {"color": "#4A90E2", "percentage": 35},
      {"color": "#F5A623", "percentage": 28},
      {"color": "#7ED321", "percentage": 22}
    ],
    "composition": {
      "rule_of_thirds": 0.85,
      "symmetry": 0.23,
      "leading_lines": 0.67
    },
    "techniques": [
      {"name": "color_grading", "confidence": 0.91},
      {"name": "depth_of_field", "confidence": 0.78}
    ],
    "recommendations": [
      "增强色彩对比度",
      "调整构图平衡",
      "优化光影效果"
    ]
  }
}
```

### 图像质量评估
```http
POST /api/v1/ai-agents/assess-quality
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "image": "https://example.com/image.jpg",
  "criteria": ["technical_quality", "aesthetic_appeal", "prompt_adherence"],
  "referencePrompt": "A serene mountain landscape at sunset"
}
```

### 内容审核
```http
POST /api/v1/ai-agents/moderate-content
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "content": {
    "type": "text",
    "data": "用户输入的提示词内容"
  },
  "strictness": "medium",
  "categories": ["violence", "adult_content", "hate_speech", "copyright"]
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "approved": true,
    "overallScore": 0.95,
    "categoryScores": {
      "violence": 0.98,
      "adult_content": 0.96,
      "hate_speech": 0.99,
      "copyright": 0.92
    },
    "flags": [],
    "suggestions": [
      "内容健康，无需修改"
    ],
    "processingTime": 450
  }
}
```

### 自动标签生成
```http
POST /api/v1/ai-agents/generate-tags
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "input": {
    "prompt": "A cyberpunk city at night with neon lights",
    "image": "https://example.com/generated-image.jpg"
  },
  "tagTypes": ["style", "theme", "objects", "mood", "technical"],
  "maxTags": 20
}
```

## 批处理接口

### 创建批处理任务
```http
POST /api/v1/ai-agents/batch
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "tasks": [
    {
      "type": "prompt_optimization",
      "input": {"prompt": "beautiful landscape"}
    },
    {
      "type": "style_analysis", 
      "input": {"image": "https://example.com/image1.jpg"}
    }
  ],
  "priority": "normal",
  "notifyOnComplete": true
}
```

### 获取批处理状态
```http
GET /api/v1/ai-agents/batch/{batchId}
Authorization: Bearer <access-token>
```

## 实时WebSocket接口

### 连接WebSocket
```javascript
const ws = new WebSocket('ws://localhost:8092/ws?token=your-jwt-token');

// 订阅任务状态更新
ws.send(JSON.stringify({
  type: 'subscribe',
  channel: 'task_updates',
  taskId: 'task_xyz789'
}));

// 接收实时更新
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Task update:', data);
};
```

### 流式处理
```javascript
// 流式提示词优化
ws.send(JSON.stringify({
  type: 'stream_request',
  service: 'prompt_optimization',
  data: {
    prompt: "beautiful sunset",
    streaming: true
  }
}));

// 接收流式数据
ws.onmessage = (event) => {
  const chunk = JSON.parse(event.data);
  if (chunk.type === 'stream_chunk') {
    console.log('Partial result:', chunk.data);
  } else if (chunk.type === 'stream_complete') {
    console.log('Final result:', chunk.data);
  }
};
```

## 错误代码说明

| 错误代码 | HTTP状态 | 描述 | 解决方案 |
|----------|----------|------|----------|
| `AI_AGENT_NOT_FOUND` | 404 | AI代理不存在 | 检查代理ID |
| `AI_AGENT_UNAVAILABLE` | 503 | AI代理当前不可用 | 稍后重试或使用其他代理 |
| `AI_TASK_INVALID_INPUT` | 400 | 任务输入无效 | 检查输入格式和参数 |
| `AI_TASK_QUOTA_EXCEEDED` | 429 | 任务配额超限 | 等待配额重置或升级账户 |
| `AI_TASK_TIMEOUT` | 408 | 任务执行超时 | 重新提交任务或降低复杂度 |
| `AI_MODEL_ERROR` | 502 | AI模型错误 | 联系技术支持 |
| `INSUFFICIENT_CREDITS` | 402 | 积分不足 | 充值积分 |
| `RATE_LIMIT_EXCEEDED` | 429 | 请求频率超限 | 降低请求频率 |

## 性能和限制

### 速率限制
| 用户类型 | 每分钟请求数 | 并发任务数 | 每日任务数 |
|----------|--------------|------------|------------|
| 免费用户 | 10 | 2 | 100 |
| 普通用户 | 30 | 5 | 500 |
| 付费用户 | 100 | 15 | 2000 |
| 企业用户 | 500 | 50 | 无限制 |

### 性能指标
- **平均响应时间**: 1-3秒
- **服务可用性**: 99.9%
- **任务成功率**: 96%+
- **并发处理能力**: 1000+ 任务/分钟

## 示例代码

### JavaScript/TypeScript客户端
```typescript
import { AIAgentServiceAPI } from '@imagine-creator/api-sdk';

const aiAPI = new AIAgentServiceAPI({
  baseURL: 'https://api.imagecreator.com',
  apiKey: 'your-api-key'
});

// 优化提示词
const optimizedPrompt = await aiAPI.optimizePrompt({
  prompt: '美丽的海边日落',
  targetStyle: 'photorealistic',
  language: 'zh-CN'
});

// 创建AI任务
const task = await aiAPI.createTask({
  type: 'style_analysis',
  input: {
    image: 'https://example.com/image.jpg'
  }
});

// 监听任务完成
const result = await aiAPI.waitForTask(task.id);
console.log('Task completed:', result);

// 批量处理
const batchResult = await aiAPI.createBatch([
  { type: 'prompt_optimization', input: { prompt: 'landscape' } },
  { type: 'quality_assessment', input: { image: 'url1' } }
]);
```

### Python客户端
```python
from imagine_creator_sdk import AIAgentService

# 初始化客户端
ai_service = AIAgentService(
    base_url='https://api.imagecreator.com',
    api_key='your-api-key'
)

# 优化提示词
result = ai_service.optimize_prompt(
    prompt='beautiful mountain landscape',
    target_style='photorealistic',
    language='en'
)

print(f"Optimized prompt: {result['optimizedPrompt']}")

# 异步任务处理
task = ai_service.create_task(
    task_type='style_analysis',
    input_data={'image': 'https://example.com/image.jpg'}
)

# 等待任务完成
final_result = ai_service.wait_for_completion(task['id'])
```

## 相关文档

- [Generation Service API](./generation-service.md) - 图像生成服务接口
- [Template Service API](./template-service.md) - 模板管理接口
- [User Service API](./user-service.md) - 用户管理接口
- [AI模型集成指南](../technical/ai-models-integration.md)

---

**服务负责人**: AI技术团队  
**文档版本**: v1.0  
**最后更新**: 2025-07-19