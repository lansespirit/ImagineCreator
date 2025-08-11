# ImagineCreator System Architecture

_Master Architecture Documentation_

## Overview

ImagineCreator is an AI-driven intelligent image creation platform built with a
**modular monolithic architecture** using Nx monorepo management. The platform 
consolidates all backend functionality into a single, scalable application with
specialized modules for different business domains.

This document provides the comprehensive system architecture reference for all
developers, DevOps engineers, and technical stakeholders.

## Design Principles

### Core Design Philosophy

- **Modular Monolithic Architecture**: Single deployable unit with clear module boundaries
- **Domain-Driven Design**: Code organization by business domain
- **Direct Module Communication**: Simple in-process method calls instead of complex messaging
- **Centralized Entity Management**: Single source of truth for data models
- **DevOps-First**: Simplified deployment and operational overhead

### System Boundaries

- **Concurrent Users**: 10,000+
- **Daily Generation Volume**: 100,000+
- **Storage Capacity**: TB level initially, scaling to PB
- **API QPS**: 10,000+
- **Availability**: 99.9%+

## Technology Stack

### Frontend Technology Stack

- **Framework**: Next.js 15.4 (React 19)
- **Language**: TypeScript 5.8.3 (Strict Mode)
- **State Management**: Zustand 5.0.6
- **Styling**: Tailwind CSS 4.1.11
- **Build Tools**: Nx 21.2.4 + Webpack
- **UI Library**: Custom React Components (@imagine-creator/ui)

### Backend Technology Stack

- **Framework**: NestJS 11.1.3 (Monolithic Architecture)
- **Language**: TypeScript 5.8.3 (Strict Mode)
- **Database**: PostgreSQL 17 + pgvector 0.8
- **Cache**: Redis 8
- **ORM**: TypeORM 0.3.25 (Centralized Entity Management)
- **Build Tools**: Nx + TypeScript Compiler
- **Module Communication**: Direct service injection (no message queues)

### Infrastructure

- **Containerization**: Docker + Docker Compose  
- **Object Storage**: MinIO (S3-compatible)
- **Monitoring**: Prometheus + Grafana (planned)
- **Database Architecture**: Single PostgreSQL instance with schema-per-domain
- **Deployment Model**: Single backend application (port 8090)

## System Architecture / 系统架构

### Overall Architecture Diagram / 总体架构图

```
┌─────────────────────────────────────────────────────────────────┐
│                        Load Balancer                           │
└─────────────────────────┬───────────────────────────────────────┘
                          │
    ┌─────────────────────────────────────────────────────────────┐
    │                 Frontend Apps                               │
    │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
    │  │ Web Client  │  │ Admin Panel │  │ UI Library  │        │
    │  │ (Port 3010) │  │ (Port 3020) │  │             │        │
    │  └─────────────┘  └─────────────┘  └─────────────┘        │
    └─────────────────────────────────────────────────────────────┘
              │                                                 │
    ┌─────────────────────────────────────────────────────────────┐
    │                NestJS Monolithic Backend                   │
    │                    (Port 8090)                             │
    │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
    │  │ Users       │  │ AI Agents   │  │ Templates   │        │
    │  │ Module      │  │ Module      │  │ Module      │        │
    │  └─────────────┘  └─────────────┘  └─────────────┘        │
    │                                                             │
    │         ┌─────────────┐  ┌─────────────┐                  │
    │         │ Generation  │  │ Analytics   │                  │
    │         │ Module      │  │ Module      │                  │
    │         └─────────────┘  └─────────────┘                  │
    └─────────────────────────────────────────────────────────────┘
              │                                                 │
    ┌─────────────────────────────────────────────────────────────┐
    │                  Infrastructure                             │
    │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
    │  │ PostgreSQL  │  │ Redis       │  │ MinIO       │        │
    │  │ (Port 5442) │  │ (Port 6389) │  │ (Port 9010) │        │
    │  └─────────────┘  └─────────────┘  └─────────────┘        │
    │                                                             │
    │  ┌─────────────┐                                           │
    │  │ Monitoring  │                                           │
    │  │ (Prometheus)│                                           │
    │  │ (Port 9100) │                                           │
    │  └─────────────┘                                           │
    └─────────────────────────────────────────────────────────────┘
```

### Backend Module Structure / 后端模块结构

```
backend/
├── src/
│   ├── main.ts                     # Application entry point / 应用入口
│   ├── app.module.ts               # Root module / 根模块
│   │
│   ├── modules/                    # Business modules / 业务模块
│   │   ├── users/                  # User management / 用户管理
│   │   ├── templates/              # Template management / 模板管理
│   │   ├── ai-agents/              # AI orchestration / AI编排
│   │   ├── generation/             # Image generation / 图像生成
│   │   ├── analytics/              # Analytics & metrics / 分析统计
│   │   └── notifications/          # Notifications / 通知服务
│   │
│   ├── shared/                     # Shared services / 共享服务
│   │   ├── services/               # Cross-module services / 跨模块服务
│   │   ├── middlewares/            # HTTP middlewares / HTTP中间件
│   │   ├── interceptors/           # Response interceptors / 响应拦截器
│   │   ├── pipes/                  # Validation pipes / 验证管道
│   │   └── filters/                # Exception filters / 异常过滤器
│   │
│   ├── common/                     # Common utilities / 通用工具
│   │   ├── constants/              # Application constants / 应用常量
│   │   ├── enums/                  # Shared enums / 共享枚举
│   │   ├── interfaces/             # Common interfaces / 通用接口
│   │   ├── types/                  # Type definitions / 类型定义
│   │   └── utils/                  # Utility functions / 工具函数
│   │
│   ├── database/                   # Database layer / 数据库层
│   │   ├── entities/               # TypeORM entities / TypeORM实体
│   │   ├── migrations/             # Database migrations / 数据库迁移
│   │   ├── seeds/                  # Seed data / 种子数据
│   │   └── data-source.ts          # Database configuration / 数据库配置
│   │
│   └── config/                     # Configuration / 配置管理
│       ├── configuration.ts        # Main config / 主配置
│       ├── database.config.ts      # Database config / 数据库配置
│       └── jwt.config.ts           # JWT config / JWT配置
└── apps/                           # Frontend applications / 前端应用
    ├── web/                        # Main web app / 主要Web应用
    ├── admin/                      # Admin dashboard / 管理后台
    └── ui/                         # UI component library / UI组件库
```

### Module Architecture / 模块架构

#### 🏗️ **Modular Monolithic Design** / **模块化单体设计**

The architecture has been simplified from microservices to a modular monolithic approach for better development experience and operational simplicity:

架构已从微服务简化为模块化单体方式，以获得更好的开发体验和运营简便性：

**`backend/src/database/entities/` - Database Entity Layer (Centralized)**

```typescript
// ✅ TypeORM entities with decorators and business logic
@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  email!: string;

  // Business logic methods
  async validatePassword(plainPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, this.password);
  }
}
```

**`backend/src/common/` - Shared Types, DTOs & Interfaces**

```typescript
// ✅ Enums, interfaces, DTOs for cross-module communication
export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
  MODERATOR = 'MODERATOR',
}

export interface CreateUserDto {
  email: string;
  firstName: string;
  lastName: string;
}
```

#### 🚨 **Critical Architectural Rules** / **关键架构规则**

1. **NO Entity Duplication** / **禁止实体重复**: Only `backend/src/database/entities/` contains TypeORM entities
2. **NO Circular Dependencies** / **禁止循环依赖**: `common` module CANNOT import from `database/entities` module
3. **Type-Safe Boundaries** / **类型安全边界**: Use interfaces and DTOs for cross-module communication
4. **Module Isolation** / **模块隔离**: Each business module operates independently through service injection

## Module Design / 模块详细设计

### Backend Application (Port 8090) / 后端应用

**Responsibilities** / **职责**:

- Unified API endpoint and request routing / 统一API端点和请求路由
- Authentication and authorization / 身份验证和授权
- Rate limiting and request validation / 请求限流和验证
- Logging and monitoring / 日志记录和监控
- Response caching / 响应缓存

### Users Module - **VALIDATED IMPLEMENTATION**

**Responsibilities**:
- User registration, authentication, and authorization
- Multi-factor authentication (MFA) with TOTP/backup codes
- Session management across multiple devices
- User profile and preferences management
- Subscription and billing management (Stripe/PayPal integration)
- Security audit logging and compliance (GDPR)
- Email verification workflows

**Database Schema**: Single database with domain-specific entities (13 tables for user domain)
- **Core**: users, user_auth, user_sessions, user_preferences, email_verifications
- **Billing**: user_memberships, user_subscriptions, payment_methods, invoices, usage_metrics
- **Security**: audit_logs, security_audit_events, notifications

**Architecture Compliance**: ✅ Centralized entity management, direct module communication

### AI Agents Module / AI代理模块

**Responsibilities** / **职责**:

- AI agent orchestration and scheduling / AI代理编排和调度
- Image generation request processing / 图像生成请求处理
- Model management and versioning / 模型管理和版本控制
- Generation task queue management / 生成任务队列管理

### Templates Module / 模板模块

**Responsibilities** / **职责**:

- Template creation and management / 模板创建和管理
- Intelligent tagging system / 智能标签系统
- Template search and recommendations / 模板搜索和推荐
- Template version control / 模板版本控制

### Generation Module / 生成模块

**Responsibilities** / **职责**:

- Image generation execution / 图像生成执行
- Generation history tracking / 生成历史记录
- Result storage and management / 结果存储和管理
- Generation analytics / 生成统计分析

### Analytics Module / 分析模块

**Responsibilities** / **职责**:

- Usage metrics collection / 使用指标收集
- Performance analytics / 性能分析
- Business intelligence / 商业智能
- Real-time monitoring / 实时监控

## Data Architecture - Centralized Entity Management

### Database Design Principles (2025-08-08 Update)

**Modular Monolithic Architecture**: Single NestJS application with centralized entity management and domain-based organization for optimal development experience and operational simplicity.

#### 🏗️ **Validated Entity Implementation**

**Centralized Entity Management** - ✅ PRODUCTION READY
- **Core Tables (7)**: users, user_auth, user_sessions, user_preferences, email_verifications, audit_logs, security_audit_events
- **Billing Tables (5)**: user_memberships, user_subscriptions, payment_methods, invoices, usage_metrics  
- **Content Tables (6)**: categories, prompt_templates, prompt_embeddings, generation_tasks, generated_images, notifications
- **Total**: 18 tables with complete business logic implementation

**Domain Organization** - 🔄 EXPANDING
- `backend/src/database/entities/core/` - User and authentication entities
- `backend/src/database/entities/content/` - Template and generation entities
- `backend/src/database/entities/subscription/` - Billing and subscription entities
- `backend/src/database/entities/security/` - Security and compliance entities

#### 🚫 **Eliminated Complexity**
- ❌ Microservice communication overhead
- ❌ Cross-service dependency management
- ❌ Complex message queue orchestration

#### ✅ **Simplified Patterns**
- ✅ Centralized database management
- ✅ Direct module-to-module communication
- ✅ Single deployment unit
- ✅ Simplified testing and debugging

**Enhanced User Management Layer / 增强用户管理层**

- `users` - Enhanced user profiles with security features / 增强用户资料，具有安全功能
- `user_auth` - Advanced authentication with MFA / 高级认证，支持MFA
- `user_sessions` - Multi-device session tracking / 多设备会话跟踪  
- `user_preferences` - Personalization settings / 个性化设置

**Subscription & Billing Layer / 订阅和账单层**

- `user_memberships` - Membership tier management / 会员层级管理
- `user_subscriptions` - Payment provider integration / 支付提供商集成
- `invoices` - Billing and invoice tracking / 账单和发票跟踪
- `usage_metrics` - Resource consumption tracking / 资源消耗跟踪

**Security & Compliance Layer / 安全和合规层**

- `email_verification` - Secure email verification tokens / 安全邮件验证令牌
- `audit_logs` - GDPR compliance audit trail / GDPR合规审计跟踪
- `security_audit_events` - Security monitoring / 安全监控

**Content Management Layer / 内容管理层**

- `categories` - Template categorization / 模板分类
- `prompt_templates` - AI prompt templates / AI提示模板
- `prompt_embeddings` - Vector search embeddings / 向量搜索嵌入
- `generation_tasks` - Image generation tasks / 图像生成任务
- `generated_images` - Generated image metadata / 生成的图像元数据

### Core Data Models / 核心数据模型

```sql
-- Enhanced Users Table (2025-07-23) / 增强用户表
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    avatar TEXT,

    -- Role and Status
    role VARCHAR(50) DEFAULT 'USER' CHECK (role IN ('USER', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN')),
    status VARCHAR(50) DEFAULT 'PENDING' CHECK (status IN ('ACTIVE', 'INACTIVE', 'SUSPENDED', 'PENDING')),

    -- Email verification
    email_verified BOOLEAN DEFAULT FALSE,
    email_verified_at TIMESTAMPTZ,

    -- Current membership tier (denormalized for quick access)
    membership_tier VARCHAR(50) DEFAULT 'FREE' CHECK (membership_tier IN ('FREE', 'STARTER', 'PROFESSIONAL', 'BUSINESS', 'ENTERPRISE')),

    -- Security tracking
    last_login_at TIMESTAMPTZ,
    last_login_ip INET,
    failed_login_attempts INTEGER DEFAULT 0,
    last_failed_login_at TIMESTAMPTZ,
    locked_until TIMESTAMPTZ,
    lock_reason TEXT,

    -- Password security
    password_last_changed TIMESTAMPTZ,
    password_expires_at TIMESTAMPTZ,

    -- Two-factor authentication
    two_factor_enabled BOOLEAN DEFAULT FALSE,
    two_factor_secret TEXT,
    backup_codes TEXT[],
    last_two_factor_used TIMESTAMPTZ,

    -- GDPR compliance
    data_processing_consent BOOLEAN DEFAULT FALSE,
    marketing_consent BOOLEAN DEFAULT FALSE,
    terms_accepted_at TIMESTAMPTZ,
    privacy_policy_accepted_at TIMESTAMPTZ,

    -- Recovery options
    recovery_email VARCHAR(255),
    recovery_phone VARCHAR(20),

    -- Metadata
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- User Subscriptions Table / 用户订阅表
CREATE TABLE user_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,

    -- Subscription details
    status VARCHAR(50) NOT NULL CHECK (status IN ('ACTIVE', 'PAST_DUE', 'CANCELED', 'UNPAID', 'TRIALING', 'INCOMPLETE', 'INCOMPLETE_EXPIRED')),
    provider VARCHAR(50) NOT NULL CHECK (provider IN ('STRIPE', 'PAYPAL')),
    provider_subscription_id VARCHAR(255) NOT NULL,

    -- Billing
    current_period_start TIMESTAMPTZ NOT NULL,
    current_period_end TIMESTAMPTZ NOT NULL,
    billing_interval VARCHAR(20) NOT NULL CHECK (billing_interval IN ('MONTHLY', 'YEARLY', 'QUARTERLY')),

    -- Pricing
    currency VARCHAR(3) DEFAULT 'USD',
    amount DECIMAL(10,4) NOT NULL,

    -- Trial period
    trial_start TIMESTAMPTZ,
    trial_end TIMESTAMPTZ,

    -- Cancellation
    canceled_at TIMESTAMPTZ,
    cancellation_reason TEXT,

    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Enhanced Sessions Table / 增强会话表
CREATE TABLE user_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,

    -- Token management
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    refresh_token_hash VARCHAR(255) UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    refresh_expires_at TIMESTAMPTZ,

    -- Security tracking
    ip_address INET,
    user_agent TEXT,
    device_fingerprint VARCHAR(255),
    location_country VARCHAR(2),
    location_region VARCHAR(100),
    location_city VARCHAR(100),

    -- Session status
    status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'EXPIRED', 'TERMINATED', 'SUSPICIOUS')),
    risk_score INTEGER DEFAULT 0 CHECK (risk_score BETWEEN 0 AND 100),
    is_suspicious BOOLEAN DEFAULT FALSE,

    -- Activity tracking
    last_activity_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    activity_count INTEGER DEFAULT 1,

    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Usage Metrics Table / 使用指标表
CREATE TABLE usage_metrics (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,

    -- Resource tracking
    resource_type VARCHAR(50) NOT NULL,
    consumption_amount INTEGER NOT NULL,
    quota_limit INTEGER,

    -- Time period
    period_start TIMESTAMPTZ NOT NULL,
    period_end TIMESTAMPTZ NOT NULL,

    -- Cost tracking
    unit_cost DECIMAL(10,6),
    total_cost DECIMAL(10,4),

    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Security Audit Events Table / 安全审计事件表
CREATE TABLE security_audit_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,

    -- Event details
    event_type VARCHAR(100) NOT NULL,
    severity VARCHAR(20) NOT NULL CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    description TEXT NOT NULL,

    -- Context
    ip_address INET,
    user_agent TEXT,
    session_id UUID,

    -- Resolution
    resolved BOOLEAN DEFAULT FALSE,
    resolved_at TIMESTAMPTZ,
    resolution_notes TEXT,
    automated_response TEXT,

    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);

-- Prompt Templates Table / 提示词模板表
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
    metadata JSONB DEFAULT '{}'
);

-- Generation Tasks Table / 生成任务表
CREATE TABLE generation_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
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
    metadata JSONB DEFAULT '{}'
);

-- Generated Images Table / 生成的图像表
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
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB DEFAULT '{}'
);

-- Vector Storage (pgvector) / 向量存储
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE prompt_embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID REFERENCES prompt_templates(id),
    embedding vector(1536), -- OpenAI embedding dimension
    model VARCHAR(50) DEFAULT 'text-embedding-ada-002',
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
);
```

## Security Architecture / 安全架构

### Authentication & Authorization / 身份验证与授权

- **JWT Strategy** / **JWT策略**: Token-based authentication
- **Role-Based Access Control (RBAC)** / **基于角色的访问控制**: User roles and
  permissions
- **API Key Management** / **API密钥管理**: For external integrations
- **OAuth2 Integration** / **OAuth2集成**: Third-party authentication

### Data Security / 数据安全

- **Encryption at Rest** / **静态加密**: Database and file encryption
- **Encryption in Transit** / **传输加密**: HTTPS/TLS for all communications
- **Field-level Encryption** / **字段级加密**: Sensitive data protection
- **Data Masking** / **数据脱敏**: PII protection in logs and exports

### Content Security / 内容安全

- **NSFW Detection** / **NSFW检测**: Automated content moderation
- **Copyright Protection** / **版权保护**: Content similarity checking
- **Input Validation** / **输入验证**: Comprehensive input sanitization
- **Rate Limiting** / **速率限制**: Abuse prevention mechanisms

## Performance Optimization / 性能优化

### Caching Strategy / 缓存策略

- **Multi-level Caching** / **多级缓存**: Application, database, and CDN caching
- **Redis Cache Layers** / **Redis缓存层**:
  - Session cache (30 minutes) / 会话缓存
  - API response cache (5 minutes) / API响应缓存
  - Template cache (1 hour) / 模板缓存
  - Generation result cache (24 hours) / 生成结果缓存

### Database Optimization / 数据库优化

- **Indexing Strategy** / **索引策略**: Optimized queries with proper indexes
- **Connection Pooling** / **连接池**: Efficient database connections
- **Query Optimization** / **查询优化**: Batch queries and preloading
- **Vector Search** / **向量搜索**: pgvector for semantic similarity

### Concurrent Processing / 并发处理

- **Rate Limiting** / **速率限制**: Multi-tier rate limiting
- **Connection Pool Management** / **连接池管理**: Resource optimization
- **Queue Management** / **队列管理**: Intelligent task scheduling
- **Load Balancing** / **负载均衡**: Traffic distribution

## Monitoring & Observability / 监控与可观测性

### Metrics Collection / 指标收集

- **System Metrics** / **系统指标**: CPU, memory, disk, network
- **Application Metrics** / **应用指标**: Response time, error rate, throughput
- **Business Metrics** / **业务指标**: User registrations, generations, revenue

### Logging System / 日志系统

- **Structured Logging** / **结构化日志**: JSON format with correlation IDs
- **Log Levels** / **日志级别**: Error, warn, info, debug
- **Centralized Logging** / **集中化日志**: ELK stack integration
- **Audit Logging** / **审计日志**: Security and compliance tracking

### Distributed Tracing / 分布式追踪

- **Request Tracing** / **请求追踪**: End-to-end request tracking
- **Service Dependencies** / **服务依赖**: Dependency mapping
- **Performance Analysis** / **性能分析**: Bottleneck identification
- **Error Correlation** / **错误关联**: Error propagation tracking

## Deployment Architecture / 部署架构

### VPS Deployment (Primary) / VPS部署（主要方案）

#### System Requirements / 系统要求

- **Minimum Configuration** / **最低配置**: 4 vCPU, 8GB RAM, 100GB SSD
- **Recommended Configuration** / **推荐配置**: 8 vCPU, 16GB RAM, 500GB SSD
- **Operating System** / **操作系统**: Ubuntu 22.04 LTS

#### Docker Compose Deployment / Docker Compose部署

```yaml
version: '3.8'
services:
  postgres:
    image: pgvector/pgvector:pg16
    environment:
      POSTGRES_DB: imagine_creator
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - '5442:5432'
    restart: unless-stopped

  redis:
    image: redis:8-alpine
    command: redis-server --appendonly yes
    volumes:
      - redis_data:/data
    ports:
      - '6389:6379'
    restart: unless-stopped

  minio:
    image: minio/minio:latest
    command: server /data --console-address ":9011"
    environment:
      MINIO_ROOT_USER: ${MINIO_USER}
      MINIO_ROOT_PASSWORD: ${MINIO_PASSWORD}
    volumes:
      - minio_data:/data
    ports:
      - '9010:9000'
      - '9011:9011'
    restart: unless-stopped

  backend:
    build: ./backend
    ports:
      - '8090:8090'
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
      - MINIO_ENDPOINT=${MINIO_ENDPOINT}
    depends_on:
      - postgres
      - redis
      - minio
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:
  minio_data:
```

### Kubernetes Deployment (Optional) / Kubernetes部署（可选）

- **Horizontal Pod Autoscaler** / **水平Pod自动扩展**: CPU and memory-based scaling for backend application
- **Service Mesh** / **服务网格**: Istio for advanced traffic management (optional)
- **Ingress Controller** / **入口控制器**: NGINX for load balancing and SSL termination
- **Persistent Volumes** / **持久卷**: Data persistence for PostgreSQL, Redis, and MinIO

## Disaster Recovery / 灾难恢复

### Backup Strategy / 备份策略

- **Database Backups** / **数据库备份**: Daily automated backups with 30-day
  retention
- **Image Backups** / **图像备份**: Weekly backups to object storage
- **Configuration Backups** / **配置备份**: Daily configuration snapshots
- **Backup Verification** / **备份验证**: Automated integrity checks

### High Availability / 高可用性

- **Application Redundancy** / **应用冗余**: Multiple backend instances with load balancing
- **Health Monitoring** / **健康监控**: Continuous health checks for all services
- **Automatic Failover** / **自动故障转移**: Zero-downtime recovery for critical services
- **Geographic Distribution** / **地理分布**: Multi-region deployment support

## Cost Optimization / 成本优化

### API Call Optimization / API调用优化

- **Intelligent Caching** / **智能缓存**: Reuse of similar generations
- **Model Selection** / **模型选择**: Optimal model based on requirements
- **Batch Processing** / **批量处理**: Efficient resource utilization
- **Parameter Optimization** / **参数优化**: Cost-effective settings

### Resource Management / 资源管理

- **Auto-scaling** / **自动扩缩容**: Dynamic resource allocation
- **Resource Monitoring** / **资源监控**: Usage tracking and optimization
- **Cost Analytics** / **成本分析**: Detailed cost breakdown and trends
- **Budget Alerts** / **预算告警**: Proactive cost management

## Build System Architecture (2025-07-19 Update) / 构建工具架构（2025-07-19 更新）

### Unified Build Toolchain / 统一构建工具链

After the major architecture fixes on July 19, 2025, the project has achieved a
completely unified build toolchain:

经过2025年7月19日的重大架构修复，项目已实现完全统一的构建工具链：

#### Nx + Webpack Unified Architecture / Nx + Webpack 统一架构

```bash
# All projects use consistent build approach / 所有项目使用一致的构建方式
├── Nx Executors / Nx 执行器
│   ├── @nx/js:tsc          # TypeScript compilation / TypeScript编译
│   ├── @nx/js:node         # Node.js service execution / Node.js服务运行
│   ├── @nx/next:build      # Next.js app build / Next.js应用构建
│   ├── @nx/next:server     # Next.js app server / Next.js应用服务
│   └── @nx/jest:jest       # Test execution / 测试执行
└── Underlying Build Technology / 底层构建技术
    ├── Webpack             # Core bundling tool / 核心打包工具
    ├── TypeScript Compiler # Type checking and compilation / 类型检查和编译
    └── Next.js Built-in    # Next.js built-in (Webpack-based) / Next.js内置
```

#### Test Coverage Status (2025-07-19) / 测试覆盖状态

| Component / 组件                        | Tests / 测试数量 | Status / 状态 | Notes / 备注                |
| --------------------------------------- | ---------------- | ------------- | --------------------------- |
| **UI Component Library** / **UI组件库** | 155 (1 skipped)  | ✅ Pass       | React hooks issues resolved |
| **Admin Application** / **Admin应用**   | 13               | ✅ Pass       | React conflicts fixed       |
| **User Service** / **用户服务**         | 56               | ✅ Pass       | Production ready            |
| **API Gateway** / **API网关**           | 78 (1 skipped)   | ✅ Pass       | Core functionality stable   |
| **Analytics Service** / **分析服务**    | -                | ⚠️ Pending    | Non-blocking issues         |

**Total** / **总计**: 324 tests passing, stable development infrastructure /
324个测试通过，项目开发基础设施稳定

## Update Log / 更新日志

- **2025-07-19**: **Major Architecture Fixes and Optimization** /
  **重大架构修复和优化**
  - 🔧 **Build Tool Unification** / **构建工具统一**: Complete removal of
    rollup, unified Nx + Webpack toolchain
  - 🔧 **React Dependency Conflict Resolution** / **React依赖冲突解决**: Fixed
    React multi-instance issues
  - 🔧 **UI Library Optimization** / **UI库优化**: Improved peer dependencies
    configuration
  - ✅ **Test Infrastructure Enhancement** / **测试基础设施完善**: 324 tests
    passing
  - 📚 **TypeScript Strict Mode Compliance** / **TypeScript严格模式合规**: All
    core components compliant
  - 🚀 **Development Environment Stabilization** / **开发环境稳定**: Ready for
    next phase feature development

## References / 参考文档

- [Port Configuration](../technical/PORT_CONFIGURATION.md)
- [Development Setup](../development/DEVELOPMENT_SETUP.md)
- [API Documentation](../api/README.md)
- [Best Practices](../best-practices/README.md)
- [Testing Guide](../testing/README.md)

---

This document provides comprehensive technical implementation guidance for the
ImagineCreator platform, covering all aspects from architecture design to
deployment and operations.

本文档为ImagineCreator平台提供了完整的技术实现指导，涵盖了从架构设计到部署运维的各个方面。
