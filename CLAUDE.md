# CLAUDE.md

This file provides essential guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

ImagineCreator is an AI-driven intelligent image creation platform built with a microservices architecture using Nx monorepo management. The platform uses multiple specialized AI Agents to provide end-to-end image creation solutions.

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

### 1. TypeScript Strict Mode (MANDATORY)
- **Always enabled** across all projects
- **Never use `any` types** - use proper type definitions
- **Required type annotations** for all function parameters and return values

### 2. Environment Variables (SECURITY CRITICAL)
- **NEVER use direct `process.env` access** - causes TypeScript strict mode errors
- **MUST use type-safe configuration system** - see [Environment Variables Guide](docs/dev-guides/environment-variables-best-practices.md)
- **NO hardcoded secrets or defaults** - services fail fast on missing required vars

### 3. Database Management (CRITICAL)
- **Single PostgreSQL instance** (localhost:5442) with business/test database separation
- **NEVER direct database access** - use centralized connection management via packages
- **Test isolation**: Use `DatabaseTestManager.getInstance()` for transaction-based isolation
- **Type-safe entities**: All database operations through `@imagine-creator/database` package

### 4. Testing Standards
- **MANDATORY `__tests__` directory structure** for all test files
- **Database test isolation**: Use `startTransaction()`/`rollbackTransaction()` pattern
- **Jest mock isolation patterns** - see [Testing Troubleshooting Guide](docs/testing-troubleshooting-guide.md)
- **Always run both `jest.clearAllMocks()` and `jest.resetAllMocks()`** in afterEach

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
- **[Documentation Overview](docs/README.md)** - Streamlined master documentation index
- **[Quick Start](docs/quick-start/README.md)** - 5-minute setup guide
- **[System Architecture](docs/architecture/system-overview.md)** - Complete technical reference  
- **[Development Setup](docs/development/setup.md)** - Environment configuration
- **[Testing Guide](docs/testing/README.md)** - Comprehensive testing strategy

### API Documentation
- **[API Reference](docs/api-reference/README.md)** - All microservice APIs
- **[Analytics API](docs/api-reference/analytics.md)** - Metrics and monitoring

### Best Practices
- **[TypeScript Guide](docs/best-practices/typescript.md)** - Strict mode compliance
- **[NestJS Guide](docs/best-practices/nestjs.md)** - Backend service patterns
- **[Next.js Guide](docs/best-practices/nextjs.md)** - Frontend development
- **[Testing Practices](docs/testing/README.md)** - Quality assurance

### Technical References
- **[Technology Stack](docs/architecture/tech-stack.md)** - Version matrix and compatibility
- **[Port Configuration](docs/architecture/ports.md)** - Service port mappings and security
- **[Environment Variables](docs/development/environment-variables-best-practices.md)** - Type-safe configuration
- **[Development Progress](docs/development-plan-and-progress.md)** - Current status

### Specialized Features
- **[AI Agent System](docs/specialized/ag-ui-guide/README.md)** - Complete AI integration guide
- **[Analytics System](docs/features/analytics/README.md)** - Metrics implementation

### Navigation Resources
- **[Documentation Standards](docs/resources/documentation-standards.md)** - Naming conventions and organization
- **[Cross-References](docs/resources/cross-references.md)** - Quick navigation guide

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
- **Database architecture**: Single PostgreSQL@5442, 3 direct-access services (user/template/generation), transaction-based test isolation

## Current Status

✅ **Production Ready**: Core infrastructure, shared libraries, testing framework
✅ **Development Ready**: All 11 projects configured, 324 tests passing (85% completion)
🔄 **Next Phase**: Feature development, service-to-service communication, UI library

---

**Remember**: This is a high-level guide. Consult the detailed documentation links above for specific implementation details and troubleshooting.