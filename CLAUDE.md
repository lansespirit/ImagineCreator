# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

ImagineCreator is an AI-driven intelligent image creation platform built with a microservices architecture. The platform uses multiple specialized AI Agents to provide end-to-end image creation solutions.

## Essential Commands

### Development
```bash
# Start all services (frontend + backend + infrastructure)
npm run dev

# Start specific components
npm run dev:frontend        # Frontend only (http://localhost:3010)
npm run dev:backend         # Backend services only
npm run dev:services        # Docker infrastructure only

# Install dependencies for all workspaces
npm run install:all
```

### Testing
```bash
# Run all tests
npm run test

# Run specific test suites
npm run test:frontend
npm run test:backend
npm run test:coverage       # Generate coverage report

# Run specific test types (backend services)
npm run test:e2e           # End-to-end tests
npm run test:watch         # Watch mode

# Run a single test file
npm run test -- path/to/test.spec.ts
```

### Code Quality
```bash
# Always run these before committing
npm run lint               # ESLint check
npm run format             # Prettier formatting
npm run type-check         # TypeScript validation
```

### Database Operations
```bash
# Run migrations
npm run db:migrate

# Seed database
npm run db:seed

# Reset database
npm run db:reset
```

## Architecture Overview

### Monorepo Structure
ImagineCreator follows a **monorepo** architecture pattern with npm workspaces for optimal code organization and dependency management:

```
ImagineCreator/
├── package.json                    # Root workspace configuration
├── tsconfig.json                   # Base TypeScript configuration
├── eslint.config.js                # Root ESLint configuration
├── .prettierrc.json                # Prettier formatting rules
├── frontend/                       # Next.js 15.4 frontend workspace
│   ├── package.json               # Frontend-specific dependencies
│   ├── tsconfig.json              # Frontend TypeScript config
│   └── src/
├── backend/                        # Backend services workspace
│   ├── shared/                     # Common shared utilities
│   │   ├── package.json           # Shared package configuration
│   │   └── src/
│   ├── api-gateway/               # API Gateway service (port 8090)
│   ├── user-service/              # User management (port 8091)
│   ├── ai-agent-service/          # AI orchestration (port 8092)
│   ├── template-service/          # Template management (port 8093)
│   └── generation-service/        # Image generation (port 8094)
└── infrastructure/                 # Docker and deployment configs
    └── docker/
```

### Monorepo Best Practices

#### **1. Workspace Configuration**
- **Root package.json** defines all workspaces via `"workspaces": ["frontend", "backend/*"]`
- **Centralized script management** - all main commands run from root using `npm run <script> --workspace=<workspace>`
- **Shared dependencies** managed at root level where possible
- **Individual dependencies** managed per workspace for service-specific needs

#### **2. TypeScript Project References**
- **Root tsconfig.json** provides base configuration for all projects
- **Project references** enable incremental compilation and cross-project type checking
- **Shared library access** via `@shared/*` path mapping across all backend services
- **Strict mode enabled** consistently across all TypeScript projects

#### **3. Path Mapping Standards**
All backend services use consistent path mappings:
```json
{
  "paths": {
    "@/*": ["src/*"],
    "@shared/*": ["../shared/src/*"]
  }
}
```

Frontend uses granular path mappings:
```json
{
  "paths": {
    "@/*": ["./src/*"],
    "@/components/*": ["./src/components/*"],
    "@/lib/*": ["./src/lib/*"],
    "@/hooks/*": ["./src/hooks/*"]
  }
}
```

#### **4. Dependency Management Rules**
- **No cross-contamination**: Frontend must never include backend dependencies
- **Shared dependencies**: Common packages like TypeScript, ESLint, Prettier managed at root
- **Service-specific dependencies**: Each service manages its own NestJS, database, and business logic dependencies
- **Version consistency**: All services use the same version of shared packages

#### **5. Build and Test Coordination**
- **Sequential builds**: Shared library builds first, then services
- **Parallel testing**: Services can run tests in parallel once dependencies are built
- **Workspace-aware commands**: All npm scripts properly target specific workspaces
- **Type checking**: Root-level type checking validates all projects together

### Microservices Structure
The backend consists of multiple services, each running on a specific port (+10 offset from standard ports):

- **API Gateway** (port 8090): Central entry point, handles routing and authentication
- **User Service** (port 8091): User management, authentication, authorization
- **AI Agent Service** (port 8092): Orchestrates AI agents for image creation
- **Template Service** (port 8093): Manages creation templates
- **Generation Service** (port 8094): Handles actual image generation

### Infrastructure Services
- **PostgreSQL** (port 5442): Main database v17 with pgvector 0.8 extension for semantic search
- **Redis** (port 6389): Caching and session management (v8)
- **Kafka** (port 9102): Message queue for async processing (v7.8 with KRaft mode - no Zookeeper)
- **MinIO** (ports 9010/9011): S3-compatible object storage for images
- **Prometheus** (port 9100) & **Grafana** (port 3011): Monitoring

### Frontend Architecture
- **Next.js 15.4** with App Router and React 19
- **TypeScript 5.8.3** with strict mode enabled
- **Zustand 5.0.6** for global state management
- **Socket.io 4.8.1** for real-time updates
- **React Hook Form 7.60.0 + Zod 4.0.5** for form handling and validation
- **Tailwind CSS 4.1.11** for styling
- **Component structure follows atomic design principles**

### Backend Architecture
- **NestJS 11.1.3** microservices framework with TypeScript 5.8.3
- **TypeORM 0.3.25** with PostgreSQL 17 support
- **Passport.js 0.7.0** for authentication (JWT + local strategies)
- **Class-validator 0.14.2** and **class-transformer 0.5.1** for validation
- **RxJS 7.8.2** for reactive programming
- **Each service runs independently with dedicated package.json**

### Key Design Patterns

1. **Event-Driven Architecture**: Services communicate via Kafka events
2. **Repository Pattern**: Data access layer abstraction
3. **Dependency Injection**: Used throughout NestJS services
4. **Feature-Based Structure**: Code organized by features, not layers

### Important Conventions

1. **TypeScript**: Strict mode is enabled (v5.8.3). Always use proper types, no `any` types
2. **Path Aliases**: Use `@/` for imports (e.g., `@/components`, `@/lib`)
3. **Error Handling**: Use custom error classes in `shared/exceptions`
4. **API Responses**: Follow standardized response format in `shared/interfaces`
5. **Environment Variables**: All config via `.env` files, never hardcode
6. **Test Structure**: Follow Jest `__tests__` directory convention for all test files

### Testing Best Practices

#### **Test Directory Structure (MANDATORY)**
All test files MUST be organized in `__tests__` directories following Jest best practices:

```
backend/service-name/
├── __tests__/
│   ├── unit/                    # Unit tests - isolated component testing
│   │   ├── service.spec.ts      # Service logic tests
│   │   └── controller.spec.ts   # Controller logic tests
│   ├── integration/             # Integration tests - service interactions
│   │   └── service.integration.spec.ts
│   ├── strategies/              # Authentication strategy tests
│   │   ├── jwt.strategy.spec.ts
│   │   └── local.strategy.spec.ts
│   └── e2e/                     # End-to-end tests - complete workflows
│       └── service.e2e-spec.ts
├── jest.config.json             # Unit/integration test config
└── jest.e2e.config.json         # E2E test config

frontend/
├── __tests__/
│   ├── components/              # Component tests
│   ├── pages/                   # Page tests
│   ├── hooks/                   # Custom hook tests
│   └── utils/                   # Utility function tests
├── jest.config.cjs              # Jest config (CommonJS for ES modules)
└── jest.setup.js                # Test environment setup
```

#### **Test Configuration Requirements**

**Backend Services:**
```json
// jest.config.json
{
  "preset": "ts-jest",
  "testEnvironment": "node",
  "testMatch": [
    "**/__tests__/**/*.spec.ts",
    "**/?(*.)+(spec|test).ts"
  ]
}
```

**Frontend (ES Modules):**
```javascript
// jest.config.cjs
const nextJest = require('next/jest')
// Configure for __tests__ directory structure
```

#### **Test Layer Responsibilities**

1. **Unit Tests**:
   - **Purpose**: Test individual components in isolation
   - **Characteristics**: Fast, no external dependencies, mocked services
   - **Examples**: Service methods, utility functions, individual components

2. **Integration Tests**:
   - **Purpose**: Test service interactions and database operations
   - **Characteristics**: Use test database, test real service interactions
   - **Examples**: Service + Repository + Database workflows

3. **E2E Tests**:
   - **Purpose**: Test complete user workflows end-to-end
   - **Characteristics**: Test real scenarios, use main infrastructure
   - **Examples**: Registration → Login → Profile Update workflows

#### **Anti-Patterns to Avoid**

❌ **DO NOT**:
- Place test files in `test/` directories (use `__tests__/` instead)
- Create overly complex test isolation (e.g., separate test databases for e2e)
- Mix different test types in same file
- Over-engineer test infrastructure
- Create redundant test coverage between layers

✅ **DO**:
- Follow the `__tests__/` directory convention
- Keep test layers focused on their specific responsibilities
- Use appropriate test doubles (mocks, stubs) for unit tests
- Write meaningful test descriptions
- Maintain test simplicity and readability

#### **Current Test Status**

**User Service (Reference Implementation)**:
- ✅ 56 Unit/Integration tests passing
- ✅ 17 E2E tests passing  
- ✅ Proper `__tests__` directory structure
- ✅ TypeScript strict mode compliance
- ✅ 79.62% test coverage

### Development Workflow

#### **Monorepo Command Patterns**
All development commands should be run from the root directory using workspace-aware npm scripts:

```bash
# ✅ CORRECT: Use workspace-aware commands from root
npm run dev                              # Start all services
npm run dev --workspace=frontend        # Start frontend only
npm run test --workspace=backend/user-service  # Test specific service
npm run build --workspace=backend/shared       # Build shared library first

# ❌ INCORRECT: Don't use cd commands
cd frontend && npm run dev               # Breaks monorepo workflow
cd backend/user-service && npm test     # Loses workspace context
```

#### **Dependency Installation Pattern**
```bash
# Install all workspace dependencies
npm install                              # Installs all workspace dependencies

# Add dependency to specific workspace
npm install express --workspace=backend/user-service
npm install @types/react --workspace=frontend

# Add shared dependency at root
npm install typescript --save-dev       # Available to all workspaces
```

#### **Build Order and Dependencies**
The monorepo enforces proper build order through workspace dependencies:

1. **Shared library** must build first (`backend/shared`)
2. **Backend services** can build in parallel (depend on shared)
3. **Frontend** builds independently
4. **Type checking** runs across all projects simultaneously

#### **Path Resolution Rules**
- **Backend services**: Use `@shared/*` for shared library imports
- **Frontend**: Use `@/*` for internal paths, never import from backend
- **Shared library**: Use `@/*` for internal paths only
- **No relative imports** between different workspaces

#### **Common Anti-Patterns to Avoid**
❌ **Don't**:
- Use `cd` commands in scripts or development workflow
- Install backend dependencies in frontend workspace
- Use relative imports between workspaces (`../../../shared/src/`)
- Run commands from individual service directories
- Skip TypeScript strict mode for any workspace
- Create circular dependencies between services

✅ **Do**:
- Use workspace-aware npm commands from root
- Maintain clear separation between frontend and backend dependencies
- Use path mappings for all imports (`@shared/*`, `@/*`)
- Follow the established build order
- Keep TypeScript strict mode enabled across all projects
- Use the shared library for common utilities and types

### Development Workflow

1. **Dependencies Installation**:
   ```bash
   npm run install:all  # Install all workspace dependencies
   ```

2. **Infrastructure services must be running before starting backend**:
   ```bash
   npm run dev:services  # Start Docker services first
   npm run dev:backend   # Then start backend
   ```

3. **Frontend development**:
   ```bash
   npm run dev:frontend              # Start frontend (http://localhost:3010)
   npm run dev:frontend -- --mock    # With mock data
   ```

4. **Full development environment**:
   ```bash
   npm run dev  # Start all services (frontend + backend + infrastructure)
   ```

5. **When modifying database schema**:
   - Update entity files
   - Generate migration: `npm run migration:generate`
   - Run migration: `npm run db:migrate`

### Project Structure

```
ImagineCreator/
├── frontend/                    # Next.js 15.4 + React 19 application
│   ├── src/
│   └── package.json            # Frontend dependencies
├── backend/                     # NestJS microservices
│   ├── api-gateway/            # Port 8090 - Central routing
│   ├── user-service/           # Port 8091 - User management
│   ├── ai-agent-service/       # Port 8092 - AI orchestration
│   ├── template-service/       # Port 8093 - Template management
│   ├── generation-service/     # Port 8094 - Image generation
│   └── shared/                 # Common interfaces and utilities
├── infrastructure/             # Docker services
│   └── docker/
└── package.json               # Workspace configuration
```

### Debugging Tips

- Backend services log to `backend/logs/`
- Use `DEBUG=*` environment variable for verbose logging
- Frontend uses React DevTools and Redux DevTools
- Check service health at `http://localhost:{service-port}/health`

### Common Pitfalls to Avoid

#### **1. Monorepo-Specific Issues**
- **Broken workspace paths**: Always use workspace-aware commands from root directory
- **Dependency conflicts**: Never install backend dependencies in frontend workspace
- **Build order violations**: Ensure shared library builds before dependent services
- **Path mapping errors**: Use `@shared/*` for shared imports, `@/*` for internal paths
- **TypeScript configuration drift**: Keep all tsconfig.json files consistent with root base config

#### **2. Service Dependencies Issues**
- **Port Configuration**: Don't use standard ports - all services use +10 offset
- **Service Dependencies**: Ensure Docker services are running before starting backend
- **Cross-service imports**: Use shared library instead of direct service-to-service imports
- **Environment variables**: All config via `.env` files, never hardcode values
- **Database migrations**: Run migrations before starting services that depend on DB schema

#### **3. Development Workflow Issues**
- **Workspace context loss**: Always run commands from root using `--workspace=` flag
- **Dependency installation**: Run `npm install` from root to install all workspace dependencies
- **Type checking**: Use `npm run type-check` to validate all projects together
- **Code quality**: Don't commit without running linting and formatting from root
- **ES Modules**: Frontend uses ES modules (`"type": "module"` in package.json)

#### **4. Build and Deployment Issues**
- **Build order**: Shared library must build first, then services can build in parallel
- **Output directories**: Each workspace has its own `dist/` directory
- **Asset handling**: Frontend assets and backend APIs are separate build outputs
- **Docker builds**: Use multi-stage builds that respect monorepo structure
- **Environment separation**: Different config for dev/test/prod environments

### Monorepo Troubleshooting Guide

#### **Common Error Patterns and Solutions**

**Error**: `Module not found: Can't resolve '@shared/...'`
**Solution**: 
1. Check that `@shared/*` path mapping exists in tsconfig.json
2. Ensure shared library is built: `npm run build --workspace=backend/shared`
3. Verify imports use correct path: `import { User } from '@shared/entities/user.entity';`

**Error**: `Command failed: npm run dev --workspace=...`
**Solution**:
1. Run `npm install` from root to install all workspace dependencies
2. Check that workspace name matches package.json "name" field
3. Verify script exists in target workspace's package.json

**Error**: `TypeScript compilation errors in strict mode`
**Solution**:
1. Never disable strict mode - fix the underlying type issues
2. Use definite assignment assertions (`!`) for framework-initialized properties
3. Use conditional spreading for optional properties: `...(prop && { prop })`
4. Ensure all function parameters and return values have explicit types

**Error**: `Cannot find module 'backend/shared'`
**Solution**:
1. Don't use direct filesystem imports between workspaces
2. Use the published shared package: `"@imagine-creator/shared": "file:../shared"`
3. Import via path mapping: `import { Entity } from '@shared/entities/entity';`

**Error**: `ENOENT: no such file or directory, open 'dist/...'`
**Solution**:
1. Build dependencies in correct order: shared library first
2. Run `npm run build --workspace=backend/shared` before building services
3. Check that output directory matches tsconfig.json "outDir" setting

### Common Pitfalls to Avoid

1. **Port Configuration**: Don't use standard ports - all services use +10 offset
2. **Service Dependencies**: Ensure Docker services are running before starting backend
3. **Dependency Management**: Run `npm run install:all` after pulling changes
4. **Type Safety**: Always check TypeScript errors with `npm run type-check`
5. **Code Quality**: Don't commit without running linting and formatting
6. **ES Modules**: Frontend uses ES modules (`"type": "module"` in package.json)
7. **Workspace Structure**: All backend services require complete directory structure with src/, tsconfig.json, and nest-cli.json

### Current Development Status

✅ **Completed Setup**:
- Frontend Next.js 15.4 + React 19 environment with all dependencies
- Backend NestJS 11.1.3 microservices architecture with 5 services
- Complete workspace configuration without warnings
- Docker infrastructure with PostgreSQL 17 and Redis 8
- TypeScript 5.8.3 strict mode configuration
- All backend services have basic structure and health endpoints

🔄 **Ready for Development**:
- Database migrations and entity definitions
- Authentication implementation
- API endpoint development
- Frontend UI components
- Service-to-service communication
- Image generation pipeline