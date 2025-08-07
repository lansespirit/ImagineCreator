# Database Architecture Documentation

## Overview

This document outlines the implemented database architecture following **modular monolithic design principles** with centralized entity management and domain-based organization.

## Architecture Evolution

### Previous Approach (MIGRATED FROM)
- Microservices with separate database schemas per service
- Event-driven communication via Kafka
- Complex inter-service data synchronization
- Operational complexity with multiple deployments

### Current Approach (IMPLEMENTED - 2025-08-07)
- **Centralized Entity Management**: All entities in `backend/src/database/entities/`
- **Domain-Based Organization**: Entities grouped by business domain (core, content, ai-agents, etc.)
- **Single Database**: PostgreSQL instance with unified schema management
- **Direct Module Communication**: In-process method calls, no message queues
- **Simplified Operations**: Single application deployment and management

## Database Configuration

### Connection Details
- **Host**: localhost (development) / production host
- **Port**: 5442 (development) / 5432 (production)
- **Database**: imagine_creator
- **User**: imagine_user

### Entity Organization Structure
```
backend/src/database/entities/
├── core/                    # 用户核心数据领域 (7 entities)
│   ├── user.entity.ts
│   ├── user-auth.entity.ts
│   ├── user-session.entity.ts
│   ├── user-preferences.entity.ts
│   ├── user-security.entity.ts
│   ├── user-compliance.entity.ts
│   └── email-verification.entity.ts
├── content/                 # 内容管理领域 (8 entities)
│   ├── category.entity.ts
│   ├── template.entity.ts
│   ├── prompt-template.entity.ts
│   ├── prompt-embedding.entity.ts
│   ├── template-tag.entity.ts
│   ├── template-usage.entity.ts
│   ├── template-version.entity.ts
│   └── generated-image.entity.ts
├── ai-agents/              # AI代理领域 (9 entities)
├── generation/             # 图片生成领域 (6 entities)
├── analytics/              # 分析统计领域 (6 entities)
├── subscription/           # 订阅计费领域 (5 entities)
├── notification/           # 通知领域 (1 entity)
├── security/               # 安全审计领域 (2 entities)
└── storage/                # 存储管理领域 (3 entities)
```

## Entity Management Principles

### 1. Centralized Entity Architecture
- All TypeORM entities are defined in `backend/src/database/entities/`
- Entities are grouped by business domain, not by module
- Single source of truth for all data models

### 2. Module Repository Pattern
```typescript
// Module uses centralized entities
import { User, UserAuth } from '@/database/entities';

// But implements domain-specific repositories
@Injectable()
export class UserRepository extends BaseRepository<User> {
  // Business-specific query methods
}
```

### 3. Migration Management
- All database migrations in `backend/src/database/migrations/`
- Schema changes managed through TypeORM CLI
- Unified migration strategy for all domains

### 4. Cross-Domain Relationships
```typescript
// Entities can reference across domains
@Entity('generated_images')
export class GeneratedImage {
  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user!: User; // Reference to core domain
  
  @ManyToOne(() => PromptTemplate)
  @JoinColumn({ name: 'template_id' })
  template!: PromptTemplate; // Reference to content domain
}
```

## Database Schema Design

### Current Implementation (47 Total Entities)

#### Core User Data (7 entities) ✅
- Complete user management system
- Authentication and security features
- GDPR compliance support
- Email verification workflow

#### Content Management (8 entities) ✅
- Template and category management
- Vector embeddings for AI search
- Usage analytics and versioning
- Generated image metadata

#### AI Agents System (9 entities) ✅
- Multi-provider AI model support
- Agent capability and configuration
- Interaction and learning data
- Session and context management

#### Other Domains (23 entities) ✅
- Subscription and billing management
- Analytics and metrics collection
- Notification system
- Security audit trails
- Storage management

## Benefits of Current Architecture

### 1. Simplified Operations
- Single database connection pool
- Unified backup and recovery
- Centralized monitoring and maintenance

### 2. Data Consistency
- ACID transactions across domains
- Foreign key constraints for referential integrity
- Unified schema evolution

### 3. Development Velocity
- No need for complex data synchronization
- Direct joins for complex queries
- Simplified testing with single database

### 4. Query Performance
- Native SQL joins across domains
- Single connection per request
- Optimized indexing strategies

---

**Migration Completed**: 2025-08-07 - Successfully migrated from microservice schema isolation to centralized entity management for improved operational simplicity and development velocity.
