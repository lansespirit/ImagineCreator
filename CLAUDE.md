# CLAUDE.md

This file provides essential guidance to Claude Code (claude.ai/code) when
working with code in this repository.

## Project Overview

ImagineCreator is an AI-driven intelligent image creation platform built with a
microservices architecture using Nx monorepo management. The platform uses
multiple specialized AI Agents to provide end-to-end image creation solutions.

## Essential Commands

### Quick Start

```bash
# Start all services (recommended)
npm run dev                     # All services + infrastructure
make dev                        # Alternative shorthand

# Start specific components
npm run dev:web                 # Web app only (http://localhost:3010)
npm run dev:backend             # Backend services only
npm run dev:services            # Docker infrastructure only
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
│   ├── web/                    # Next.js 15.4 main frontend
│   ├── admin/                  # Admin dashboard
│   └── ui/                     # UI component library
├── services/                   # Microservices (ports 8090-8095)
│   ├── api-gateway/           # Central entry point (8090)
│   ├── user-service/          # User management (8091)
│   ├── ai-agent-service/      # AI orchestration (8092)
│   ├── template-service/      # Template management (8093)
│   ├── generation-service/    # Image generation (8094)
│   └── analytics-service/     # Analytics and metrics (8095)
├── packages/                   # Shared libraries
│   ├── shared/                # Frontend + backend shared
│   ├── database/              # TypeORM entities & migrations
│   ├── server-shared/         # Backend-only shared
│   └── config/                # Configuration management
└── infrastructure/            # Docker, K8s, monitoring
```

### Technology Stack

- **Frontend**: Next.js 15.4 + React 19 + TypeScript 5.8.3 (strict mode)
- **Backend**: NestJS 11.1.3 + TypeORM 0.3.25 + PostgreSQL 17
- **Infrastructure**: Docker + Redis 8 + Kafka 7.8 + MinIO + Prometheus/Grafana
- **Monorepo**: Nx with intelligent caching and dependency analysis

## Core Development Standards

### 🧠 ULTRATHINK: Database & Types Architecture (2025-07-23 CRITICAL UPDATE)

**Deep Analytical Thinking Required for All Database/Types Development:**

#### **Problem Domain Analysis:**

- Monorepo architecture requires clear separation between database entities and
  shared types
- Circular dependencies cause build failures and architectural debt
- Testing frameworks must be decoupled from concrete database implementations
- 16 database entities must maintain single source of truth

#### **Requirements Clarification:**

- `@packages/database` = ONLY TypeORM entities with decorators (authoritative
  source)
- `@packages/shared` = ONLY types, enums, DTOs, interfaces (cross-package
  contracts)
- NO entity duplication across packages
- NO circular imports between packages

#### **Alternative Solution Evaluation:**

- ✅ **Chosen**: Separation with clear boundaries and generic testing utilities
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

### 📁 **MANDATORY Package Architecture Rules**

#### **`@packages/database` - Database Entity Layer (AUTHORITATIVE SOURCE)**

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

- Importing from `@packages/shared` (creates circular dependency)
- Creating DTO interfaces (belongs in shared)
- API endpoint definitions (belongs in services)

#### **`@packages/shared` - Types, DTOs & Interfaces (CROSS-PACKAGE CONTRACTS)**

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

- Importing from `@packages/database` (creates circular dependency)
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

// ❌ WRONG: Direct entity imports in shared package
import { User } from '@packages/database'; // FORBIDDEN - creates circular dependency
```

### 🚨 **CRITICAL Architecture Enforcement Rules**

1. **ZERO TOLERANCE for Circular Dependencies**
   - `packages/shared` CANNOT import from `packages/database`
   - Lint rules enforce this boundary
   - Build will fail if violated

2. **Entity Single Source of Truth**
   - ONLY `@packages/database` contains TypeORM entities
   - NO entity duplication in any other package
   - All services import entities from database package only

3. **Type-Safe Boundaries**
   - Use interfaces and DTOs for cross-package communication
   - Generic shapes for testing utilities
   - Enums in shared package for cross-service constants

4. **Testing Decoupling**
   - Test utilities use generic type parameters
   - Concrete entities injected at runtime
   - NO direct entity imports in testing utilities

### 🛡️ **Database Entity Compliance (16 Total Entities)**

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

1. **ONLY create entities in `@packages/database/src/entities/`**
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

3. **Export entity in `@packages/database/src/index.ts`**
4. **Create corresponding DTOs in `@packages/shared/src/interfaces/`**
5. **Add enums to `@packages/shared/src/types/enums.ts`**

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
import { User, UserSession } from '@imagine-creator/database';

// ✅ CORRECT: Service importing shared types
import { UserRole, CreateUserDto } from '@imagine-creator/shared';

// ❌ FORBIDDEN: Shared importing database (creates circular dependency)
// In shared package:
import { User } from '@imagine-creator/database'; // NEVER DO THIS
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

### 4. Testing Standards

- **MANDATORY `__tests__` directory structure** for all test files
- **Database test isolation**: Use `startTransaction()`/`rollbackTransaction()`
  pattern
- **Jest mock isolation patterns** - see
  [Testing Troubleshooting Guide](docs/testing-troubleshooting-guide.md)
- **Always run both `jest.clearAllMocks()` and `jest.resetAllMocks()`** in
  afterEach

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

- **Dependency boundaries** - apps can't import from services
- **Event-driven communication** - services communicate via Kafka
- **Monorepo best practices** - use Nx affected commands
- **Database architecture**: Single PostgreSQL@5442, enhanced with 16 entities,
  comprehensive user service
- **Package separation**: Database entities in `@packages/database`, types/DTOs
  in `@packages/shared`
- **NO circular dependencies**: Strict architectural boundaries enforced by lint
  rules

## Current Status (2025-07-23 Major Update)

### 🏗️ **Architectural Enhancements Completed**

✅ **Package Architecture Consolidation**: Eliminated duplicate entities,
resolved circular dependencies ✅ **Database Schema Enhancement**: 16
comprehensive entities implemented (75% functionality increase) ✅ **User
Service Enhancement**: Complete subscription, billing, security, and compliance
features ✅ **Testing Framework Decoupling**: Generic test utilities prevent
architectural violations

### 🚀 **Production Readiness Status**

✅ **Core Infrastructure**: Stable foundation with unified build toolchain ✅
**Database Layer**: 16 entities with business logic, security features, GDPR
compliance ✅ **Type System**: Comprehensive enums and DTOs for all
cross-service communication ✅ **Testing Infrastructure**: 300+ tests with
proper isolation and cleanup

### 📊 **Enhanced Entity Coverage**

- **User Management**: Enhanced user profiles, sessions, preferences (3
  entities)
- **Subscription & Billing**: Complete payment lifecycle management (5 entities)
- **Security & Compliance**: GDPR audit trails, security monitoring (3 entities)
- **Content Management**: Templates, categories, generation tracking (5
  entities)

### 🎯 **Development Ready Status**

✅ **TypeScript Strict Mode**: Full compliance across all packages ✅ **Circular
Dependency Resolution**: Clean package boundaries maintained ✅ **Comprehensive
Type Safety**: 500+ enum values, interfaces, and DTOs 🔄 **Next Phase**: API
endpoint implementation, service integration, frontend features

---

**Critical Architecture Achievement**: Successfully eliminated technical debt
while expanding functionality by 75% through careful separation of concerns and
strict architectural boundaries.
