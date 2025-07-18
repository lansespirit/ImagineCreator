# ImagineCreator System Design Document

## 1. Overview

### 1.1 Document Purpose
This document provides detailed descriptions of the ImagineCreator platform's system architecture design, technology selection, core module implementation, data flow design, deployment solutions, and other technical details to provide implementation guidance for the development team.

### 1.2 Design Principles
- **High Availability**: System availability reaches 99.9% or higher
- **Scalability**: Supports horizontal scaling to handle user growth
- **High Performance**: Image generation response time <30 seconds, API response time <200ms
- **Cost Optimization**: Intelligent scheduling and caching mechanisms to control API call costs
- **Security**: Data encryption, access control, content moderation
- **Maintainability**: Modular design, comprehensive monitoring and logging

### 1.3 System Boundaries
- Concurrent user support: 10,000+
- Daily image generation volume: 100,000+
- Storage capacity: PB level
- API QPS: 10,000+

## 2. System Architecture Design

### 2.1 Overall Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                          Client Layer                                │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐  │
│  │  Web App   │  │Mobile App  │  │ Desktop    │  │    API     │  │
│  │(Next.js 15)│  │(React      │  │ (Electron) │  │  Clients   │  │
│  │            │  │ Native)    │  │            │  │            │  │
│  └────────────┘  └────────────┘  └────────────┘  └────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                           ┌────────▼────────┐
                           │   CDN (Global)  │
                           │  (CloudFlare)   │
                           └────────┬────────┘
                                    │
┌─────────────────────────────────────────────────────────────────────┐
│                        Access Layer (Edge Layer)                     │
│  ┌────────────────┐  ┌─────────────────┐  ┌───────────────────┐   │
│  │  Load Balancer │  │   API Gateway   │  │   WAF/DDoS       │   │
│  │   (ALB/NLB)    │  │    (Kong)       │  │   Protection     │   │
│  └────────────────┘  └─────────────────┘  └───────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                                    │
┌─────────────────────────────────────────────────────────────────────┐
│                       Application Service Layer                      │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                      AI Agent Services                       │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │   │
│  │  │Reception │ │Template  │ │ Prompt   │ │Generation│      │   │
│  │  │ Service  │ │ Service  │ │ Service  │ │ Service  │      │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐                   │   │
│  │  │ Editing  │ │Workflow  │ │Analytics │                   │   │
│  │  │ Service  │ │ Engine   │ │ Service  │                   │   │
│  │  └──────────┘ └──────────┘ └──────────┘                   │   │
│  └─────────────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                     Core Services                            │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │   │
│  │  │   User   │ │ Template │ │  Image   │ │ Billing  │      │   │
│  │  │Management│ │Management│ │Processing│ │ Service  │      │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │   │
│  │  │  Auth    │ │  Queue   │ │Notification│ │  File   │      │   │
│  │  │ Service  │ │ Service  │ │  Service  │ │ Service │      │   │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                                    │
┌─────────────────────────────────────────────────────────────────────┐
│                    Infrastructure Layer                              │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                        Data Layer                            │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐                   │   │
│  │  │PostgreSQL│ │  Redis   │ │ MongoDB  │                   │   │
│  │  │+ pgvector│ │ Cluster  │ │ (Optional)│                   │   │
│  │  └──────────┘ └──────────┘ └──────────┘                   │   │
│  └─────────────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                    Message & Stream                          │   │
│  │  ┌──────────┐ ┌──────────┐                                │   │
│  │  │  Kafka   │ │WebSocket │                                │   │
│  │  │          │ │ Server   │                                │   │
│  │  └──────────┘ └──────────┘                                │   │
│  └─────────────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────────────┐   │
│  │                  Storage & Compute                           │   │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐                   │   │
│  │  │   VPS    │ │  Local   │ │S3 (Optional)│                   │   │
│  │  │  Server  │ │ Storage  │ │  Backup   │                   │   │
│  │  └──────────┘ └──────────┘ └──────────┘                   │   │
│  └─────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
                                    │
┌─────────────────────────────────────────────────────────────────────┐
│                   External Services Integration                       │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐  │
│  │ OpenAI   │ │Midjourney│ │ Stable   │ │  Flux    │ │Payment │  │
│  │   API    │ │   API    │ │Diffusion │ │ Kontext  │ │Gateway │  │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └────────┘  │
└─────────────────────────────────────────────────────────────────────┘
```

### 2.2 Architecture Decision Records (ADR)

#### ADR-001: Adopting Microservices Architecture
**Decision**: Adopting Docker-based microservices architecture
**Reasons**: 
- Independent development and deployment
- Technology stack flexibility
- Fault isolation
- Scale on demand

**Trade-offs**:
- Increased system complexity
- Need for service governance
- Distributed transaction challenges

#### ADR-002: Event-Driven Architecture
**Decision**: Adopting event-driven asynchronous processing pattern
**Reasons**:
- Decouple service dependencies
- Improve system responsiveness
- Support complex workflows
- Facilitate retry and error handling

#### ADR-003: CQRS Pattern
**Decision**: Read-write separation, query and command processing separately
**Reasons**:
- Optimize read-write performance
- Support different data models
- Facilitate caching optimization

## 3. 核心模块设计

### 3.1 AI Agent服务架构

```typescript
// Agent基础接口定义
interface IAgent {
  id: string;
  name: string;
  capabilities: string[];
  process(context: AgentContext): Promise<AgentResponse>;
  validate(input: any): ValidationResult;
}

// Agent上下文
interface AgentContext {
  userId: string;
  sessionId: string;
  conversationHistory: Message[];
  currentInput: any;
  metadata: Record<string, any>;
}

// Agent编排器
class AgentOrchestrator {
  private agents: Map<string, IAgent>;
  private eventBus: EventBus;
  
  async processRequest(request: UserRequest): Promise<OrchestratorResponse> {
    // 1. 意图识别
    const intent = await this.identifyIntent(request);
    
    // 2. Agent选择
    const selectedAgent = this.selectAgent(intent);
    
    // 3. 上下文准备
    const context = await this.prepareContext(request);
    
    // 4. Agent执行
    const result = await selectedAgent.process(context);
    
    // 5. 结果处理和事件发布
    await this.handleResult(result);
    
    return this.formatResponse(result);
  }
}
```

### 3.2 Reception Agent详细设计

```typescript
class ReceptionAgent implements IAgent {
  private nlpService: NLPService;
  private userProfileService: UserProfileService;
  private templateMatcher: TemplateMatcher;
  
  async process(context: AgentContext): Promise<AgentResponse> {
    // 1. 理解用户输入
    const understanding = await this.nlpService.analyze({
      text: context.currentInput.text,
      history: context.conversationHistory,
      language: context.metadata.language || 'zh-CN'
    });
    
    // 2. 提取关键信息
    const requirements = this.extractRequirements(understanding);
    
    // 3. 构建用户画像
    const userProfile = await this.userProfileService.getOrCreate(
      context.userId
    );
    
    // 4. 初步匹配推荐
    const recommendations = await this.templateMatcher.match({
      requirements,
      userProfile,
      limit: 5
    });
    
    // 5. 生成响应
    return {
      type: 'recommendations',
      data: {
        templates: recommendations,
        clarificationNeeded: understanding.ambiguities,
        nextSteps: this.determineNextSteps(understanding)
      },
      metadata: {
        confidence: understanding.confidence,
        processingTime: Date.now() - context.startTime
      }
    };
  }
  
  private extractRequirements(understanding: NLPResult): Requirements {
    return {
      subject: understanding.entities.subject,
      style: understanding.entities.style,
      mood: understanding.sentiment,
      colors: understanding.entities.colors,
      composition: understanding.entities.composition,
      purpose: understanding.intent.purpose
    };
  }
}
```

### 3.3 图像生成服务设计

```typescript
class ImageGenerationService {
  private modelRegistry: ModelRegistry;
  private queueService: QueueService;
  private costCalculator: CostCalculator;
  
  async generateImage(request: GenerationRequest): Promise<GenerationJob> {
    // 1. 选择最优模型
    const model = await this.selectOptimalModel(request);
    
    // 2. 成本预估
    const estimatedCost = await this.costCalculator.estimate(
      model,
      request.parameters
    );
    
    // 3. 配额检查
    await this.checkUserQuota(request.userId, estimatedCost);
    
    // 4. 创建任务
    const job = await this.createJob({
      ...request,
      model,
      estimatedCost,
      priority: this.calculatePriority(request)
    });
    
    // 5. 加入队列
    await this.queueService.enqueue({
      queue: `generation.${model.provider}`,
      job,
      priority: job.priority
    });
    
    return job;
  }
  
  private async selectOptimalModel(request: GenerationRequest): Promise<Model> {
    const candidates = await this.modelRegistry.getCompatibleModels(
      request.requirements
    );
    
    // 评分因素：质量、速度、成本、可用性
    return this.rankModels(candidates, request.preferences)[0];
  }
}
```

### 3.4 工作流引擎设计

```yaml
# 工作流定义示例
name: "image_creation_workflow"
version: "1.0"
steps:
  - id: "reception"
    type: "agent"
    agent: "reception"
    inputs:
      userInput: "${trigger.input}"
    outputs:
      requirements: "${result.requirements}"
      
  - id: "template_search"
    type: "agent"
    agent: "template"
    inputs:
      requirements: "${reception.outputs.requirements}"
    outputs:
      templates: "${result.templates}"
      
  - id: "user_selection"
    type: "user_interaction"
    timeout: 300
    inputs:
      options: "${template_search.outputs.templates}"
      
  - id: "generation"
    type: "parallel"
    foreach: "${user_selection.selected}"
    steps:
      - id: "generate_image"
        type: "service"
        service: "image_generation"
        inputs:
          template: "${item}"
          
  - id: "quality_check"
    type: "service"
    service: "quality_assurance"
    inputs:
      images: "${generation.outputs}"
      
  - id: "delivery"
    type: "service"
    service: "delivery"
    condition: "${quality_check.passed}"
    inputs:
      images: "${quality_check.approved}"
```

## 4. 数据模型设计

### 4.1 核心数据模型

```sql
-- 用户表
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE,
    avatar_url TEXT,
    subscription_tier VARCHAR(50) DEFAULT 'free',
    credits INTEGER DEFAULT 0,
    total_generated INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB DEFAULT '{}'
);

-- 会话表
CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    started_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMPTZ,
    agent_interactions JSONB DEFAULT '[]',
    total_messages INTEGER DEFAULT 0,
    satisfaction_score DECIMAL(3,2),
    metadata JSONB DEFAULT '{}'
);

-- 提示词模板表
CREATE TABLE prompt_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category_id UUID REFERENCES categories(id),
    prompt_text TEXT NOT NULL,
    parameters JSONB DEFAULT '{}',
    tags TEXT[] DEFAULT '{}',
    model_compatibility TEXT[] DEFAULT '{}',
    usage_count INTEGER DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 0,
    price DECIMAL(10,2) DEFAULT 0,
    creator_id UUID REFERENCES users(id),
    is_public BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB DEFAULT '{}',
    
    -- 索引
    INDEX idx_category (category_id),
    INDEX idx_tags USING GIN (tags),
    INDEX idx_rating (rating DESC),
    INDEX idx_usage (usage_count DESC)
);

-- 生成任务表
CREATE TABLE generation_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    session_id UUID REFERENCES sessions(id),
    template_id UUID REFERENCES prompt_templates(id),
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    model VARCHAR(100) NOT NULL,
    prompt TEXT NOT NULL,
    parameters JSONB DEFAULT '{}',
    estimated_cost DECIMAL(10,4),
    actual_cost DECIMAL(10,4),
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    error_message TEXT,
    retry_count INTEGER DEFAULT 0,
    priority INTEGER DEFAULT 5,
    metadata JSONB DEFAULT '{}',
    
    -- 索引
    INDEX idx_user_status (user_id, status),
    INDEX idx_status_priority (status, priority DESC),
    INDEX idx_created_at (created_at DESC)
);

-- 生成的图像表
CREATE TABLE generated_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID REFERENCES generation_tasks(id),
    url TEXT NOT NULL,
    thumbnail_url TEXT,
    cdn_url TEXT,
    width INTEGER,
    height INTEGER,
    file_size INTEGER,
    format VARCHAR(20),
    nsfw_score DECIMAL(3,2),
    quality_score DECIMAL(3,2),
    hash VARCHAR(64),
    version INTEGER DEFAULT 1,
    parent_id UUID REFERENCES generated_images(id),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMPTZ,
    metadata JSONB DEFAULT '{}',
    
    -- 索引
    INDEX idx_task (task_id),
    INDEX idx_hash (hash),
    INDEX idx_expires (expires_at)
);

-- 向量存储（使用pgvector）
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE prompt_embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID REFERENCES prompt_templates(id),
    embedding vector(1536), -- OpenAI embedding dimension
    model VARCHAR(50) DEFAULT 'text-embedding-ada-002',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    
    -- 索引
    INDEX idx_template (template_id)
);

-- 创建向量索引（pgvector）
CREATE INDEX prompt_embeddings_idx ON prompt_embeddings 
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);
```

### 4.2 缓存策略

```typescript
class CacheStrategy {
  private redis: Redis;
  private cacheConfig = {
    // 模板缓存
    templates: {
      ttl: 3600, // 1小时
      prefix: 'tpl:',
      invalidateOn: ['update', 'delete']
    },
    
    // 用户会话缓存
    sessions: {
      ttl: 1800, // 30分钟
      prefix: 'sess:',
      maxSize: 1000 // 最大缓存条目
    },
    
    // 生成结果缓存
    generations: {
      ttl: 86400, // 24小时
      prefix: 'gen:',
      keyStrategy: (params) => {
        // 基于prompt的哈希值生成缓存键
        return crypto.createHash('sha256')
          .update(JSON.stringify(params))
          .digest('hex');
      }
    },
    
    // API响应缓存
    apiResponses: {
      ttl: 300, // 5分钟
      prefix: 'api:',
      varyBy: ['userId', 'endpoint', 'params']
    }
  };
  
  async get<T>(key: string, loader: () => Promise<T>): Promise<T> {
    const cached = await this.redis.get(key);
    if (cached) {
      return JSON.parse(cached);
    }
    
    const value = await loader();
    await this.set(key, value);
    return value;
  }
  
  async invalidate(pattern: string): Promise<void> {
    const keys = await this.redis.keys(pattern);
    if (keys.length > 0) {
      await this.redis.del(...keys);
    }
  }
}
```

## 5. API设计

### 5.1 RESTful API设计

```yaml
openapi: 3.0.0
info:
  title: ImagineCreator API
  version: 1.0.0
  
paths:
  /api/v1/chat:
    post:
      summary: 发送消息给AI Agent
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                message:
                  type: string
                sessionId:
                  type: string
                attachments:
                  type: array
                  items:
                    type: object
      responses:
        200:
          description: Agent响应
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/AgentResponse'
                
  /api/v1/templates:
    get:
      summary: 搜索提示词模板
      parameters:
        - name: q
          in: query
          schema:
            type: string
        - name: category
          in: query
          schema:
            type: string
        - name: tags
          in: query
          schema:
            type: array
            items:
              type: string
        - name: sort
          in: query
          schema:
            type: string
            enum: [popularity, rating, newest]
        - name: page
          in: query
          schema:
            type: integer
        - name: limit
          in: query
          schema:
            type: integer
      responses:
        200:
          description: 模板列表
          
  /api/v1/generate:
    post:
      summary: 生成图像
      requestBody:
        content:
          application/json:
            schema:
              type: object
              properties:
                templateId:
                  type: string
                customPrompt:
                  type: string
                parameters:
                  type: object
                model:
                  type: string
                priority:
                  type: string
                  enum: [low, normal, high]
      responses:
        202:
          description: 任务已接受
          content:
            application/json:
              schema:
                type: object
                properties:
                  taskId:
                    type: string
                  estimatedTime:
                    type: integer
                  websocketUrl:
                    type: string
```

### 5.2 WebSocket实时通信

```typescript
// WebSocket消息类型定义
enum WSMessageType {
  // 客户端 -> 服务端
  CHAT_MESSAGE = 'chat.message',
  TEMPLATE_SELECT = 'template.select',
  GENERATION_START = 'generation.start',
  GENERATION_CANCEL = 'generation.cancel',
  
  // 服务端 -> 客户端
  AGENT_RESPONSE = 'agent.response',
  GENERATION_PROGRESS = 'generation.progress',
  GENERATION_COMPLETE = 'generation.complete',
  ERROR = 'error'
}

// WebSocket处理器
class WebSocketHandler {
  private connections: Map<string, WebSocket> = new Map();
  
  handleConnection(ws: WebSocket, userId: string) {
    const connectionId = generateId();
    this.connections.set(connectionId, ws);
    
    ws.on('message', async (data) => {
      const message = JSON.parse(data.toString());
      await this.handleMessage(connectionId, userId, message);
    });
    
    ws.on('close', () => {
      this.connections.delete(connectionId);
    });
  }
  
  async handleMessage(
    connectionId: string,
    userId: string,
    message: WSMessage
  ) {
    switch (message.type) {
      case WSMessageType.CHAT_MESSAGE:
        await this.handleChatMessage(userId, message.payload);
        break;
        
      case WSMessageType.GENERATION_START:
        await this.handleGenerationStart(userId, message.payload);
        break;
        
      // ... 其他消息类型处理
    }
  }
  
  broadcast(userId: string, message: any) {
    const userConnections = this.getUserConnections(userId);
    userConnections.forEach(ws => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(message));
      }
    });
  }
}
```

### 5.3 GraphQL API设计

```graphql
type Query {
  # 用户相关
  me: User
  userProfile(id: ID!): UserProfile
  
  # 模板相关
  templates(
    filter: TemplateFilter
    sort: TemplateSort
    pagination: PaginationInput
  ): TemplateConnection!
  
  template(id: ID!): Template
  
  # 任务相关
  myTasks(
    status: TaskStatus
    pagination: PaginationInput
  ): TaskConnection!
  
  task(id: ID!): Task
  
  # 搜索
  searchTemplates(
    query: String!
    options: SearchOptions
  ): SearchResult!
}

type Mutation {
  # 用户操作
  updateProfile(input: UpdateProfileInput!): User!
  
  # 聊天操作
  sendMessage(
    sessionId: ID!
    message: String!
    attachments: [AttachmentInput!]
  ): AgentResponse!
  
  # 生成操作
  generateImage(input: GenerateImageInput!): Task!
  cancelTask(taskId: ID!): Task!
  
  # 编辑操作
  editImage(input: EditImageInput!): Task!
}

type Subscription {
  # 任务状态更新
  taskUpdates(taskId: ID!): TaskUpdate!
  
  # 聊天消息流
  agentMessages(sessionId: ID!): AgentMessage!
  
  # 生成进度
  generationProgress(taskId: ID!): GenerationProgress!
}

# 数据类型定义
type User {
  id: ID!
  email: String!
  username: String
  subscription: Subscription!
  credits: Int!
  profile: UserProfile!
  tasks(pagination: PaginationInput): TaskConnection!
}

type Template {
  id: ID!
  title: String!
  description: String
  category: Category!
  tags: [String!]!
  promptText: String!
  previewImages: [Image!]!
  rating: Float!
  usageCount: Int!
  price: Float!
  creator: User!
  parameters: JSON
}

type Task {
  id: ID!
  status: TaskStatus!
  template: Template
  customPrompt: String
  model: String!
  progress: Float
  result: GenerationResult
  error: Error
  createdAt: DateTime!
  completedAt: DateTime
}
```

## 6. 安全设计

### 6.1 认证与授权

```typescript
// JWT认证中间件
class AuthMiddleware {
  private jwtSecret: string;
  private refreshTokenStore: ITokenStore;
  
  async authenticate(req: Request): Promise<AuthContext> {
    const token = this.extractToken(req);
    if (!token) {
      throw new UnauthorizedException('Token missing');
    }
    
    try {
      const payload = jwt.verify(token, this.jwtSecret) as JWTPayload;
      
      // 检查token是否被撤销
      if (await this.isTokenRevoked(payload.jti)) {
        throw new UnauthorizedException('Token revoked');
      }
      
      // 加载用户权限
      const permissions = await this.loadPermissions(payload.userId);
      
      return {
        userId: payload.userId,
        sessionId: payload.sessionId,
        permissions,
        tokenExpiry: payload.exp
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
  
  // 基于角色的访问控制(RBAC)
  async authorize(
    context: AuthContext,
    resource: string,
    action: string
  ): Promise<boolean> {
    const permission = `${resource}:${action}`;
    return context.permissions.includes(permission);
  }
}

// API密钥管理
class APIKeyManager {
  async validateAPIKey(key: string): Promise<APIKeyInfo> {
    const hashedKey = this.hashKey(key);
    const keyInfo = await this.store.get(hashedKey);
    
    if (!keyInfo || keyInfo.status !== 'active') {
      throw new UnauthorizedException('Invalid API key');
    }
    
    // 检查配额
    if (keyInfo.quotaUsed >= keyInfo.quotaLimit) {
      throw new QuotaExceededException('API quota exceeded');
    }
    
    // 更新使用统计
    await this.updateUsage(hashedKey);
    
    return keyInfo;
  }
  
  private hashKey(key: string): string {
    return crypto.createHash('sha256').update(key).digest('hex');
  }
}
```

### 6.2 数据安全

```typescript
// 加密服务
class EncryptionService {
  private algorithm = 'aes-256-gcm';
  private key: Buffer;
  
  // 字段级加密
  encryptField(data: string): EncryptedData {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);
    
    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag();
    
    return {
      encrypted,
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex')
    };
  }
  
  // 文件加密
  async encryptFile(
    inputPath: string,
    outputPath: string
  ): Promise<FileEncryptionResult> {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);
    
    const input = fs.createReadStream(inputPath);
    const output = fs.createWriteStream(outputPath);
    
    return new Promise((resolve, reject) => {
      input
        .pipe(cipher)
        .pipe(output)
        .on('finish', () => {
          resolve({
            iv: iv.toString('hex'),
            authTag: cipher.getAuthTag().toString('hex'),
            size: output.bytesWritten
          });
        })
        .on('error', reject);
    });
  }
}

// 数据脱敏
class DataMasking {
  maskEmail(email: string): string {
    const [local, domain] = email.split('@');
    const maskedLocal = local.substring(0, 2) + '***';
    return `${maskedLocal}@${domain}`;
  }
  
  maskCreditCard(number: string): string {
    return '**** **** **** ' + number.slice(-4);
  }
  
  maskSensitiveData(data: any, rules: MaskingRule[]): any {
    const masked = { ...data };
    
    rules.forEach(rule => {
      if (masked[rule.field]) {
        masked[rule.field] = this.applyMask(
          masked[rule.field],
          rule.type
        );
      }
    });
    
    return masked;
  }
}
```

### 6.3 内容安全

```typescript
// 内容审核服务
class ContentModerationService {
  private nsfwDetector: NSFWDetector;
  private textModerator: TextModerator;
  
  async moderateImage(imageUrl: string): Promise<ModerationResult> {
    // NSFW检测
    const nsfwScore = await this.nsfwDetector.analyze(imageUrl);
    
    // 暴力内容检测
    const violenceScore = await this.detectViolence(imageUrl);
    
    // 版权检测
    const copyrightCheck = await this.checkCopyright(imageUrl);
    
    return {
      safe: nsfwScore < 0.7 && violenceScore < 0.5,
      scores: {
        nsfw: nsfwScore,
        violence: violenceScore
      },
      copyright: copyrightCheck,
      action: this.determineAction(nsfwScore, violenceScore)
    };
  }
  
  async moderateText(text: string): Promise<TextModerationResult> {
    const results = await Promise.all([
      this.textModerator.checkProfanity(text),
      this.textModerator.checkHateSpeech(text),
      this.textModerator.checkSpam(text),
      this.checkSensitiveInfo(text)
    ]);
    
    return {
      safe: results.every(r => r.safe),
      issues: results.filter(r => !r.safe).map(r => r.issue),
      sanitized: this.sanitizeText(text, results)
    };
  }
  
  private async checkSensitiveInfo(text: string): Promise<any> {
    // 检测个人信息、信用卡号等
    const patterns = {
      email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
      phone: /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/g,
      ssn: /\b\d{3}-\d{2}-\d{4}\b/g,
      creditCard: /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g
    };
    
    const found = [];
    for (const [type, pattern] of Object.entries(patterns)) {
      if (pattern.test(text)) {
        found.push(type);
      }
    }
    
    return {
      safe: found.length === 0,
      issue: found.length > 0 ? `Contains: ${found.join(', ')}` : null
    };
  }
}
```

## 7. 性能优化

### 7.1 并发控制

```typescript
// 限流器
class RateLimiter {
  private limits = {
    global: { window: 60, max: 1000 }, // 每分钟1000请求
    perUser: { window: 60, max: 100 }, // 每用户每分钟100请求
    perIP: { window: 60, max: 200 }, // 每IP每分钟200请求
    generation: { window: 3600, max: 50 } // 每小时50次生成
  };
  
  async checkLimit(
    identifier: string,
    type: keyof typeof this.limits
  ): Promise<RateLimitResult> {
    const key = `ratelimit:${type}:${identifier}`;
    const limit = this.limits[type];
    
    const current = await this.redis.incr(key);
    
    if (current === 1) {
      await this.redis.expire(key, limit.window);
    }
    
    const ttl = await this.redis.ttl(key);
    
    return {
      allowed: current <= limit.max,
      remaining: Math.max(0, limit.max - current),
      reset: Date.now() + (ttl * 1000)
    };
  }
}

// 连接池管理
class ConnectionPoolManager {
  private pools: Map<string, Pool> = new Map();
  
  createPool(name: string, config: PoolConfig): Pool {
    const pool = new Pool({
      min: config.min || 2,
      max: config.max || 10,
      idleTimeoutMillis: config.idleTimeout || 30000,
      connectionTimeoutMillis: config.connectionTimeout || 5000,
      
      create: async () => {
        const connection = await this.createConnection(config);
        return connection;
      },
      
      destroy: async (connection) => {
        await connection.close();
      },
      
      validate: async (connection) => {
        return connection.isHealthy();
      }
    });
    
    this.pools.set(name, pool);
    return pool;
  }
  
  async getConnection(poolName: string): Promise<Connection> {
    const pool = this.pools.get(poolName);
    if (!pool) {
      throw new Error(`Pool ${poolName} not found`);
    }
    
    return pool.acquire();
  }
}
```

### 7.2 查询优化

```typescript
// 查询优化器
class QueryOptimizer {
  // 批量查询
  async batchQuery<T>(
    ids: string[],
    loader: (ids: string[]) => Promise<Map<string, T>>
  ): Promise<T[]> {
    const chunks = this.chunk(ids, 100); // 每批100个
    const results = new Map<string, T>();
    
    await Promise.all(
      chunks.map(async chunk => {
        const batchResult = await loader(chunk);
        batchResult.forEach((value, key) => {
          results.set(key, value);
        });
      })
    );
    
    return ids.map(id => results.get(id));
  }
  
  // 预加载
  async preload<T>(
    query: Query,
    relations: string[]
  ): Promise<T[]> {
    const results = await this.executeQuery(query);
    
    // 并行加载所有关联数据
    await Promise.all(
      relations.map(relation => 
        this.loadRelation(results, relation)
      )
    );
    
    return results;
  }
  
  // 查询缓存
  async cachedQuery<T>(
    key: string,
    query: () => Promise<T>,
    ttl: number = 300
  ): Promise<T> {
    const cached = await this.cache.get(key);
    if (cached) {
      return cached;
    }
    
    const result = await query();
    await this.cache.set(key, result, ttl);
    
    return result;
  }
}

// 数据库索引优化建议
class IndexAdvisor {
  async analyzeSlowQueries(): Promise<IndexSuggestion[]> {
    const slowQueries = await this.getSlowQueries();
    const suggestions: IndexSuggestion[] = [];
    
    for (const query of slowQueries) {
      const explain = await this.explainQuery(query);
      
      if (explain.scanType === 'FULL_SCAN') {
        suggestions.push({
          table: query.table,
          columns: this.extractWhereColumns(query),
          type: 'btree',
          reason: 'Full table scan detected'
        });
      }
    }
    
    return suggestions;
  }
}
```

### 7.3 图像处理优化

```typescript
// 图像处理管道
class ImageProcessingPipeline {
  private sharp = require('sharp');
  
  async processImage(
    input: Buffer,
    operations: ImageOperation[]
  ): Promise<ProcessedImage> {
    let pipeline = this.sharp(input);
    
    for (const op of operations) {
      switch (op.type) {
        case 'resize':
          pipeline = pipeline.resize(op.width, op.height, {
            fit: op.fit || 'cover',
            withoutEnlargement: true
          });
          break;
          
        case 'format':
          pipeline = pipeline.toFormat(op.format, {
            quality: op.quality || 85,
            progressive: true
          });
          break;
          
        case 'optimize':
          pipeline = this.optimizeForWeb(pipeline);
          break;
      }
    }
    
    const output = await pipeline.toBuffer();
    
    return {
      data: output,
      metadata: await this.sharp(output).metadata()
    };
  }
  
  private optimizeForWeb(pipeline: any): any {
    return pipeline
      .jpeg({ quality: 85, progressive: true })
      .png({ compressionLevel: 9 })
      .webp({ quality: 85 });
  }
  
  // 生成响应式图片集
  async generateResponsiveImages(
    input: Buffer,
    sizes: number[]
  ): Promise<ResponsiveImageSet> {
    const tasks = sizes.map(size => ({
      size,
      task: this.processImage(input, [
        { type: 'resize', width: size },
        { type: 'optimize' }
      ])
    }));
    
    const results = await Promise.all(
      tasks.map(t => t.task)
    );
    
    return {
      srcset: tasks.map((t, i) => ({
        width: t.size,
        url: `image-${t.size}w.jpg`,
        data: results[i].data
      }))
    };
  }
}
```

## 8. 监控和可观测性

### 8.1 指标收集

```typescript
// 指标收集器
class MetricsCollector {
  private prometheus = new PrometheusClient();
  
  // 定义指标
  private metrics = {
    httpRequestDuration: new this.prometheus.Histogram({
      name: 'http_request_duration_seconds',
      help: 'Duration of HTTP requests in seconds',
      labelNames: ['method', 'route', 'status'],
      buckets: [0.1, 0.5, 1, 2, 5]
    }),
    
    activeUsers: new this.prometheus.Gauge({
      name: 'active_users_total',
      help: 'Number of active users'
    }),
    
    generationQueue: new this.prometheus.Gauge({
      name: 'generation_queue_size',
      help: 'Number of tasks in generation queue',
      labelNames: ['model', 'priority']
    }),
    
    apiCalls: new this.prometheus.Counter({
      name: 'external_api_calls_total',
      help: 'Total number of external API calls',
      labelNames: ['provider', 'endpoint', 'status']
    }),
    
    revenue: new this.prometheus.Counter({
      name: 'revenue_total',
      help: 'Total revenue in cents',
      labelNames: ['type', 'tier']
    })
  };
  
  // 业务指标
  trackGeneration(model: string, duration: number, success: boolean) {
    this.metrics.generationDuration.observe(
      { model, success: success.toString() },
      duration
    );
    
    if (success) {
      this.metrics.generationSuccess.inc({ model });
    } else {
      this.metrics.generationFailure.inc({ model });
    }
  }
}

// 自定义指标
class BusinessMetrics {
  async collectMetrics(): Promise<void> {
    // 用户活跃度
    const dau = await this.getUserMetric('daily_active_users');
    const wau = await this.getUserMetric('weekly_active_users');
    const mau = await this.getUserMetric('monthly_active_users');
    
    // 转化率
    const conversionRate = await this.calculateConversionRate();
    
    // 平均生成时间
    const avgGenerationTime = await this.getAverageGenerationTime();
    
    // 发送到监控系统
    await this.sendMetrics({
      dau,
      wau,
      mau,
      conversionRate,
      avgGenerationTime
    });
  }
}
```

### 8.2 日志系统

```typescript
// 结构化日志
class StructuredLogger {
  private winston = require('winston');
  private logger: Logger;
  
  constructor() {
    this.logger = this.winston.createLogger({
      format: this.winston.format.combine(
        this.winston.format.timestamp(),
        this.winston.format.errors({ stack: true }),
        this.winston.format.json()
      ),
      transports: [
        // 控制台输出
        new this.winston.transports.Console({
          format: this.winston.format.simple()
        }),
        
        // 文件输出
        new this.winston.transports.File({
          filename: 'app.log',
          maxsize: 10485760, // 10MB
          maxFiles: 5
        }),
        
        // ElasticSearch
        new ElasticsearchTransport({
          level: 'info',
          clientOpts: { node: process.env.ELASTICSEARCH_URL },
          index: 'app-logs'
        })
      ]
    });
  }
  
  // 请求日志
  logRequest(req: Request, res: Response, duration: number) {
    this.logger.info('HTTP Request', {
      type: 'http_request',
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration,
      userId: req.user?.id,
      ip: req.ip,
      userAgent: req.headers['user-agent'],
      requestId: req.id
    });
  }
  
  // 错误日志
  logError(error: Error, context?: any) {
    this.logger.error('Application Error', {
      type: 'error',
      error: {
        message: error.message,
        stack: error.stack,
        name: error.name
      },
      context,
      timestamp: new Date().toISOString()
    });
  }
  
  // 审计日志
  logAudit(action: string, userId: string, details: any) {
    this.logger.info('Audit Log', {
      type: 'audit',
      action,
      userId,
      details,
      timestamp: new Date().toISOString()
    });
  }
}
```

### 8.3 追踪系统

```typescript
// 分布式追踪
class TracingService {
  private tracer: Tracer;
  
  constructor() {
    this.tracer = new Tracer({
      serviceName: 'imagine-creator',
      sampler: {
        type: 'probabilistic',
        param: 0.1 // 采样10%的请求
      },
      reporter: {
        logSpans: true,
        agentHost: process.env.JAEGER_AGENT_HOST
      }
    });
  }
  
  // 创建追踪中间件
  createMiddleware() {
    return (req: Request, res: Response, next: NextFunction) => {
      const span = this.tracer.startSpan('http_request');
      
      span.setTag('http.method', req.method);
      span.setTag('http.url', req.url);
      span.setTag('user.id', req.user?.id);
      
      req.span = span;
      
      res.on('finish', () => {
        span.setTag('http.status_code', res.statusCode);
        span.finish();
      });
      
      next();
    };
  }
  
  // 追踪异步操作
  async traceAsync<T>(
    operationName: string,
    fn: (span: Span) => Promise<T>
  ): Promise<T> {
    const span = this.tracer.startSpan(operationName);
    
    try {
      const result = await fn(span);
      span.setTag('result', 'success');
      return result;
    } catch (error) {
      span.setTag('error', true);
      span.log({ event: 'error', message: error.message });
      throw error;
    } finally {
      span.finish();
    }
  }
}
```

## 9. 部署架构

### 9.1 容器化配置

```dockerfile
# 基础镜像
FROM node:18-alpine AS base
WORKDIR /app
RUN apk add --no-cache python3 make g++

# 依赖安装
FROM base AS deps
COPY package*.json ./
RUN npm ci --only=production

# 构建阶段
FROM base AS build
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# 运行阶段
FROM base AS runtime
COPY --from=deps /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY --from=build /app/public ./public

# 安全设置
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001
USER nodejs

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node healthcheck.js

EXPOSE 3000
CMD ["node", "dist/index.js"]
```

### 9.2 VPS部署（主要方案）

#### 9.2.1 Docker Compose配置

```yaml
# docker-compose.yml
version: '3.8'

services:
  # PostgreSQL + pgvector
  postgres:
    image: pgvector/pgvector:pg16
    environment:
      POSTGRES_DB: imagine_creator
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql
    ports:
      - "5432:5432"
    restart: unless-stopped

  # Redis
  redis:
    image: redis:7-alpine
    command: redis-server --appendonly yes
    volumes:
      - redis_data:/data
    ports:
      - "6379:6379"
    restart: unless-stopped

  # Kafka
  kafka:
    image: confluentinc/cp-kafka:latest
    depends_on:
      - zookeeper
    environment:
      KAFKA_BROKER_ID: 1
      KAFKA_ZOOKEEPER_CONNECT: zookeeper:2181
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://localhost:9092
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
    ports:
      - "9092:9092"
    restart: unless-stopped

  zookeeper:
    image: confluentinc/cp-zookeeper:latest
    environment:
      ZOOKEEPER_CLIENT_PORT: 2181
      ZOOKEEPER_TICK_TIME: 2000
    ports:
      - "2181:2181"
    restart: unless-stopped

  # API 服务
  api:
    build: .
    depends_on:
      - postgres
      - redis
      - kafka
    environment:
      NODE_ENV: production
      DATABASE_URL: postgresql://${DB_USER}:${DB_PASSWORD}@postgres:5432/imagine_creator
      REDIS_URL: redis://redis:6379
      KAFKA_BROKERS: kafka:9092
    ports:
      - "3000:3000"
    volumes:
      - ./uploads:/app/uploads
    restart: unless-stopped

  # Nginx反向代理
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
      - ./static:/usr/share/nginx/html
    depends_on:
      - api
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
```

#### 9.2.2 系统要求

- **最低配置**：4 vCPU, 8GB RAM, 100GB SSD
- **推荐配置**：8 vCPU, 16GB RAM, 500GB SSD
- **操作系统**：Ubuntu 22.04 LTS

#### 9.2.3 部署步骤

```bash
# 1. 更新系统
sudo apt update && sudo apt upgrade -y

# 2. 安装Docker和Docker Compose
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo apt install docker-compose-plugin

# 3. 克隆项目
git clone https://github.com/your-org/imagine-creator.git
cd imagine-creator

# 4. 配置环境变量
cp .env.example .env
nano .env

# 5. 启动服务
docker compose up -d

# 6. 检查服务状态
docker compose ps
```

### 9.3 Kubernetes部署（可选方案）

```yaml
# Deployment配置
apiVersion: apps/v1
kind: Deployment
metadata:
  name: imagine-creator-api
  labels:
    app: imagine-creator
    component: api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: imagine-creator
      component: api
  template:
    metadata:
      labels:
        app: imagine-creator
        component: api
    spec:
      containers:
      - name: api
        image: imagine-creator/api:latest
        ports:
        - containerPort: 3000
        env:
        - name: NODE_ENV
          value: "production"
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: imagine-creator-secrets
              key: database-url
        resources:
          requests:
            memory: "512Mi"
            cpu: "500m"
          limits:
            memory: "1Gi"
            cpu: "1000m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5

---
# Service配置
apiVersion: v1
kind: Service
metadata:
  name: imagine-creator-api
spec:
  selector:
    app: imagine-creator
    component: api
  ports:
  - protocol: TCP
    port: 80
    targetPort: 3000
  type: LoadBalancer

---
# HPA配置
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: imagine-creator-api-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: imagine-creator-api
  minReplicas: 3
  maxReplicas: 20
  metrics:
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 70
  - type: Resource
    resource:
      name: memory
      target:
        type: Utilization
        averageUtilization: 80
  - type: Pods
    pods:
      metric:
        name: http_requests_per_second
      target:
        type: AverageValue
        averageValue: "1000"
```

### 9.3 CI/CD流程

```yaml
# GitHub Actions配置
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: 18
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run tests
      run: npm test
    
    - name: Run linting
      run: npm run lint
    
    - name: Type check
      run: npm run type-check
    
    - name: Security audit
      run: npm audit

  build:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Build Docker image
      run: |
        docker build -t imagine-creator/api:${{ github.sha }} .
        docker tag imagine-creator/api:${{ github.sha }} imagine-creator/api:latest
    
    - name: Push to registry
      run: |
        echo ${{ secrets.DOCKER_PASSWORD }} | docker login -u ${{ secrets.DOCKER_USERNAME }} --password-stdin
        docker push imagine-creator/api:${{ github.sha }}
        docker push imagine-creator/api:latest

  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
    - name: Deploy to Kubernetes
      run: |
        kubectl set image deployment/imagine-creator-api api=imagine-creator/api:${{ github.sha }}
        kubectl rollout status deployment/imagine-creator-api
```

## 10. 灾难恢复和高可用

### 10.1 备份策略

```typescript
// 自动备份服务
class BackupService {
  private schedule = {
    database: '0 2 * * *', // 每天凌晨2点
    images: '0 3 * * 0', // 每周日凌晨3点
    configs: '0 4 * * *' // 每天凌晨4点
  };
  
  async performDatabaseBackup(): Promise<BackupResult> {
    const timestamp = new Date().toISOString();
    const backupName = `db-backup-${timestamp}`;
    
    // 创建数据库快照
    const snapshot = await this.createDatabaseSnapshot(backupName);
    
    // 上传到S3
    await this.uploadToS3({
      bucket: 'imagine-creator-backups',
      key: `database/${backupName}.sql.gz`,
      body: snapshot.data
    });
    
    // 验证备份
    const isValid = await this.verifyBackup(snapshot);
    
    // 清理旧备份
    await this.cleanupOldBackups('database', 30); // 保留30天
    
    return {
      name: backupName,
      size: snapshot.size,
      duration: Date.now() - timestamp,
      valid: isValid
    };
  }
  
  async restoreFromBackup(backupName: string): Promise<void> {
    // 下载备份
    const backup = await this.downloadFromS3({
      bucket: 'imagine-creator-backups',
      key: `database/${backupName}.sql.gz`
    });
    
    // 验证完整性
    const checksum = await this.calculateChecksum(backup);
    if (checksum !== backup.metadata.checksum) {
      throw new Error('Backup integrity check failed');
    }
    
    // 执行恢复
    await this.restoreDatabase(backup);
  }
}
```

### 10.2 故障转移

```typescript
// 健康检查和故障转移
class FailoverManager {
  private services: Map<string, ServiceHealth> = new Map();
  
  async monitorHealth(): Promise<void> {
    for (const [name, config] of this.serviceConfigs) {
      const health = await this.checkServiceHealth(config);
      
      if (!health.healthy && this.services.get(name)?.healthy) {
        // 服务从健康变为不健康
        await this.handleFailure(name, config);
      }
      
      this.services.set(name, health);
    }
  }
  
  private async handleFailure(
    serviceName: string,
    config: ServiceConfig
  ): Promise<void> {
    // 1. 记录故障
    this.logger.error(`Service ${serviceName} failed health check`);
    
    // 2. 触发告警
    await this.alerting.sendAlert({
      severity: 'critical',
      service: serviceName,
      message: `Service ${serviceName} is down`
    });
    
    // 3. 执行故障转移
    if (config.failoverEnabled) {
      await this.performFailover(serviceName, config);
    }
    
    // 4. 更新路由
    await this.updateRouting(serviceName, 'failover');
  }
  
  private async performFailover(
    serviceName: string,
    config: ServiceConfig
  ): Promise<void> {
    // 启动备用实例
    const backup = await this.startBackupInstance(config);
    
    // 等待备用实例就绪
    await this.waitForReady(backup, 30000);
    
    // 切换流量
    await this.switchTraffic(serviceName, backup);
  }
}
```

## 11. 成本优化策略

### 11.1 API调用优化

```typescript
// API调用成本优化器
class CostOptimizer {
  private costPerCall = {
    'openai-gpt4': 0.03,
    'openai-dalle3': 0.04,
    'midjourney': 0.05,
    'stable-diffusion': 0.02,
    'flux-kontext': 0.03
  };
  
  async optimizeAPICall(request: APIRequest): Promise<OptimizedRequest> {
    // 1. 检查缓存
    const cached = await this.checkCache(request);
    if (cached) {
      return { source: 'cache', data: cached, cost: 0 };
    }
    
    // 2. 选择最优模型
    const optimalModel = await this.selectOptimalModel(request);
    
    // 3. 参数优化
    const optimizedParams = this.optimizeParameters(
      request.params,
      optimalModel
    );
    
    // 4. 批量处理
    if (this.canBatch(request)) {
      return this.batchProcess(request, optimalModel);
    }
    
    return {
      model: optimalModel,
      params: optimizedParams,
      estimatedCost: this.calculateCost(optimalModel, optimizedParams)
    };
  }
  
  private optimizeParameters(
    params: any,
    model: string
  ): any {
    const optimized = { ...params };
    
    // 降低不必要的质量设置
    if (model === 'openai-dalle3' && params.quality === 'hd') {
      // 检查是否真的需要HD质量
      if (params.size <= 1024) {
        optimized.quality = 'standard';
      }
    }
    
    // 优化生成数量
    if (params.n > 1) {
      // 使用变体生成而非多次调用
      optimized.n = 1;
      optimized.variations = params.n - 1;
    }
    
    return optimized;
  }
}

// 智能缓存策略
class SmartCache {
  async cacheDecision(
    prompt: string,
    result: any
  ): Promise<boolean> {
    // 计算prompt的通用性得分
    const genericityScore = await this.calculateGenericity(prompt);
    
    // 高通用性的结果才缓存
    if (genericityScore > 0.7) {
      const key = this.generateCacheKey(prompt);
      await this.cache.set(key, result, {
        ttl: this.calculateTTL(genericityScore)
      });
      return true;
    }
    
    return false;
  }
  
  private calculateTTL(score: number): number {
    // 通用性越高，缓存时间越长
    return Math.floor(86400 * score); // 最长24小时
  }
}
```

## 12. 总结

### 12.1 关键技术决策
1. **微服务架构**：保证系统的可扩展性和维护性
2. **事件驱动设计**：实现服务解耦和异步处理
3. **多级缓存策略**：优化性能和降低成本
4. **智能调度系统**：平衡成本、质量和速度
5. **完善的监控体系**：保证系统的可观测性

### 12.2 风险和挑战
1. **技术复杂度**：微服务架构带来的运维挑战
2. **成本控制**：AI API调用成本的持续优化
3. **数据安全**：用户数据和生成内容的保护
4. **扩展性**：应对用户快速增长的挑战

### 12.3 下一步计划
1. 完成MVP版本的核心功能开发
2. 建立完整的测试体系
3. 逐步完善监控和告警系统
4. 持续优化性能和成本

本系统设计文档为ImagineCreator平台提供了完整的技术实现方案，涵盖了从架构设计到部署运维的各个方面。团队可以基于此文档进行详细的技术实施。