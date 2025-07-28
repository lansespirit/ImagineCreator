# AI Agent Service API Reference

The AI Agent Service is the core AI orchestration service for ImagineCreator,
responsible for coordinating multiple AI agents for intelligent image
generation. The service integrates various AI models and provides advanced
features like intelligent prompt optimization, style transfer, and image
enhancement.

## Base Configuration

- **Port**: 8092
- **Base URL**: `https://api.imaginecreator.com/api/v1/ai-agents`
- **Protocol**: HTTPS with TLS 1.3
- **Authentication**: JWT Bearer tokens
- **WebSocket**: `wss://api.imaginecreator.com/ws`
- **Health Check**: `GET /health`
- **API Documentation**: `/api-docs`

## Quick Start

### Optimize a Prompt

```bash
curl -X POST https://api.imaginecreator.com/api/v1/ai-agents/optimize-prompt \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "beautiful landscape",
    "targetStyle": "photorealistic",
    "language": "en",
    "options": {
      "enhanceDetails": true,
      "addTechnicalTerms": true,
      "optimizeForModel": "stable-diffusion"
    }
  }'
```

### JavaScript SDK Example

```javascript
import { AIAgentServiceAPI } from '@imaginecreator/api-sdk';

const aiAPI = new AIAgentServiceAPI({
  baseURL: 'https://api.imaginecreator.com',
  apiKey: 'your-api-key',
});

// Optimize prompt
const result = await aiAPI.optimizePrompt({
  prompt: 'beautiful sunset by the ocean',
  targetStyle: 'photorealistic',
  language: 'en',
});

console.log('Optimized:', result.optimizedPrompt);

// Create AI task
const task = await aiAPI.createTask({
  type: 'style_analysis',
  input: {
    image: 'https://example.com/image.jpg',
  },
});

// Monitor task completion
const taskResult = await aiAPI.waitForTask(task.id);
console.log('Task completed:', taskResult);
```

## Core Data Models

### AIAgent Model

```typescript
interface AIAgent {
  id: string; // Unique agent identifier
  name: string; // Agent name
  type: AIAgentType; // Agent type
  description: string; // Agent description

  // Configuration
  config: AIAgentConfig; // Agent configuration
  capabilities: Capability[]; // List of capabilities
  supportedModels: string[]; // Supported AI models

  // Status
  status: 'active' | 'inactive' | 'maintenance';
  version: string; // Agent version
  lastUpdated: Date; // Last update time

  // Performance metrics
  performance: AgentPerformance; // Performance statistics

  // Access control
  accessLevel: 'public' | 'premium' | 'admin';
  requiredCredits: number; // Required credits
}

enum AIAgentType {
  PROMPT_OPTIMIZER = 'prompt_optimizer', // Prompt optimizer
  STYLE_ANALYZER = 'style_analyzer', // Style analyzer
  IMAGE_ENHANCER = 'image_enhancer', // Image enhancer
  CONTENT_MODERATOR = 'content_moderator', // Content moderator
  QUALITY_ASSESSOR = 'quality_assessor', // Quality assessor
  TAG_GENERATOR = 'tag_generator', // Tag generator
  PROMPT_TRANSLATOR = 'prompt_translator', // Prompt translator
}
```

### AITask Model

```typescript
interface AITask {
  id: string; // Unique task identifier
  type: AITaskType; // Task type
  status: TaskStatus; // Task status

  // Input data
  input: TaskInput; // Input data
  context: TaskContext; // Task context

  // Output data
  output?: TaskOutput; // Output results
  intermediateResults?: any[]; // Intermediate results

  // Agent information
  assignedAgents: string[]; // Assigned agent IDs
  currentAgent?: string; // Current executing agent

  // Execution information
  priority: number; // Priority (1-10)
  retryCount: number; // Retry count
  maxRetries: number; // Maximum retries

  // Timing information
  createdAt: Date; // Creation time
  startedAt?: Date; // Start time
  completedAt?: Date; // Completion time
  estimatedDuration?: number; // Estimated duration (seconds)

  // User information
  userId: string; // User ID
  sessionId?: string; // Session ID

  // Cost information
  creditsRequired: number; // Required credits
  creditsConsumed: number; // Consumed credits
}

enum TaskStatus {
  PENDING = 'pending', // Waiting
  QUEUED = 'queued', // Queued
  RUNNING = 'running', // Running
  COMPLETED = 'completed', // Completed
  FAILED = 'failed', // Failed
  CANCELLED = 'cancelled', // Cancelled
  TIMEOUT = 'timeout', // Timeout
}
```

## Agent Management

### List Available Agents

Get a list of all available AI agents with their capabilities and status.

```http
GET /api/v1/ai-agents
```

**Query Parameters:**

- `type` - Filter by agent type
- `accessLevel` - Filter by access level
- `status` - Filter by status
- `capability` - Filter by capability

**Response:**

```typescript
{
  success: boolean;
  data: Array<{
    id: string;
    name: string;
    type: string;
    description: string;
    capabilities: Array<{
      name: string;
      description: string;
      quality: 'basic' | 'standard' | 'premium';
    }>;
    status: 'active' | 'inactive' | 'maintenance';
    accessLevel: 'public' | 'premium' | 'admin';
    requiredCredits: number;
    performance: {
      successRate: number;
      averageResponseTime: number;
      qualityScore: number;
      userSatisfaction: number;
    };
  }>;
}
```

**Example Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "agent_prompt_optimizer_v1",
      "name": "Smart Prompt Optimizer",
      "type": "prompt_optimizer",
      "description": "Uses advanced NLP technology to optimize image generation prompts for better quality and accuracy",
      "capabilities": [
        {
          "name": "prompt_enhancement",
          "description": "Prompt enhancement and optimization",
          "quality": "premium"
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

### Get Agent Details

Get detailed information about a specific AI agent.

```http
GET /api/v1/ai-agents/{agentId}
```

**Response:**

```typescript
{
  success: boolean;
  data: {
    id: string;
    name: string;
    type: string;
    description: string;
    config: {
      model: {
        name: string;
        version: string;
        provider: string;
      };
      parameters: {
        temperature?: number;
        maxTokens?: number;
        topP?: number;
      };
      constraints: {
        maxRequestsPerMinute: number;
        maxConcurrentRequests: number;
        timeoutSeconds: number;
      };
    };
    capabilities: Capability[];
    supportedModels: string[];
    performance: {
      totalRequests: number;
      successRate: number;
      averageResponseTime: number;
      qualityScore: number;
      userSatisfaction: number;
      uptime: number;
    };
  };
}
```

## Task Management

### Create AI Task

Create a new AI task for processing.

```http
POST /api/v1/ai-agents/tasks
```

**Request Body:**

```typescript
{
  type: 'prompt_optimization' | 'style_analysis' | 'image_enhancement' | 'content_moderation' | 'quality_assessment' | 'tag_generation' | 'prompt_translation';
  input: {
    prompt?: string;               // Text prompt
    image?: string;                // Image URL or base64
    text?: string;                 // Text content
    parameters?: Record<string, any>; // Additional parameters
    options?: {
      language?: string;           // Language preference
      style?: string;              // Style preference
      quality?: 'draft' | 'standard' | 'high';
      enableCaching?: boolean;
      streaming?: boolean;
    };
  };
  context?: {
    userId?: string;
    templateId?: string;
    generationId?: string;
  };
  priority?: number;               // Priority 1-10
}
```

**Response:**

```typescript
{
  success: boolean;
  data: {
    id: string;
    type: string;
    status: 'pending' | 'queued' | 'running';
    assignedAgents: string[];
    estimatedDuration: number;     // Seconds
    creditsRequired: number;
    createdAt: string;
    queuePosition?: number;
  };
}
```

### Get Task Status

Get the current status and results of a task.

```http
GET /api/v1/ai-agents/tasks/{taskId}
```

**Response:**

```typescript
{
  success: boolean;
  data: {
    id: string;
    type: string;
    status: 'pending' | 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';
    input: TaskInput;
    output?: {
      result: any;                 // Main result
      confidence: number;          // Confidence score
      metadata: {
        processingTime: number;
        modelUsed: string;
        tokensUsed?: number;
        qualityMetrics?: Record<string, number>;
      };
      alternatives?: any[];        // Alternative results
    };
    assignedAgents: string[];
    creditsConsumed: number;
    createdAt: string;
    startedAt?: string;
    completedAt?: string;
  };
}
```

### List User Tasks

Get a list of tasks for the authenticated user.

```http
GET /api/v1/ai-agents/tasks
```

**Query Parameters:**

- `status` - Filter by task status
- `type` - Filter by task type
- `page` - Page number
- `limit` - Items per page
- `dateFrom` - Start date
- `dateTo` - End date

### Cancel Task

Cancel a pending or running task.

```http
DELETE /api/v1/ai-agents/tasks/{taskId}
```

## Specialized AI Services

### Prompt Optimization

Optimize text prompts for better image generation results.

```http
POST /api/v1/ai-agents/optimize-prompt
```

**Request Body:**

```typescript
{
  prompt: string;                  // Original prompt
  targetStyle?: string;            // Target style (e.g., "photorealistic", "artistic")
  language?: string;               // Language code (e.g., "en", "zh-CN")
  options?: {
    enhanceDetails?: boolean;      // Add more specific details
    addTechnicalTerms?: boolean;   // Include technical photography terms
    optimizeForModel?: string;     // Optimize for specific AI model
    maxLength?: number;            // Maximum prompt length
    preserveOriginal?: boolean;    // Preserve original meaning
  };
}
```

**Response:**

```typescript
{
  success: boolean;
  data: {
    originalPrompt: string;
    optimizedPrompt: string;
    improvements: string[];        // List of improvements made
    analysis: {
      originalLanguage: string;
      detailLevel: 'basic' | 'medium' | 'high';
      styleClarity: 'low' | 'medium' | 'high';
      technicalSpecificity: 'none' | 'basic' | 'professional';
    };
    optimizedAnalysis: {
      detailLevel: 'basic' | 'medium' | 'high';
      styleClarity: 'low' | 'medium' | 'high';
      technicalSpecificity: 'none' | 'basic' | 'professional';
      estimatedQuality: number;    // 0.0 to 1.0
    };
    processingTime: number;        // Milliseconds
    creditsUsed: number;
  };
}
```

### Style Analysis

Analyze the style and characteristics of images or prompts.

```http
POST /api/v1/ai-agents/analyze-style
```

**Request Body:**

```typescript
{
  input: {
    type: 'image' | 'prompt';
    data: string;                  // Image URL/base64 or text prompt
  };
  analysisDepth?: 'basic' | 'detailed' | 'comprehensive';
}
```

**Response:**

```typescript
{
  success: boolean;
  data: {
    styles: Array<{
      name: string;
      confidence: number;          // 0.0 to 1.0
      characteristics: string[];
    }>;
    dominantColors?: Array<{
      color: string;               // Hex color code
      percentage: number;
    }>;
    composition?: {
      rule_of_thirds: number;
      symmetry: number;
      leading_lines: number;
    };
    techniques?: Array<{
      name: string;
      confidence: number;
    }>;
    recommendations: string[];
  };
}
```

### Content Moderation

Check content for policy violations and safety concerns.

```http
POST /api/v1/ai-agents/moderate-content
```

**Request Body:**

```typescript
{
  content: {
    type: 'text' | 'image';
    data: string;                  // Content to moderate
  };
  strictness?: 'low' | 'medium' | 'high';
  categories?: string[];           // Categories to check
}
```

**Response:**

```typescript
{
  success: boolean;
  data: {
    approved: boolean;
    overallScore: number;          // 0.0 to 1.0 (higher = safer)
    categoryScores: {
      violence: number;
      adult_content: number;
      hate_speech: number;
      copyright: number;
    };
    flags: string[];               // Detected issues
    suggestions: string[];         // Improvement suggestions
    processingTime: number;
  };
}
```

### Quality Assessment

Assess the quality of generated images.

```http
POST /api/v1/ai-agents/assess-quality
```

**Request Body:**

```typescript
{
  image: string;                   // Image URL or base64
  criteria?: string[];             // Assessment criteria
  referencePrompt?: string;        // Original prompt for comparison
}
```

### Tag Generation

Generate relevant tags for images or prompts.

```http
POST /api/v1/ai-agents/generate-tags
```

**Request Body:**

```typescript
{
  input: {
    prompt?: string;
    image?: string;
  };
  tagTypes?: string[];             // Types of tags to generate
  maxTags?: number;                // Maximum number of tags
  language?: string;               // Tag language
}
```

## Batch Processing

### Create Batch Task

Process multiple AI tasks in a single batch.

```http
POST /api/v1/ai-agents/batch
```

**Request Body:**

```typescript
{
  tasks: Array<{
    type: string;
    input: any;
    options?: any;
  }>;
  priority?: 'low' | 'normal' | 'high';
  notifyOnComplete?: boolean;
  callbackUrl?: string;
}
```

**Response:**

```typescript
{
  success: boolean;
  data: {
    batchId: string;
    totalTasks: number;
    estimatedDuration: number; // Seconds
    estimatedCredits: number;
    createdAt: string;
    status: 'queued' | 'processing' | 'completed' | 'failed';
  }
}
```

### Get Batch Status

Check the status of a batch processing job.

```http
GET /api/v1/ai-agents/batch/{batchId}
```

**Response:**

```typescript
{
  success: boolean;
  data: {
    batchId: string;
    status: 'queued' | 'processing' | 'completed' | 'failed';
    progress: {
      total: number;
      completed: number;
      failed: number;
      percentage: number;
    };
    results?: Array<{
      taskId: string;
      status: string;
      result?: any;
      error?: string;
    }>;
    startedAt?: string;
    completedAt?: string;
  };
}
```

## WebSocket API

### Connection & Authentication

```javascript
const ws = new WebSocket(
  'wss://api.imaginecreator.com/ws?token=your-jwt-token'
);

// Subscribe to task updates
ws.send(
  JSON.stringify({
    type: 'subscribe',
    channel: 'task_updates',
    taskId: 'task_xyz789',
  })
);

// Receive real-time updates
ws.onmessage = event => {
  const data = JSON.parse(event.data);
  console.log('Task update:', data);
  // {
  //   type: 'task_update',
  //   taskId: 'task_xyz789',
  //   status: 'running',
  //   progress: 0.65,
  //   eta: '30s'
  // }
};
```

### Streaming Processing

For real-time results as they're processed:

```javascript
// Stream prompt optimization
ws.send(
  JSON.stringify({
    type: 'stream_request',
    service: 'prompt_optimization',
    data: {
      prompt: 'beautiful sunset',
      streaming: true,
    },
  })
);

// Receive streaming data
ws.onmessage = event => {
  const chunk = JSON.parse(event.data);
  if (chunk.type === 'stream_chunk') {
    console.log('Partial result:', chunk.data);
  } else if (chunk.type === 'stream_complete') {
    console.log('Final result:', chunk.data);
  }
};
```

## Error Handling

### Standard HTTP Status Codes

- `200 OK` - Request successful
- `201 Created` - Task created successfully
- `400 Bad Request` - Invalid input parameters
- `401 Unauthorized` - Authentication required
- `402 Payment Required` - Insufficient credits
- `403 Forbidden` - Access denied
- `404 Not Found` - Agent or task not found
- `408 Request Timeout` - Task execution timeout
- `429 Too Many Requests` - Rate limit exceeded
- `502 Bad Gateway` - AI model error
- `503 Service Unavailable` - Agent unavailable

### Error Response Format

```json
{
  "success": false,
  "error": {
    "code": "AI_TASK_TIMEOUT",
    "message": "Task execution timed out after 30 seconds",
    "details": {
      "taskId": "task_xyz789",
      "timeout": 30000,
      "suggestion": "Reduce task complexity or increase timeout"
    },
    "requestId": "req_1234567890_abc123",
    "timestamp": "2024-12-25T10:00:00Z"
  }
}
```

### Common Error Codes

| Code                     | Description                    | Solution                                |
| ------------------------ | ------------------------------ | --------------------------------------- |
| `AI_AGENT_NOT_FOUND`     | AI agent doesn't exist         | Check agent ID                          |
| `AI_AGENT_UNAVAILABLE`   | AI agent currently unavailable | Retry later or use different agent      |
| `AI_TASK_INVALID_INPUT`  | Invalid task input             | Check input format and parameters       |
| `AI_TASK_QUOTA_EXCEEDED` | Task quota exceeded            | Wait for quota reset or upgrade account |
| `AI_TASK_TIMEOUT`        | Task execution timeout         | Resubmit task or reduce complexity      |
| `AI_MODEL_ERROR`         | AI model error                 | Contact technical support               |
| `INSUFFICIENT_CREDITS`   | Insufficient credits           | Purchase more credits                   |
| `RATE_LIMIT_EXCEEDED`    | Request rate exceeded          | Reduce request frequency                |

## Rate Limits

### Rate Limits by User Tier

| User Type  | Requests/Minute | Concurrent Tasks | Daily Tasks |
| ---------- | --------------- | ---------------- | ----------- |
| Free       | 10              | 2                | 100         |
| Premium    | 100             | 15               | 2000        |
| Enterprise | 500             | 50               | Unlimited   |

### Rate Limit Headers

```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 87
X-RateLimit-Reset: 1640995200
X-RateLimit-Window: 60
```

## Performance & Metrics

### Service Performance

- **Average Response Time**: 1-3 seconds
- **Service Availability**: 99.9%
- **Task Success Rate**: 96%+
- **Concurrent Processing**: 1000+ tasks/minute

### Quality Metrics

- **Prompt Optimization**: 94% user satisfaction
- **Style Analysis**: 91% accuracy
- **Content Moderation**: 98% precision
- **Quality Assessment**: 89% correlation with human ratings

## SDKs & Libraries

### Official SDKs

- **JavaScript/TypeScript**: `@imaginecreator/ai-agents-sdk`
- **Python**: `imaginecreator-ai-agents`
- **PHP**: `imaginecreator/ai-agents-php`
- **Ruby**: `imaginecreator-ai-agents-ruby`

### Installation

```bash
# Node.js/TypeScript
npm install @imaginecreator/ai-agents-sdk

# Python
pip install imaginecreator-ai-agents

# PHP
composer require imaginecreator/ai-agents-php

# Ruby
gem install imaginecreator-ai-agents
```

### Python SDK Example

```python
from imaginecreator_ai import AIAgentService

# Initialize client
ai_service = AIAgentService(
    base_url='https://api.imaginecreator.com',
    api_key='your-api-key'
)

# Optimize prompt
result = ai_service.optimize_prompt(
    prompt='beautiful mountain landscape',
    target_style='photorealistic',
    language='en'
)

print(f"Optimized prompt: {result['optimizedPrompt']}")

# Create asynchronous task
task = ai_service.create_task(
    task_type='style_analysis',
    input_data={'image': 'https://example.com/image.jpg'}
)

# Wait for completion
final_result = ai_service.wait_for_completion(task['id'])
print(f"Style analysis: {final_result['output']['result']}")
```

## Integration Examples

### With Generation Service

```javascript
// Step 1: Optimize prompt
const optimized = await aiAPI.optimizePrompt({
  prompt: 'sunset landscape',
});

// Step 2: Generate image with optimized prompt
const generation = await generationAPI.createImage({
  prompt: optimized.optimizedPrompt,
  style: 'photorealistic',
  size: '1024x1024',
});

// Step 3: Assess quality
const quality = await aiAPI.assessQuality({
  image: generation.imageUrl,
  referencePrompt: optimized.optimizedPrompt,
});
```

### With Template Service

```javascript
// Analyze and tag template
const analysis = await aiAPI.analyzeStyle({
  input: {
    type: 'prompt',
    data: template.prompt,
  },
});

const tags = await aiAPI.generateTags({
  input: {
    prompt: template.prompt,
  },
  tagTypes: ['style', 'theme', 'objects'],
});

// Update template with analysis results
await templateAPI.updateTemplate(template.id, {
  styleAnalysis: analysis,
  generatedTags: tags.tags,
});
```

## Monitoring & Health

### Health Check

```http
GET /health
```

**Response:**

```json
{
  "status": "healthy",
  "version": "1.0.0",
  "uptime": 86400,
  "agents": {
    "active": 7,
    "total": 7,
    "load": 0.65
  },
  "performance": {
    "avgResponseTime": 1156,
    "successRate": 0.962,
    "queueSize": 23
  }
}
```

### Metrics Endpoint

```http
GET /metrics
```

Provides Prometheus-compatible metrics for monitoring and alerting.

## Support & Resources

- **API Documentation**: https://docs.imaginecreator.com/ai-agents
- **SDK Documentation**: https://docs.imaginecreator.com/sdks/ai-agents
- **Model Documentation**: https://docs.imaginecreator.com/models
- **Status Page**: https://status.imaginecreator.com
- **Support Portal**: https://support.imaginecreator.com
- **Community Forum**: https://community.imaginecreator.com/ai-agents

---

_The AI Agent Service provides intelligent AI orchestration with advanced prompt
optimization, style analysis, content moderation, and quality assessment
capabilities. Perfect for enhancing image generation workflows with AI-powered
insights and automation._
