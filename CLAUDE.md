# CLAUDE.md

This file provides essential guidance to Claude Code (claude.ai/code) when
working with code in this repository.

## Project Overview

ImagineCreator is an AI-driven intelligent image creation platform built with a
modular monolithic architecture using Nx monorepo management. The platform 
consolidates all backend functionality into a single, scalable backend application
with specialized modules for different business domains.

## Essential Commands

### Quick Start

```bash
# Start development environment (recommended)
npm run dev                     # Backend + web + infrastructure
make dev                        # Alternative shorthand

# Start specific components
npm run dev:web                 # Web app only (http://localhost:3010)
npm run dev:backend             # Backend application only (http://localhost:8090)
npm run dev:services            # Infrastructure services only (PostgreSQL, Redis, MinIO)
```

### Production Deployment

```bash
# Build and deploy production environment
npm run docker:build           # Build Docker image
npm run docker:prod             # Start production services
npm run docker:prod:stop        # Stop production services
```

### Code Quality (Always run before committing)

```bash
npm run lint && npm run format && npm run type-check
# OR
make lint && make format && make type-check
```

### Testing

```bash
npm run test                    # All tests
npm run affected:test           # Only affected projects
make test                       # Alternative
```

## Architecture Overview

### Nx Monorepo Structure

```
ImagineCreator/
├── apps/                       # User-facing applications
│   ├── web/                    # Next.js 15.4 main frontend (http://localhost:3010)
│   ├── admin/                  # Admin dashboard
│   └── ui/                     # UI component library
├── backend/                    # Monolithic backend application (port 8090)
│   ├── src/
│   │   ├── modules/           # Business domain modules
│   │   │   ├── users/         # User management & authentication
│   │   │   ├── templates/     # Template management
│   │   │   ├── generation/    # Image generation
│   │   │   ├── ai-agents/     # AI orchestration
│   │   │   ├── analytics/     # Analytics and metrics
│   │   │   └── notifications/ # Cross-module notifications
│   │   ├── api-gateway/       # Centralized API routing
│   │   ├── common/            # Shared utilities and components
│   │   ├── shared/            # Cross-module interfaces
│   │   └── database/          # Database layer (集中式Entity架构)
│   │       ├── entities/      # 📋 按业务领域分组的Entity定义
│   │       │   ├── core/          # 用户核心数据
│   │       │   ├── content/       # 内容管理
│   │       │   ├── ai-agents/     # AI代理系统
│   │       │   ├── generation/    # 图片生成
│   │       │   ├── analytics/     # 分析统计
│   │       │   ├── subscription/  # 订阅计费
│   │       │   ├── notification/  # 通知系统
│   │       │   ├── security/      # 安全审计
│   │       │   └── storage/       # 存储管理
│   │       ├── migrations/    # 数据库迁移文件
│   │       └── seeds/         # 种子数据和工厂
├── infrastructure/             # Docker and deployment configurations
│   └── docker/                # PostgreSQL, Redis, MinIO services
└── scripts/                   # Build and deployment scripts
```

### Technology Stack

- **Frontend**: Next.js 15.4 + React 19 + TypeScript 5.8.3 (strict mode)
- **Backend**: NestJS 11.1.3 + TypeORM 0.3.25 + PostgreSQL 17
- **Infrastructure**: Docker + Redis 8 + MinIO (Kafka removed)
- **Monorepo**: Nx with intelligent caching and dependency analysis

## Core Development Standards

### 🧠 ULTRATHINK: Database & Types Architecture (2025-08-01 CRITICAL UPDATE)

**Deep Analytical Thinking Required for All Database/Types Development:**

#### **Problem Domain Analysis:**

- Microservices architecture requires **complete data isolation** between services
- Cross-service foreign keys violate microservice independence principles
- TypeScript strict mode errors were previously undetected due to inadequate testing
- Schema isolation is essential for independent service deployment and testing

#### **Requirements Clarification:**

- `backend/src/database/entities/` = ONLY TypeORM entities with decorators (authoritative source)
- `backend/src/common/` = ONLY types, enums, DTOs, interfaces (cross-module contracts)
- **NO cross-service foreign keys or entity relationships**
- **Each service operates on its own database schema**
- NO entity duplication across modules
- NO circular imports between modules

#### **Alternative Solution Evaluation:**

- ✅ **Chosen**: Schema isolation with microservice independence
- ✅ **Validated**: User service operates on `user_service` schema exclusively
- ❌ **Rejected**: Shared database with cross-service foreign keys
- ❌ **Rejected**: Direct entity imports causing circular dependencies

#### **Microservice Data Independence Principles:**

- **Schema-per-Service**: Each microservice has its own PostgreSQL schema
- **No Cross-Service FK**: Services reference other services by ID only (string/UUID)
- **Event-Driven Communication**: Services communicate via Kafka events, not database joins
- **Service Autonomy**: Each service can be deployed, scaled, and tested independently
- ❌ **Rejected**: Co-location (causes circular dependencies)
- ❌ **Rejected**: Direct entity imports in shared (breaks architecture)

#### **Potential Edge Cases:**

- New developers accidentally creating entities in wrong package
- Testing utilities importing concrete entities causing circular deps
- Services not properly configuring generic test framework
- Import statements bypassing package boundaries

#### **Long-term Maintenance Implications:**

- Clear architectural rules prevent technical debt accumulation
- Proper boundaries enable independent package versioning
- Generic testing framework supports all services without coupling
- Single entity source prevents sync issues

### 📁 **MANDATORY Module Architecture Rules**

#### **`backend/src/database/entities/` - Database Entity Layer (AUTHORITATIVE SOURCE)**

**✅ ALLOWED:**

```typescript
// TypeORM entities with full decorators and business logic
@Entity('users')
@Index(['email'], { unique: true })
@Index(['status', 'emailVerified'])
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

**❌ FORBIDDEN:**

- Importing from `backend/src/common/` (creates circular dependency)
- Creating DTO interfaces (belongs in common)
- API endpoint definitions (belongs in modules)

#### **`backend/src/common/` - Types, DTOs & Interfaces (CROSS-MODULE CONTRACTS)**

**✅ ALLOWED:**

```typescript
// Enums and types for cross-service communication
export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
  MODERATOR = 'MODERATOR',
}

// API contract interfaces
export interface CreateUserDto {
  email: string;
  firstName: string;
  lastName: string;
}

// Testing utilities with generic shapes (NO concrete entity imports)
interface UserEntityShape {
  id?: string;
  email?: string;
  role?: UserRole;
}
```

**❌ FORBIDDEN:**

- Importing from `backend/src/database/entities/` (creates circular dependency)
- TypeORM entities or decorators (belongs in database)
- Concrete entity implementations (use shapes/interfaces)

#### **🧪 Testing Framework Architecture**

**MANDATORY: Decoupled Generic Testing**

```typescript
// ✅ CORRECT: Generic entity injection
const dbManager = DatabaseTestManager.getInstance();
dbManager.setEntities([User, UserSession, Category]); // Inject concrete entities
const module = await dbManager.initialize(config);

// ✅ CORRECT: Shape-based test data
interface UserEntityShape {
  email?: string;
  firstName?: string;
}
static createUserData(overrides: Partial<UserEntityShape> = {}): Partial<UserEntityShape>

// ❌ WRONG: Direct entity imports in common module
import { User } from 'backend/src/database/entities'; // FORBIDDEN - creates circular dependency
```

### 🚨 **CRITICAL Architecture Enforcement Rules**

1. **ZERO TOLERANCE for Circular Dependencies**
   - `backend/src/common/` CANNOT import from `backend/src/database/entities/`
   - Lint rules enforce this boundary
   - Build will fail if violated

2. **Entity Single Source of Truth**
   - ONLY `backend/src/database/entities/` contains TypeORM entities
   - NO entity duplication in any other module
   - All services import entities from database module only

3. **Type-Safe Boundaries**
   - Use interfaces and DTOs for cross-module communication
   - Generic shapes for testing utilities
   - Enums in common module for cross-service constants

4. **Testing Decoupling**
   - Test utilities use generic type parameters
   - Concrete entities injected at runtime
   - NO direct entity imports in testing utilities

5. **Database Management Restrictions (CRITICAL)**
   - **FORBIDDEN**: Direct database script writing or schema manipulation
   - **MANDATORY**: Use TypeORM migrations ONLY for schema changes
   - **REQUIRED**: All database operations through service-specific data-source configurations
   - **PROHIBITED**: Manual SQL scripts, direct psql commands, or schema reorganization scripts
   - **ENFORCED**: Database changes must follow TypeORM migration workflow

### 🛡️ **Database Entity Compliance (47 Total Entities)**

All database entities follow these strict patterns:

**Enhanced User Management:**

- `User` - Enhanced with security, 2FA, GDPR compliance
- `UserSession` - Advanced session tracking with device fingerprinting
- `UserPreferences` - User personalization and notification settings

**Subscription & Billing:**

- `UserMembership` - Membership tier lifecycle management
- `UserSubscription` - Payment provider integration (Stripe/PayPal)
- `PaymentMethod` - Secure payment method storage
- `Invoice` - Comprehensive billing and invoice tracking
- `UsageMetrics` - Resource consumption and quota management

**Security & Compliance:**

- `EmailVerification` - Secure email verification workflow
- `AuditLog` - GDPR compliance audit trail
- `SecurityAuditEvent` - Security monitoring and threat detection

**Content Management:**

- `Category` - Template categorization
- `PromptTemplate` - AI prompt templates with vector embeddings
- `PromptEmbedding` - Vector search capabilities
- `GenerationTask` - Image generation task management
- `GeneratedImage` - Generated image metadata and storage

### 🔨 **Database Development Workflow**

#### **When Adding New Entities:**

1. **ONLY create entities in `backend/src/database/entities/`**
2. **Use TypeScript strict mode compliant decorators:**

   ```typescript
   // ✅ CORRECT: Class-level indexing
   @Entity('table_name')
   @Index(['field1', 'field2'])
   @Index(['field3'], { unique: true })
   export class EntityName {
     @Column()
     field1!: string;
   }

   // ❌ WRONG: Property-level indexing (causes strict mode errors)
   @Column()
   @Index()  // This breaks in strict mode
   field1!: string;
   ```

3. **Export entity in `backend/src/database/entities/index.ts`**
4. **Create corresponding DTOs in `backend/src/common/interfaces/`**
5. **Add enums to `backend/src/common/types/enums.ts`**

#### **When Creating Tests:**

```typescript
// ✅ CORRECT: Service-level entity injection
beforeAll(async () => {
  const dbManager = DatabaseTestManager.getInstance();
  dbManager.setEntities([User, UserSession, Category /* all entities */]);
  await dbManager.initialize();
});

// ✅ CORRECT: Generic test utilities
const testUser = TestDataFactory.createUserData({
  email: 'test@example.com',
  role: UserRole.USER,
});
```

#### **Import Patterns:**

```typescript
// ✅ CORRECT: Service importing database entities
import { User, UserSession } from '../database/entities';

// ✅ CORRECT: Service importing common types
import { UserRole, CreateUserDto } from '../common';

// ❌ FORBIDDEN: Common importing database (creates circular dependency)
// In common module:
import { User } from '../database/entities'; // NEVER DO THIS
```

### 1. TypeScript Strict Mode (MANDATORY)

- **Always enabled** across all projects
- **Never use `any` types** - use proper type definitions
- **Required type annotations** for all function parameters and return values

### 2. Environment Variables (SECURITY CRITICAL)

- **NEVER use direct `process.env` access** - causes TypeScript strict mode
  errors
- **MUST use type-safe configuration system** - see
  [Environment Variables Guide](docs/dev-guides/environment-variables-best-practices.md)
- **NO hardcoded secrets or defaults** - services fail fast on missing required
  vars

### 3. Database Management (CRITICAL)

- **Single PostgreSQL instance** (localhost:5442) with business/test database
  separation
- **NEVER direct database access** - use centralized connection management via
  packages
- **Test isolation**: Use `DatabaseTestManager.getInstance()` for
  transaction-based isolation
- **Type-safe entities**: All database operations through
  `@imagine-creator/database` package

### 4. Testing Standards (2025-08-01 NestJS Best Practices Update)

- **MANDATORY NestJS Testing Module** - Use `@nestjs/testing` for all service tests
- **Test file placement**: 
  - Unit/Integration tests: `.spec.ts` files alongside source files in `src/` directory
  - End-to-end tests: `.e2e-spec.ts` files in `__tests__/` directory
- **Proper dependency injection**: Mock all dependencies using NestJS testing utilities
- **TypeScript strict mode compliance**: All tests must pass TypeScript compilation
- **Schema isolation testing**: Each service tests against its own database schema
- **Integration testing**: Use `supertest` for HTTP endpoint testing
- **Coverage requirements**: Minimum 80% coverage for service and controller layers

### 5. Build System

- **Webpack-only architecture** - NO rollup configurations
- **Nx executors**: Use `@nx/js:tsc` for NestJS, `@nx/next:build` for Next.js
- **Dependency boundaries** enforced via Nx project tags

## Development Workflow

### Standard Process

1. **Pull latest changes**: `git pull`
2. **Install dependencies**: `npm install` (from root only)
3. **Start infrastructure**: `npm run dev:services`
4. **Start development**: `npm run dev`
5. **Before committing**: `npm run lint && npm run format && npm run type-check`

### Nx Commands

```bash
nx show projects                # List all projects
nx dep-graph                    # Visualize dependencies
nx affected:build               # Build only affected projects
nx reset                        # Clear Nx cache
```

## Documentation Index

### Core Guides

- **[Documentation Overview](docs/README.md)** - Streamlined master
  documentation index
- **[Quick Start](docs/quick-start/README.md)** - 5-minute setup guide
- **[System Architecture](docs/architecture/system-overview.md)** - Complete
  technical reference
- **[Development Setup](docs/development/setup.md)** - Environment configuration
- **[Testing Guide](docs/testing/README.md)** - Comprehensive testing strategy

### API Documentation

- **[API Reference](docs/api-reference/README.md)** - All microservice APIs
- **[Analytics API](docs/api-reference/analytics.md)** - Metrics and monitoring

### Best Practices

- **[TypeScript Guide](docs/best-practices/typescript.md)** - Strict mode
  compliance
- **[NestJS Guide](docs/best-practices/nestjs.md)** - Backend service patterns
- **[Next.js Guide](docs/best-practices/nextjs.md)** - Frontend development
- **[Testing Practices](docs/testing/README.md)** - Quality assurance

### Technical References

- **[Technology Stack](docs/architecture/tech-stack.md)** - Version matrix and
  compatibility
- **[Port Configuration](docs/architecture/ports.md)** - Service port mappings
  and security
- **[Environment Variables](docs/development/environment-variables-best-practices.md)** -
  Type-safe configuration
- **[Development Progress](docs/development-plan-and-progress.md)** - Current
  status

### Specialized Features

- **[AI Agent System](docs/specialized/ag-ui-guide/README.md)** - Complete AI
  integration guide
- **[Analytics System](docs/features/analytics/README.md)** - Metrics
  implementation

### Navigation Resources

- **[Documentation Standards](docs/resources/documentation-standards.md)** -
  Naming conventions and organization
- **[Cross-References](docs/resources/cross-references.md)** - Quick navigation
  guide

## Critical Rules (NON-NEGOTIABLE)

### Security

- **NO secrets in code** - use environment variables with validation
- **Type-safe configuration** - mandatory for all services
- **Fail fast** - services refuse to start with invalid config

### Code Quality

- **TypeScript strict mode** - never disable, fix the underlying issues
- **Proper imports** - use `@imagine-creator/*` for shared packages
- **Test isolation** - fresh mocks for each test, proper cleanup

### Architecture

- **Schema isolation**: Each microservice uses independent database schema
- **No cross-service foreign keys**: Services reference other services by ID only
- **Event-driven communication**: Services communicate via Kafka, not database joins
- **Monorepo best practices**: Use Nx affected commands
- **Database architecture**: PostgreSQL@5442 with schema-per-service isolation
- **Module separation**: Database entities in `backend/src/database/entities/`, types/DTOs in `backend/src/common/`
- **NO circular dependencies**: Strict architectural boundaries enforced by lint rules
- **TypeScript strict mode**: All code must pass strict compilation without errors

## Current Status (2025-08-01 Microservice Architecture Update)

### 🏗️ **Architectural Enhancements Completed**

✅ **Microservice Data Isolation**: Implemented schema-per-service architecture
✅ **Entity Import Fixes**: Resolved 19 entity files with incorrect import paths
✅ **Database Schema Enhancement**: 13 comprehensive entities for user service
✅ **Testing Architecture Overhaul**: Migrated from direct DB tests to NestJS Testing standards
✅ **TypeScript Strict Compliance**: Fixed critical compilation errors in entity files

### 🚀 **Production Readiness Status**

✅ **Schema Isolation**: Each service operates on independent database schema
✅ **Database Layer**: Complete entity architecture with 47 entities across all business domains
✅ **Type System**: Comprehensive enums and DTOs with no circular dependencies
✅ **Testing Infrastructure**: NestJS-compliant tests with proper dependency injection

### 📊 **Validated Microservice Implementation**

- **User Service Schema**: `user_service` with 13 isolated tables
- **Authentication System**: Complete password management, MFA, session handling
- **Subscription & Billing**: Stripe/PayPal integration, invoice management
- **Security & Compliance**: Audit trails, security events, GDPR compliance
- **Schema Independence**: No foreign keys crossing service boundaries

### 🎯 **Development Ready Status**

✅ **TypeScript Strict Mode**: Full compliance across all packages
✅ **Schema Isolation Validated**: User service operates independently
✅ **NestJS Testing Standards**: Proper test architecture implemented
✅ **Entity Import Resolution**: All circular dependencies eliminated
🔄 **Next Phase**: Extend schema isolation to remaining 5 microservices

---

**Critical Architecture Achievement**: Successfully implemented true microservice data isolation with schema-per-service pattern, eliminating cross-service dependencies while maintaining data integrity and service autonomy.
