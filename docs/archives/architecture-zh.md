# ImagineCreator 架构文档

## 概述

ImagineCreator 是一个基于 **Nx monorepo**
架构的 AI 智能图像创作平台。本文档详细描述了系统的架构设计、技术选型、服务划分和开发实践。

## 架构原则

### 核心设计理念

- **微服务架构**: 服务独立部署，职责单一
- **事件驱动**: 异步消息处理，解耦服务依赖
- **领域驱动设计**: 按业务域组织代码结构
- **DevOps优先**: 自动化构建、测试、部署

### 技术栈选择

> 注：本文档为中文版本，英文版本请参考相应的英文文档

#### 前端技术栈

- **框架**: Next.js 15.4 (React 19)
- **语言**: TypeScript 5.8.3 (严格模式)
- **状态管理**: Zustand 5.0.6
- **样式**: Tailwind CSS 4.1.11
- **构建工具**: Nx 21.2.4 + Webpack (统一构建工具链)
- **UI组件库**: 自研React组件库 (@imagine-creator/ui)

#### 后端技术栈

- **框架**: NestJS 11.1.3
- **语言**: TypeScript 5.8.3 (严格模式)
- **数据库**: PostgreSQL 17 + pgvector 0.8
- **缓存**: Redis 8
- **消息队列**: Apache Kafka 4.0.0 (KRaft mode, latest stable)
- **ORM**: TypeORM 0.3.25
- **构建工具**: Nx + Webpack (与前端统一)

#### 基础设施

- **容器化**: Docker + Docker Compose
- **对象存储**: MinIO (S3兼容)
- **监控**: Prometheus + Grafana
- **API网关**: 自研 NestJS 微服务
- **分析服务**: 独立的 Analytics Service (端口 8095)

## 系统架构

### 总体架构图

```
┌─────────────────────────────────────────────────────────────────┐
│                        Load Balancer                           │
└─────────────────────────┬───────────────────────────────────────┘
                          │
    ┌─────────────────────────────────────────────────────────────┐
    │                   API Gateway                               │
    │                  (Port 8090)                               │
    └─────────┬─────────────────────────────────────────────────┬─┘
              │                                                 │
    ┌─────────────────────────────────────────────────────────────┐
    │                 Frontend Apps                               │
    │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
    │  │ Web Client  │  │ Admin Panel │  │ UI Library  │        │
    │  │ (Port 3010) │  │ (Port 3020) │  │             │        │
    │  └─────────────┘  └─────────────┘  └─────────────┘        │
    └─────────────────────────────────────────────────────────────┘
              │                                                 │
    ┌─────────────────────────────────────────────────────────────┐
    │                   Microservices                             │
    │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
    │  │ User Service│  │ AI Agent    │  │ Template    │        │
    │  │ (Port 8091) │  │ Service     │  │ Service     │        │
    │  │             │  │ (Port 8092) │  │ (Port 8093) │        │
    │  └─────────────┘  └─────────────┘  └─────────────┘        │
    │                                                             │
    │         ┌─────────────┐                                    │
    │         │ Generation  │                                    │
    │         │ Service     │                                    │
    │         │ (Port 8094) │                                    │
    │         └─────────────┘                                    │
    └─────────────────────────────────────────────────────────────┘
              │                                                 │
    ┌─────────────────────────────────────────────────────────────┐
    │                  Infrastructure                             │
    │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
    │  │ PostgreSQL  │  │ Redis       │  │ Apache      │        │
    │  │ (Port 5442) │  │ (Port 6389) │  │ Kafka       │        │
    │  │             │  │             │  │ (Port 9092) │        │
    │  └─────────────┘  └─────────────┘  └─────────────┘        │
    │                                                             │
    │  ┌─────────────┐  ┌─────────────┐                         │
    │  │ MinIO       │  │ Monitoring  │                         │
    │  │ (Port 9010) │  │ (Prometheus)│                         │
    │  │             │  │ (Port 9100) │                         │
    │  └─────────────┘  └─────────────┘                         │
    └─────────────────────────────────────────────────────────────┘
```

### Nx Monorepo 结构

```
ImagineCreator/
├── apps/                       # 应用层
│   ├── web/                    # 用户前端应用
│   │   ├── src/
│   │   │   ├── app/           # App Router页面
│   │   │   ├── components/    # 页面组件
│   │   │   ├── lib/           # 工具函数
│   │   │   └── types/         # 类型定义
│   │   ├── __tests__/         # 前端测试
│   │   ├── next.config.js     # Next.js配置
│   │   └── project.json       # Nx项目配置
│   ├── admin/                  # 管理后台 (已完成基础架构)
│   └── ui/                     # UI组件库 (已完成，155个测试通过)
├── services/                   # 微服务层
│   ├── api-gateway/           # API网关
│   │   ├── src/
│   │   │   ├── auth/         # 认证中间件
│   │   │   ├── config/       # 配置管理
│   │   │   ├── controllers/  # 路由控制器
│   │   │   ├── filters/      # 异常过滤器
│   │   │   ├── middleware/   # 中间件
│   │   │   └── services/     # 服务代理
│   │   ├── __tests__/        # 测试文件
│   │   └── project.json      # Nx项目配置
│   ├── user-service/         # 用户管理服务
│   ├── ai-agent-service/     # AI代理编排服务
│   ├── template-service/     # 模板管理服务
│   └── generation-service/   # 图像生成服务
├── packages/                  # 共享包
│   ├── shared/               # 前后端共享
│   │   ├── src/
│   │   │   ├── api/         # API接口定义
│   │   │   ├── events/      # 事件定义
│   │   │   ├── types/       # 类型定义
│   │   │   └── utils/       # 工具函数
│   │   └── __tests__/       # 测试文件
│   ├── database/             # 数据库相关
│   │   ├── src/
│   │   │   ├── entities/    # 实体定义
│   │   │   ├── migrations/  # 数据库迁移
│   │   │   └── seeds/       # 数据种子
│   │   └── __tests__/       # 测试文件
│   ├── server-shared/        # 服务端共享
│   └── config/              # 配置管理
├── infrastructure/           # 基础设施
│   ├── docker/              # Docker配置
│   ├── k8s/                 # Kubernetes配置
│   └── monitoring/          # 监控配置
├── tools/                   # 构建工具
├── docs/                    # 项目文档
├── nx.json                  # Nx工作空间配置
├── tsconfig.base.json       # TypeScript基础配置
└── Makefile                 # 便捷命令
```

## 服务详细设计

### API Gateway (端口 8090)

**职责**:

- 统一入口点，路由请求到各个微服务
- 身份验证和授权
- 请求限流和熔断
- 日志记录和监控
- 响应缓存

**技术实现**:

- 基于NestJS的微服务网关
- JWT认证策略
- Passport.js集成
- 自定义中间件处理跨域、日志等

### User Service (端口 8091)

**职责**:

- 用户注册、登录、注销
- 用户信息管理
- 权限和角色管理
- 用户会话管理

**数据模型**:

```typescript
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  passwordHash!: string;

  @Column()
  firstName!: string;

  @Column()
  lastName!: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.USER })
  role!: UserRole;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
```

### AI Agent Service (端口 8092)

**职责**:

- AI代理编排和调度
- 图像生成请求处理
- 模型管理和版本控制
- 生成任务队列管理

**核心功能**:

- 多模型支持 (Stable Diffusion, DALL-E, Midjourney)
- 智能参数优化
- 批量生成处理
- 结果质量评估

### Template Service (端口 8093)

**职责**:

- 模板创建和管理
- 智能标签系统
- 模板搜索和推荐
- 模板版本控制

**数据模型**:

```typescript
@Entity('prompt_templates')
export class PromptTemplate {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  title!: string;

  @Column('text')
  description!: string;

  @Column('text')
  promptText!: string;

  @Column('jsonb')
  parameters!: TemplateParameter[];

  @Column('jsonb')
  metadata!: TemplateMetadata;

  @Column('decimal', { precision: 10, scale: 2 })
  price!: number;

  @Column({ default: false })
  isPublic!: boolean;

  @ManyToOne(() => User, user => user.templates)
  creator!: User;
}
```

### Generation Service (端口 8094)

**职责**:

- 图像生成执行
- 生成历史记录
- 结果存储和管理
- 生成统计分析

## 数据架构

### 数据库设计

#### 核心实体关系

```mermaid
erDiagram
    User ||--o{ PromptTemplate : creates
    User ||--o{ GenerationTask : requests
    User ||--o{ GeneratedImage : owns
    PromptTemplate ||--o{ GenerationTask : uses
    GenerationTask ||--o{ GeneratedImage : produces
    Category ||--o{ PromptTemplate : categorizes

    User {
        uuid id PK
        string email
        string passwordHash
        string firstName
        string lastName
        enum role
        timestamp createdAt
        timestamp updatedAt
    }

    PromptTemplate {
        uuid id PK
        string title
        text description
        text promptText
        jsonb parameters
        jsonb metadata
        decimal price
        boolean isPublic
        uuid creatorId FK
        timestamp createdAt
        timestamp updatedAt
    }

    GenerationTask {
        uuid id PK
        uuid userId FK
        uuid templateId FK
        jsonb parameters
        enum status
        text errorMessage
        timestamp createdAt
        timestamp completedAt
    }

    GeneratedImage {
        uuid id PK
        uuid taskId FK
        uuid userId FK
        string fileName
        string url
        jsonb metadata
        timestamp createdAt
    }
```

#### 索引策略

```sql
-- 用户表索引
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- 模板表索引
CREATE INDEX idx_templates_creator ON prompt_templates(creator_id);
CREATE INDEX idx_templates_public ON prompt_templates(is_public);
CREATE INDEX idx_templates_metadata ON prompt_templates USING GIN(metadata);

-- 生成任务索引
CREATE INDEX idx_tasks_user ON generation_tasks(user_id);
CREATE INDEX idx_tasks_status ON generation_tasks(status);
CREATE INDEX idx_tasks_created ON generation_tasks(created_at);

-- 向量搜索索引（pgvector）
CREATE INDEX idx_prompt_embeddings ON prompt_embeddings
USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
```

### 消息队列架构

#### Kafka Topic设计

```
├── user-events
│   ├── user.registered
│   ├── user.updated
│   └── user.deleted
├── template-events
│   ├── template.created
│   ├── template.updated
│   └── template.deleted
├── generation-events
│   ├── generation.requested
│   ├── generation.started
│   ├── generation.completed
│   └── generation.failed
└── ai-agent-events
    ├── model.loaded
    ├── model.unloaded
    └── queue.status
```

#### 事件处理模式

```typescript
// 事件发布
@EventPattern('user.registered')
async handleUserRegistered(data: UserRegisteredEvent) {
  // 创建用户默认设置
  await this.userSettingsService.createDefaults(data.userId);

  // 发送欢迎邮件
  await this.emailService.sendWelcomeEmail(data.email);
}

// 事件消费
@MessagePattern('generation.requested')
async handleGenerationRequest(data: GenerationRequestEvent) {
  // 添加到生成队列
  await this.generationQueue.add('generate', data);
}
```

## 安全架构

### 身份验证与授权

#### JWT策略

```typescript
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly userService: UserService
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: JwtPayload): Promise<User> {
    const user = await this.userService.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException();
    }
    return user;
  }
}
```

#### 权限控制

```typescript
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  @Get('users')
  async getUsers(): Promise<User[]> {
    return this.userService.findAll();
  }
}
```

### 数据安全

#### 数据加密

- 用户密码使用bcrypt哈希
- 敏感配置使用环境变量
- 数据库连接使用SSL
- API通信使用HTTPS

#### 输入验证

```typescript
export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]/, {
    message: 'Password must contain letters, numbers and special characters',
  })
  password: string;

  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;
}
```

## 性能优化

### 缓存策略

#### Redis缓存层次

1. **会话缓存**: 用户会话信息
2. **API缓存**: 常用API响应
3. **数据缓存**: 热点数据缓存
4. **计算缓存**: 复杂计算结果缓存

```typescript
@Injectable()
export class CacheService {
  constructor(@InjectRedis() private readonly redis: Redis) {}

  async get<T>(key: string): Promise<T | null> {
    const value = await this.redis.get(key);
    return value ? JSON.parse(value) : null;
  }

  async set(key: string, value: any, ttl?: number): Promise<void> {
    const serialized = JSON.stringify(value);
    if (ttl) {
      await this.redis.setex(key, ttl, serialized);
    } else {
      await this.redis.set(key, serialized);
    }
  }
}
```

### 数据库优化

#### 查询优化

```sql
-- 使用索引优化查询
EXPLAIN ANALYZE SELECT * FROM prompt_templates
WHERE metadata->'tags'->>'artisticStyle' = 'cyberpunk'
AND is_public = true;

-- 分页查询优化
SELECT * FROM prompt_templates
WHERE id > $1
ORDER BY id
LIMIT $2;
```

#### 连接池配置

```typescript
export const databaseConfig = {
  type: 'postgres',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  pool: {
    min: 2,
    max: 10,
    acquire: 30000,
    idle: 10000,
  },
  logging: process.env.NODE_ENV === 'development',
};
```

## 监控与日志

### 监控指标

#### 系统指标

- CPU使用率
- 内存使用率
- 磁盘I/O
- 网络流量

#### 应用指标

- 请求响应时间
- 错误率
- 吞吐量
- 并发用户数

#### 业务指标

- 用户注册数
- 模板创建数
- 图像生成数
- 付费转化率

### 日志架构

#### 日志级别

```typescript
export enum LogLevel {
  ERROR = 'error',
  WARN = 'warn',
  INFO = 'info',
  DEBUG = 'debug',
}

@Injectable()
export class LoggerService {
  private logger = winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    format: winston.format.combine(
      winston.format.timestamp(),
      winston.format.errors({ stack: true }),
      winston.format.json()
    ),
    transports: [
      new winston.transports.File({
        filename: 'logs/error.log',
        level: 'error',
      }),
      new winston.transports.File({ filename: 'logs/combined.log' }),
    ],
  });
}
```

## 部署架构

### 容器化部署

#### Docker配置

```dockerfile
# 后端服务Dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
EXPOSE 8091
CMD ["node", "dist/main.js"]
```

#### Docker Compose

```yaml
version: '3.8'
services:
  api-gateway:
    build: ./services/api-gateway
    ports:
      - '8090:8090'
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
    depends_on:
      - postgres
      - redis

  user-service:
    build: ./services/user-service
    ports:
      - '8091:8091'
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
```

### Kubernetes部署

#### Service配置

```yaml
apiVersion: v1
kind: Service
metadata:
  name: user-service
spec:
  selector:
    app: user-service
  ports:
    - protocol: TCP
      port: 8091
      targetPort: 8091
  type: ClusterIP
```

#### Deployment配置

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: user-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: user-service
  template:
    metadata:
      labels:
        app: user-service
    spec:
      containers:
        - name: user-service
          image: imagine-creator/user-service:latest
          ports:
            - containerPort: 8091
          env:
            - name: DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: db-secret
                  key: url
```

## 开发流程

### Nx开发工作流

#### 代码生成

```bash
# 生成新的服务
nx generate @nx/nest:app new-service

# 生成新的库
nx generate @nx/nest:library shared-utils

# 生成新的组件
nx generate @nx/next:component my-component
```

#### 构建和测试

```bash
# 构建受影响的项目
nx affected:build

# 测试受影响的项目
nx affected:test

# 运行特定服务
nx serve user-service
```

### Git工作流

#### 分支策略

```
master (主分支)
├── develop (开发分支)
│   ├── feature/user-auth (功能分支)
│   ├── feature/template-search (功能分支)
│   └── bugfix/login-issue (修复分支)
├── release/v1.0.0 (发布分支)
└── hotfix/security-patch (热修复分支)
```

#### 提交规范

```bash
# 功能提交
git commit -m "feat(user-service): add password reset functionality"

# 修复提交
git commit -m "fix(api-gateway): resolve authentication timeout issue"

# 文档提交
git commit -m "docs(architecture): update deployment guide"
```

## 扩展性设计

### 水平扩展

#### 服务扩展

- 各微服务独立扩展
- 负载均衡器分发请求
- 数据库读写分离
- 缓存集群部署

#### 存储扩展

- 分库分表策略
- 对象存储集群
- CDN加速静态资源
- 数据归档策略

### 垂直扩展

#### 功能扩展

- 插件式架构
- 事件驱动集成
- API版本管理
- 向后兼容性

#### 技术扩展

- 多语言支持
- 移动端适配
- 离线模式
- 实时同步

## 最佳实践

### 代码质量

#### TypeScript严格模式

```typescript
// tsconfig.json
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "noImplicitReturns": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true
  }
}
```

#### 错误处理

```typescript
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: exception.message,
    });
  }
}
```

### 性能优化

#### 数据库优化

- 合理使用索引
- 避免N+1查询
- 使用连接池
- 定期统计分析

#### 缓存策略

- 多级缓存
- 缓存失效策略
- 缓存预热
- 缓存监控

### 安全实践

#### 输入验证

- 参数类型检查
- 长度限制
- 格式验证
- 注入防护

#### 权限控制

- 最小权限原则
- 角色分离
- 资源隔离
- 审计日志

## 持续改进

### 技术债务管理

- 定期重构
- 代码审查
- 技术选型评估
- 架构演进

### 监控和优化

- 性能监控
- 错误追踪
- 用户反馈
- 数据分析

### 团队协作

- 文档维护
- 知识分享
- 技术培训
- 最佳实践推广

## 更新日志

- **2025-07-19**: **重大架构修复和优化**
  - 🔧 **构建工具统一**: 彻底移除rollup混用，全面统一为Nx + Webpack构建工具链
  - 🔧
    **React依赖冲突解决**: 修复UI库与Admin应用的React多实例问题，确保单一React实例
  - 🔧 **UI库优化**: 完善peer dependencies配置，避免重复依赖安装
  - ✅ **测试基础设施完善**:
    324个测试通过，覆盖UI库、Admin应用、用户服务、API网关
  - 📚 **TypeScript strict mode合规**: 所有核心组件符合严格类型检查标准
  - 🚀 **开发环境稳定**: 核心基础设施开发就绪，支持下一阶段功能开发
- **2024-07-17**: 完成Nx monorepo架构迁移
- **2024-07-15**: 初始架构设计和文档编写

## 构建工具架构（2025-07-19 更新）

### 统一构建工具链

经过2025年7月19日的重大架构修复，项目已实现完全统一的构建工具链：

#### 🏗️ Nx + Webpack 统一架构

```bash
# 所有项目使用一致的构建方式
├── Nx Executors (构建执行器)
│   ├── @nx/js:tsc          # TypeScript编译 (用于库和服务)
│   ├── @nx/js:node         # Node.js服务运行
│   ├── @nx/next:build      # Next.js应用构建
│   ├── @nx/next:server     # Next.js应用服务
│   └── @nx/jest:jest       # 测试执行
└── 底层构建技术
    ├── Webpack             # 核心打包工具 (通过Nx集成)
    ├── TypeScript Compiler # 类型检查和编译
    └── Next.js Built-in    # Next.js内置构建 (基于Webpack)
```

#### ✅ 修复前问题 vs 修复后状态

| 组件          | 修复前问题                          | 修复后状态                           |
| ------------- | ----------------------------------- | ------------------------------------ |
| **UI库**      | 使用rollup构建，与后端webpack不一致 | 统一使用@nx/js:tsc + webpack         |
| **Admin应用** | React多实例冲突，UI库导入失败       | 单一React实例，正确peer dependencies |
| **依赖管理**  | UI库bundled React，造成冲突         | React作为peer dependency，避免重复   |
| **构建缓存**  | 混合构建工具，缓存效率低            | Nx统一缓存，智能增量构建             |

#### 🎯 架构优势

1. **构建一致性**: 所有项目使用相同的底层webpack技术栈
2. **缓存效率**: Nx缓存与webpack构建优化协同工作
3. **类型安全**: 统一的TypeScript编译流程
4. **依赖清晰**: 没有混合构建工具造成的复杂性
5. **开发体验**: 统一的开发命令和工作流

#### 📊 测试覆盖状态（2025-07-19）

| 组件              | 测试数量        | 状态      | 备注                  |
| ----------------- | --------------- | --------- | --------------------- |
| **UI组件库**      | 155个 (1个跳过) | ✅ 通过   | React hooks问题已解决 |
| **Admin应用**     | 13个            | ✅ 通过   | React冲突已修复       |
| **用户服务**      | 56个            | ✅ 通过   | 生产就绪              |
| **API网关**       | 78个 (1个跳过)  | ✅ 通过   | 核心功能稳定          |
| **Analytics服务** | -               | ⚠️ 待修复 | 非阻塞性问题          |

**总计**: 324个测试通过，项目开发基础设施稳定
