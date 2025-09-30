# ImagineCreator System Architecture Diagram

## 系统架构概览

```mermaid
graph TB
    subgraph "客户端层 (Client Layer)"
        WEB["🌐 Web应用<br/>Next.js 15.4<br/>Port: 3010"]
        ADMIN["👨‍💼 管理后台<br/>Next.js<br/>Port: 3011"]
        UI["🎨 UI组件库<br/>React 19 Components"]
    end

    subgraph "API网关层 (API Gateway Layer)"
        GATEWAY["🚪 API Gateway<br/>统一路由 & 中间件<br/>Port: 8090"]
    end

    subgraph "单体后端应用 (Monolithic Backend)"
        subgraph "业务模块 (Business Modules)"
            USERS["👤 用户模块<br/>• 认证授权<br/>• JWT/Passport<br/>• 2FA支持"]
            TEMPLATES["📝 模板模块<br/>• 模板管理<br/>• 版本控制<br/>• 标签系统"]
            GENERATION["🎯 生成模块<br/>• 任务队列<br/>• 进度跟踪<br/>• 质量评估"]
            AI_AGENTS["🤖 AI代理模块<br/>• 模型配置<br/>• 能力管理<br/>• 学习系统"]
            ANALYTICS["📊 分析模块<br/>• 指标收集<br/>• 实时监控<br/>• 报表生成"]
            NOTIFICATIONS["🔔 通知模块<br/>• 跨模块通知<br/>• WebSocket<br/>• 邮件发送"]
        end
        
        subgraph "核心服务 (Core Services)"
            CORE["⚙️ 核心模块<br/>• 异常处理<br/>• 响应拦截<br/>• 日志记录"]
            SHARED["🔗 共享服务<br/>• 邮件服务<br/>• 模块协调<br/>• WebSocket协调"]
        end
    end

    subgraph "数据层 (Data Layer)"
        subgraph "数据库架构 (Database Architecture)"
            DB_CORE["💾 核心数据<br/>• User<br/>• UserSession<br/>• UserPreferences"]
            DB_CONTENT["📚 内容数据<br/>• Template<br/>• GeneratedImage<br/>• TemplateVersion"]
            DB_AI["🧠 AI数据<br/>• AIAgent<br/>• AgentCapability<br/>• AIModelProvider"]
            DB_GEN["⚡ 生成数据<br/>• GenerationTask<br/>• GenerationQueue<br/>• QualityAssessment"]
            DB_SUB["💳 订阅数据<br/>• UserSubscription<br/>• PaymentMethod<br/>• Invoice"]
            DB_ANALYTICS["📈 分析数据<br/>• AnalyticsEvent<br/>• SystemMetrics<br/>• BusinessMetrics"]
            DB_SECURITY["🔒 安全数据<br/>• AuditLog<br/>• SecurityAuditEvent"]
            DB_STORAGE["💿 存储数据<br/>• StorageBucket<br/>• StorageObject<br/>• StorageOperation"]
        end
    end

    subgraph "基础设施层 (Infrastructure Layer)"
        POSTGRES[("🐘 PostgreSQL 17<br/>+ pgvector<br/>Port: 5442<br/>主数据库")]
        REDIS[("⚡ Redis 8<br/>缓存 & 会话<br/>Port: 6389")]
        MINIO[("📦 MinIO<br/>对象存储<br/>Ports: 9010/9011")]
    end

    subgraph "开发工具链 (Development Toolchain)"
        NX["🛠️ Nx Monorepo<br/>• 智能缓存<br/>• 依赖分析<br/>• 受影响构建"]
        DOCKER["🐳 Docker<br/>• 容器化部署<br/>• 环境隔离<br/>• 生产配置"]
        TYPESCRIPT["📘 TypeScript 5.8<br/>• 严格模式<br/>• 类型安全<br/>• 代码质量"]
    end

    %% 客户端到API网关
    WEB --> GATEWAY
    ADMIN --> GATEWAY
    UI -.->|组件使用| WEB
    UI -.->|组件使用| ADMIN

    %% API网关到业务模块
    GATEWAY --> USERS
    GATEWAY --> TEMPLATES
    GATEWAY --> GENERATION
    GATEWAY --> AI_AGENTS
    GATEWAY --> ANALYTICS
    GATEWAY --> NOTIFICATIONS

    %% 业务模块内部通信
    USERS <--> CORE
    TEMPLATES <--> CORE
    GENERATION <--> CORE
    AI_AGENTS <--> CORE
    ANALYTICS <--> CORE
    NOTIFICATIONS <--> CORE

    NOTIFICATIONS <--> SHARED
    ANALYTICS <--> SHARED

    %% 模块间依赖
    GENERATION --> AI_AGENTS
    GENERATION --> TEMPLATES
    ANALYTICS --> USERS
    NOTIFICATIONS --> USERS

    %% 业务模块到数据层
    USERS --> DB_CORE
    USERS --> DB_SUB
    TEMPLATES --> DB_CONTENT
    GENERATION --> DB_GEN
    AI_AGENTS --> DB_AI
    ANALYTICS --> DB_ANALYTICS
    CORE --> DB_SECURITY
    SHARED --> DB_STORAGE

    %% 数据层到基础设施
    DB_CORE --> POSTGRES
    DB_CONTENT --> POSTGRES
    DB_AI --> POSTGRES
    DB_GEN --> POSTGRES
    DB_SUB --> POSTGRES
    DB_ANALYTICS --> POSTGRES
    DB_SECURITY --> POSTGRES
    DB_STORAGE --> POSTGRES

    USERS --> REDIS
    ANALYTICS --> REDIS
    GENERATION --> MINIO
    TEMPLATES --> MINIO

    %% 开发工具链关系
    NX -.->|管理| WEB
    NX -.->|管理| ADMIN
    NX -.->|管理| UI
    NX -.->|管理| GATEWAY
    DOCKER -.->|容器化| POSTGRES
    DOCKER -.->|容器化| REDIS
    DOCKER -.->|容器化| MINIO
    TYPESCRIPT -.->|类型系统| WEB
    TYPESCRIPT -.->|类型系统| ADMIN
    TYPESCRIPT -.->|类型系统| GATEWAY

    classDef frontend fill:#e1f5fe,stroke:#01579b,stroke-width:2px
    classDef backend fill:#f3e5f5,stroke:#4a148c,stroke-width:2px
    classDef database fill:#e8f5e9,stroke:#1b5e20,stroke-width:2px
    classDef infra fill:#fff3e0,stroke:#e65100,stroke-width:2px
    classDef tools fill:#f5f5f5,stroke:#424242,stroke-width:2px,stroke-dasharray: 5 5

    class WEB,ADMIN,UI frontend
    class GATEWAY,USERS,TEMPLATES,GENERATION,AI_AGENTS,ANALYTICS,NOTIFICATIONS,CORE,SHARED backend
    class DB_CORE,DB_CONTENT,DB_AI,DB_GEN,DB_SUB,DB_ANALYTICS,DB_SECURITY,DB_STORAGE database
    class POSTGRES,REDIS,MINIO infra
    class NX,DOCKER,TYPESCRIPT tools
```

## 架构特点

### 1. **Nx Monorepo 架构**
- 统一的代码库管理
- 智能依赖分析和缓存
- 受影响项目的增量构建
- 共享配置和工具链

### 2. **模块化单体架构 (Modular Monolith)**
- 从微服务架构迁移到模块化单体
- 保持业务领域隔离
- 简化部署和运维
- 降低网络延迟

### 3. **数据库架构设计**
- **集中式Entity管理**: 47个实体按业务领域分组
- **Schema隔离**: 每个业务模块独立Schema
- **TypeORM集成**: 类型安全的数据库操作
- **pgvector支持**: AI向量搜索能力

### 4. **技术栈选择**
- **前端**: Next.js 15.4 + React 19 + TypeScript 5.8
- **后端**: NestJS 11.1 + TypeORM 0.3
- **数据库**: PostgreSQL 17 + pgvector
- **缓存**: Redis 8
- **存储**: MinIO对象存储

### 5. **安全架构**
- JWT认证 + Passport策略
- 2FA双因素认证
- 速率限制 (Throttler)
- 审计日志和安全事件追踪
- GDPR合规支持

### 6. **性能优化**
- Redis缓存层
- 数据库索引优化
- Nx构建缓存
- WebSocket实时通信
- 异步任务队列

### 7. **开发体验**
- TypeScript严格模式
- 统一的Lint和Format规则
- 自动化测试框架
- Docker本地开发环境
- 热重载支持

## 部署架构

### 开发环境
```bash
npm run dev:services  # 启动基础设施
npm run dev          # 启动应用
```

### 生产环境
```bash
npm run docker:build  # 构建镜像
npm run docker:prod   # 生产部署
```

## 端口分配

| 服务 | 开发端口 | 生产端口 | 说明 |
|------|---------|---------|------|
| Web应用 | 3010 | 3010 | 主要用户界面 |
| Admin后台 | 3011 | 3011 | 管理员界面 |
| Backend API | 8090 | 8090 | 统一API入口 |
| PostgreSQL | 5442 | 5432 | 主数据库 |
| Redis | 6389 | 6379 | 缓存和会话 |
| MinIO | 9010/9011 | 9000/9001 | 对象存储 |

## 数据流向

1. **用户请求流程**:
   - 客户端 → API网关 → 业务模块 → 数据层 → 基础设施

2. **实时通信流程**:
   - WebSocket连接 → 通知模块 → WebSocket协调器 → 客户端

3. **文件存储流程**:
   - 生成模块 → MinIO → CDN/直接访问

4. **缓存策略**:
   - 热点数据 → Redis缓存 → 数据库持久化

## 架构优势

✅ **简化运维**: 单一部署单元，减少运维复杂度
✅ **性能优化**: 进程内通信，消除网络延迟
✅ **开发效率**: Nx工具链提供优秀的开发体验
✅ **类型安全**: TypeScript严格模式保证代码质量
✅ **可扩展性**: 模块化设计支持功能扩展
✅ **成本优化**: 减少基础设施需求

## 未来演进方向

🚀 **微服务化准备**: 模块设计支持未来拆分
🚀 **Kubernetes部署**: 容器化架构便于云原生迁移
🚀 **GraphQL集成**: 考虑添加GraphQL API层
🚀 **事件驱动架构**: 准备引入消息队列支持
🚀 **多租户支持**: 数据隔离架构支持SaaS模式