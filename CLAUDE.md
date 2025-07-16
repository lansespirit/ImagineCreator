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