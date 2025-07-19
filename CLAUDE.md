# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with
code in this repository.

## Project Overview

ImagineCreator is an AI-driven intelligent image creation platform built with a
microservices architecture. The platform uses multiple specialized AI Agents to
provide end-to-end image creation solutions.

## Essential Commands

### Development

```bash
# Start all services (frontend + backend + infrastructure)
npm run dev

# Start specific components
npm run dev:web                 # Web app only (http://localhost:3010)
npm run dev:backend             # Backend services only
npm run dev:services            # Docker infrastructure only

# Alternative using Makefile
make dev                        # Start all services
make dev-web                    # Web app only
make dev-services               # Backend services only
make dev-infra                  # Infrastructure only
```

### Testing

```bash
# Run all tests
npm run test

# Run specific test suites
npm run test:web               # Frontend tests
npm run test:services          # Backend service tests
npm run test:packages          # Shared package tests
npm run test:coverage          # Generate coverage report

# Run tests for affected projects only
npm run affected:test

# Alternative using Makefile
make test                      # Run all tests
make test-web                  # Frontend tests only
make test-services             # Backend tests only
make test-coverage             # With coverage
```

### Code Quality

```bash
# Always run these before committing
npm run lint                   # ESLint check
npm run lint:fix               # Auto-fix issues
npm run format                 # Prettier formatting
npm run type-check             # TypeScript validation

# Alternative using Makefile
make lint                      # Run linting
make lint-fix                  # Auto-fix linting issues
make format                    # Format code
make type-check                # TypeScript check
```

### Database Operations

```bash
# Run migrations
npm run db:migrate

# Seed database
npm run db:seed

# Reset database
npm run db:reset

# Alternative using Makefile
make db-migrate               # Run migrations
make db-seed                 # Seed database
```

### Build and Deploy

```bash
# Build all projects
npm run build

# Build specific targets
npm run build:web             # Web application only
npm run build:services        # Backend services only
npm run build:packages        # Shared packages only

# Build only affected projects
npm run affected:build

# Alternative using Makefile
make build                    # Build all
make build-web               # Web only
make build-services          # Services only
```

### Nx-specific Commands

```bash
# Show project dependency graph
npm run graph

# Show project information
nx show projects

# Run commands for affected projects only
npm run affected:build
npm run affected:test
npm run affected:lint

# Clean build artifacts
npm run clean

# Alternative using Makefile
make graph                   # Show dependency graph
make clean                   # Clean build artifacts
make status                  # Show project status
```

## Architecture Overview

### Nx-powered Monorepo Structure

ImagineCreator uses **Nx** as the monorepo management tool, providing
intelligent build caching, dependency graph analysis, and affected project
detection:

```
ImagineCreator/
├── apps/                           # 应用层 - 面向用户的应用
│   ├── web/                        # Next.js 15.4 主前端应用
│   │   ├── src/                    # 源代码
│   │   ├── __tests__/              # 测试文件
│   │   ├── project.json            # Nx项目配置
│   │   └── package.json            # 项目依赖
│   ├── admin/                      # 管理后台应用 (待创建)
│   └── ui/                         # UI组件库 (待创建)
├── services/                       # 微服务层 - 业务逻辑服务
│   ├── api-gateway/               # API网关 (port 8090)
│   ├── user-service/              # 用户管理 (port 8091)
│   ├── ai-agent-service/          # AI Agent编排 (port 8092)
│   ├── template-service/          # 模板管理 (port 8093)
│   └── generation-service/        # 图像生成 (port 8094)
├── packages/                      # 共享包 - 可复用代码
│   ├── shared/                    # 前后端共享
│   │   ├── types/                 # TypeScript类型定义
│   │   ├── validation/            # Zod验证Schema
│   │   ├── constants/             # 常量和枚举
│   │   ├── utils/                 # 工具函数
│   │   ├── api/                   # API接口定义
│   │   └── events/                # 事件定义
│   ├── database/                  # 数据库相关 (仅后端)
│   │   ├── entities/              # TypeORM实体
│   │   ├── repositories/          # 数据访问层
│   │   ├── migrations/            # 数据库迁移
│   │   └── seeds/                 # 数据种子
│   ├── server-shared/             # 服务端共享 (仅后端)
│   │   ├── middleware/            # 中间件
│   │   ├── decorators/            # 装饰器
│   │   ├── guards/                # 守卫
│   │   └── interceptors/          # 拦截器
│   └── config/                    # 配置管理
├── tools/                         # 构建工具和脚本
├── infrastructure/                # 基础设施即代码
│   ├── docker/                    # Docker配置
│   ├── k8s/                       # Kubernetes配置
│   └── monitoring/                # 监控配置
├── docs/                          # 项目文档
├── nx.json                        # Nx工作空间配置
├── tsconfig.base.json            # 基础TypeScript配置
├── jest.preset.js                # Jest预设配置
└── Makefile                      # 便捷命令
```

### Nx Monorepo的核心优势

#### **1. 智能缓存和增量构建**

- **本地缓存**: 避免重复构建未更改的项目
- **远程缓存**: 团队共享构建结果
- **增量构建**: 只构建受影响的项目

#### **2. 依赖图和影响分析**

- **可视化依赖**: `npm run graph` 显示项目依赖关系
- **影响分析**: `npm run affected:build` 只构建受影响的项目
- **智能测试**: 只测试相关的项目

#### **3. 统一的工具链**

- **代码生成**: 使用Nx generators创建新项目
- **一致的配置**: 统一的ESLint、Prettier、TypeScript配置
- **插件生态**: 支持React、Next.js、NestJS等框架

#### **4. 项目标签和约束**

```json
// 项目标签示例
{
  "apps/web": ["scope:frontend", "type:app"],
  "services/user-service": ["scope:backend", "type:service"],
  "packages/shared": ["scope:shared", "type:lib"]
}
```

### 依赖关系规则

| 项目类型                   | 允许依赖                                                                                                            | 说明                             |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| **apps/web**               | `@imagine-creator/shared`, `@imagine-creator/ui`                                                                    | 前端应用只能使用共享代码和UI组件 |
| **apps/admin**             | `@imagine-creator/shared`, `@imagine-creator/ui`                                                                    | 管理后台同样只能使用前端相关包   |
| **services/\*/**           | `@imagine-creator/shared`, `@imagine-creator/database`, `@imagine-creator/server-shared`, `@imagine-creator/config` | 微服务可以使用所有后端相关包     |
| **packages/shared**        | 无外部依赖                                                                                                          | 作为基础包，不依赖其他项目包     |
| **packages/database**      | `@imagine-creator/shared`, `@imagine-creator/config`                                                                | 数据库包可以使用共享类型和配置   |
| **packages/server-shared** | `@imagine-creator/shared`                                                                                           | 服务端共享包可以使用基础共享包   |

### Microservices Structure

The backend consists of multiple services, each running on a specific port (+10
offset from standard ports):

- **API Gateway** (port 8090): Central entry point, handles routing and
  authentication
- **User Service** (port 8091): User management, authentication, authorization
- **AI Agent Service** (port 8092): Orchestrates AI agents for image creation
- **Template Service** (port 8093): Manages creation templates
- **Generation Service** (port 8094): Handles actual image generation

### Infrastructure Services

- **PostgreSQL** (port 5442): Main database v17 with pgvector 0.8 extension for
  semantic search
- **Redis** (port 6389): Caching and session management (v8)
- **Kafka** (port 9102): Message queue for async processing (v7.8 with KRaft
  mode - no Zookeeper)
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

1. **TypeScript**: Strict mode is enabled (v5.8.3). Always use proper types, no
   `any` types
2. **Path Aliases**: Use `@/` for imports (e.g., `@/components`, `@/lib`)
3. **Error Handling**: Use custom error classes in `shared/exceptions`
4. **API Responses**: Follow standardized response format in `shared/interfaces`
5. **Environment Variables**: **MANDATORY** Type-safe configuration system (see
   detailed rules below)
6. **Test Structure**: Follow Jest `__tests__` directory convention for all test
   files

## Environment Variables Configuration Rules (MANDATORY)

Based on comprehensive analysis and resolution of recurring TypeScript strict
mode issues and security vulnerabilities, the following environment variable
management rules are **NON-NEGOTIABLE** for all services:

### **Core Principles**

#### **1. NEVER Use Direct `process.env` Access**

❌ **PROHIBITED PATTERNS (will cause TypeScript strict mode errors):**

```typescript
const port = parseInt(process.env['PORT'] || '8090', 10);
const secret = process.env['JWT_SECRET'] || 'unsafe-default';
const dbHost = process.env.DB_HOST; // TypeScript TS4111 error
```

✅ **REQUIRED PATTERN:**

```typescript
@Injectable()
export class MyService {
  constructor(
    @InjectConfig(CONFIG_TOKENS.MY_SERVICE)
    private readonly config: TypeSafeConfigService<MyServiceEnv>
  ) {}

  getPort(): number {
    return this.config.get('PORT'); // Type-safe + validated
  }
}
```

#### **2. Fail Fast on Missing Required Variables**

Services MUST fail to start if required environment variables are missing:

```typescript
async function bootstrap() {
  try {
    // Validate environment at startup - MANDATORY
    EnvironmentValidator.validate(
      ServiceEnvSchema,
      process.env,
      'service-name'
    );
    const app = await NestFactory.create(AppModule);
    // Continue only if validation passes
  } catch (error) {
    console.error('❌ Environment validation failed');
    process.exit(1); // Fail fast - NEVER start with invalid config
  }
}
```

#### **3. NO Hardcoded Secrets or Unsafe Defaults**

❌ **SECURITY VIOLATION (found in production code):**

```typescript
JWT_SECRET: process.env['JWT_SECRET'] || 'your-secret-key-here';
JWT_SECRET: process.env['JWT_SECRET'] || 'your-super-secret-jwt-key';
```

✅ **SECURE PATTERN:**

```typescript
const JwtConfigSchema = z.object({
  JWT_SECRET: z.string().min(32), // No default - MUST be provided
});
```

### **Standard Variable Names (Fixed Inconsistencies)**

After analysis of all services, these are the **standardized** variable names:

#### **Database Configuration**

```bash
DB_HOST=localhost              # Database host
DB_PORT=5442                   # Database port
DB_USERNAME=imagine_user       # ✅ STANDARDIZED (not DB_USER)
DB_PASSWORD=secure_password    # Database password
DB_NAME=imagine_db            # Database name
```

#### **Service Configuration**

```bash
NODE_ENV=development|testing|production|staging
PORT=8090                     # Service-specific port
SERVICE_NAME=my-service       # Service identifier
LOG_LEVEL=info|debug|warn|error|verbose
```

#### **JWT Configuration**

```bash
JWT_SECRET=your-32-plus-character-secret-key-here    # NO DEFAULT
JWT_REFRESH_SECRET=your-32-plus-character-refresh-secret  # NO DEFAULT
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
```

### **Implementation Requirements**

#### **Service Schema Definition**

Every service MUST define its environment schema:

```typescript
// services/my-service/src/config/env.schema.ts
export const MyServiceEnvSchema = BaseConfigSchema.merge(DatabaseConfigSchema) // If database needed
  .merge(AuthConfigSchema) // If JWT needed
  .extend({
    SERVICE_NAME: z.literal('my-service'),
    PORT: z.coerce.number().default(8095),
  });

export type MyServiceEnv = z.infer<typeof MyServiceEnvSchema>;
```

#### **App Module Configuration**

Replace direct ConfigModule usage:

```typescript
@Module({
  imports: [
    TypeSafeConfigModule.forService('my-service', MyServiceEnvSchema),
    // Database configuration MUST use type-safe config
    TypeOrmModule.forRootAsync({
      inject: [CONFIG_TOKENS.MY_SERVICE],
      useFactory: (config: TypeSafeConfigService<MyServiceEnv>) => ({
        type: 'postgres',
        host: config.get('DB_HOST'),
        username: config.get('DB_USERNAME'), // ✅ Standardized name
        password: config.get('DB_PASSWORD'),
        // ...
      }),
    }),
  ],
})
export class MyServiceModule {}
```

#### **Bootstrap Validation**

Every service main.ts MUST include validation:

```typescript
async function bootstrap(): Promise<void> {
  // MANDATORY: Validate before creating app
  EnvironmentValidator.validate(MyServiceEnvSchema, process.env, 'my-service');

  const app = await NestFactory.create(MyServiceModule);
  const port = validatedEnv.PORT;
  await app.listen(port);
}
```

### **Migration Status and Requirements**

#### **Critical Issues Fixed**

- ✅ Database username standardized: `DB_USERNAME` (not `DB_USER`)
- ✅ TypeScript strict mode compliance patterns established
- ✅ Security vulnerabilities identified (hardcoded JWT defaults)
- ✅ Type-safe configuration infrastructure ready

#### **Services Requiring Migration**

1. **PRIORITY 1**: `user-service`, `api-gateway` (authentication critical)
2. **PRIORITY 2**: `analytics-service`, `template-service` (business logic)
3. **PRIORITY 3**: `ai-agent-service`, `generation-service` (auxiliary)

#### **Migration Commands**

```bash
# Fix database username inconsistency globally
find services/ -name "*.ts" -exec sed -i 's/DB_USER/DB_USERNAME/g' {} \;

# Validate service with type-safe config
cd services/my-service
npm run build && node dist/main.js  # Should fail if env vars missing

# Test environment validation
npm run validate:env
```

### **Security and Compliance**

1. **Secrets Management**: Never commit secrets, no hardcoded defaults for
   JWT_SECRET
2. **Variable Validation**: All variables validated at startup with clear error
   messages
3. **Type Safety**: Compile-time type checking for all environment variable
   access
4. **Consistency**: Standardized naming across all services
5. **Fail Fast**: Services refuse to start with invalid/missing configuration

### **Documentation References**

- Complete guide: `docs/dev-guides/environment-variables-best-practices.md`
- Migration checklist: `docs/dev-guides/environment-migration-checklist.md`
- Schema definitions: `packages/shared/src/config/env.schema.ts`

**Remember**: These rules are **MANDATORY** and have been established to prevent
recurring TypeScript errors, security vulnerabilities, and configuration
inconsistencies found during comprehensive codebase analysis.

### Testing Best Practices

#### **Test Directory Structure (MANDATORY)**

All test files MUST be organized in `__tests__` directories following Jest best
practices:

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
  "testMatch": ["**/__tests__/**/*.spec.ts", "**/?(*.)+(spec|test).ts"]
}
```

**Frontend (ES Modules):**

```javascript
// jest.config.cjs
const nextJest = require('next/jest');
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

#### **Jest Mock Isolation Patterns (CRITICAL)**

**Based on resolved production bugs - these patterns are MANDATORY to prevent
test failures:**

**✅ REQUIRED Mock Cleanup Pattern:**

```typescript
describe('ServiceName', () => {
  let service: ServiceName;
  let mockDependency: jest.Mocked<DependencyType>;

  beforeEach(async () => {
    // Create fresh mocks for each test
    mockDependency = {
      method: jest.fn().mockResolvedValue(defaultValue),
      // ... other methods
    };

    const module = await Test.createTestingModule({
      providers: [
        ServiceName,
        { provide: DependencyType, useValue: mockDependency },
      ],
    }).compile();

    service = module.get<ServiceName>(ServiceName);
  });

  afterEach(() => {
    // CRITICAL: Use both cleanup methods
    jest.clearAllMocks();
    jest.resetAllMocks();
  });
});
```

**✅ Module-Level Mocking for External Dependencies:**

```typescript
// At the top of test file - BEFORE imports
jest.mock('external-library', () => ({
  ExternalClass: jest.fn().mockImplementation(() => ({
    method: jest.fn().mockResolvedValue(undefined),
    property: 'mocked-value',
  })),
}));

import { ExternalClass } from 'external-library';
```

**❌ DANGEROUS Anti-Patterns That Cause Test Failures:**

```typescript
// ❌ NEVER: Shared mock state across tests
const globalMock = jest.fn();

// ❌ NEVER: Persistent rejection behavior
mockService.method.mockRejectedValue(error); // Affects all subsequent tests

// ❌ NEVER: Complex private property mocking
(service as any).privateProperty = mockValue; // Brittle and unreliable

// ❌ NEVER: Insufficient cleanup
afterEach(() => {
  jest.clearAllMocks(); // Missing jest.resetAllMocks()
});
```

**✅ Per-Test Mock Isolation Pattern:**

```typescript
it('should handle specific scenario', async () => {
  // Create fresh mock for this test only
  const freshMock = {
    method: jest.fn().mockResolvedValue(specificValue),
  };

  // Use fresh mock without affecting other tests
  await service.methodUnderTest(freshMock);

  expect(freshMock.method).toHaveBeenCalledWith(expectedArgs);
});
```

**✅ NestJS Middleware Testing Pattern:**

```typescript
describe('MiddlewareName', () => {
  let middleware: MiddlewareName;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(async () => {
    // Create fresh mocks for each test
    mockRequest = {
      ip: '127.0.0.1',
      get: jest.fn().mockReturnValue(undefined),
    };

    mockResponse = {
      set: jest.fn(),
    };

    mockNext = jest.fn();

    const module = await Test.createTestingModule({
      providers: [MiddlewareName, ConfigService],
    }).compile();

    middleware = module.get<MiddlewareName>(MiddlewareName);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.resetAllMocks();
  });

  it('should handle success scenario', async () => {
    // Test with fresh, isolated mocks
    await middleware.use(
      mockRequest as Request,
      mockResponse as Response,
      mockNext
    );

    expect(mockNext).toHaveBeenCalled();
  });
});
```

**🔧 Mock Debugging Commands:**

```bash
# Debug mock state in failing tests
console.log('Mock calls:', mockObject.method.mock.calls);
console.log('Mock results:', mockObject.method.mock.results);
console.log('Mock implementation:', mockObject.method.getMockImplementation());
```

#### **Current Test Status**

**User Service (Reference Implementation)**:

- ✅ 56 Unit/Integration tests passing
- ✅ 17 E2E tests passing
- ✅ Proper `__tests__` directory structure
- ✅ TypeScript strict mode compliance
- ✅ 79.62% test coverage

**API Gateway (Recently Fixed)**:

- ✅ 78 Unit/Integration tests passing
- ✅ 1 test skipped (expected)
- ✅ Rate limiting middleware mock isolation resolved
- ✅ All middleware and controller tests stable

## Nx Executor Configuration Standards (MANDATORY)

### Critical Lessons: Nx Plugin vs Executor Understanding

Based on critical debugging experience with Nx executor configuration errors,
the following standards are **NON-NEGOTIABLE**:

#### **Root Cause Analysis of Common Nx Errors**

The most common Nx configuration errors stem from misunderstanding the
difference between **Generators** and **Executors**:

- **Generators**: Create/scaffold new code (e.g., `@nx/nest:application`,
  `@nx/next:component`)
- **Executors**: Run tasks like build, serve, test (e.g., `@nx/js:tsc`,
  `@nx/next:server`)

**❌ WRONG**: Many Nx plugins provide generators but NOT executors **✅
CORRECT**: Use appropriate executor packages that actually provide the needed
functionality

#### **Mandatory Executor Mappings for ImagineCreator**

| Project Type             | Build Executor      | Serve Executor    | Test Executor   | Lint Executor     |
| ------------------------ | ------------------- | ----------------- | --------------- | ----------------- |
| **NestJS Services**      | `@nx/js:tsc`        | `@nx/js:node`     | `@nx/jest:jest` | `@nx/eslint:lint` |
| **Next.js Apps**         | `@nx/next:build`    | `@nx/next:server` | `@nx/jest:jest` | `@nx/eslint:lint` |
| **TypeScript Libraries** | `@nx/js:tsc`        | N/A               | `@nx/jest:jest` | `@nx/eslint:lint` |
| **React Libraries**      | `@nx/rollup:rollup` | N/A               | `@nx/jest:jest` | `@nx/eslint:lint` |

#### **❌ NEVER Use These Non-Existent Executors**

```json
// These executors DO NOT EXIST and will cause failures
{
  "executor": "@nx/nest:serve", // ❌ @nx/nest only provides generators
  "executor": "@nx/nest:build", // ❌ @nx/nest only provides generators
  "executor": "@nx/next:serve", // ❌ Should be @nx/next:server
  "executor": "@nx/node:execute", // ❌ @nx/node only provides generators
  "executor": "@nx/node:serve" // ❌ @nx/node only provides generators
}
```

#### **✅ Correct project.json Configuration Examples**

**NestJS Service Configuration:**

```json
{
  "name": "user-service",
  "sourceRoot": "services/user-service/src",
  "projectType": "application",
  "tags": ["scope:backend", "type:service"],
  "targets": {
    "build": {
      "executor": "@nx/js:tsc",
      "outputs": ["{options.outputPath}"],
      "options": {
        "outputPath": "dist/services/user-service",
        "main": "services/user-service/src/main.ts",
        "tsConfig": "services/user-service/tsconfig.json"
      }
    },
    "serve": {
      "executor": "@nx/js:node",
      "options": {
        "buildTarget": "user-service:build"
      }
    },
    "test": {
      "executor": "@nx/jest:jest",
      "outputs": ["{workspaceRoot}/coverage/{projectRoot}"],
      "options": {
        "jestConfig": "services/user-service/jest.config.json"
      }
    },
    "lint": {
      "executor": "@nx/eslint:lint",
      "outputs": ["{options.outputFile}"],
      "options": {
        "lintFilePatterns": ["services/user-service/**/*.ts"]
      }
    }
  }
}
```

**Next.js Application Configuration:**

```json
{
  "name": "web",
  "sourceRoot": "apps/web/src",
  "projectType": "application",
  "tags": ["scope:frontend", "type:app"],
  "targets": {
    "build": {
      "executor": "@nx/next:build",
      "outputs": ["{options.outputPath}"],
      "options": {
        "outputPath": "dist/apps/web"
      }
    },
    "serve": {
      "executor": "@nx/next:server",
      "options": {
        "buildTarget": "web:build",
        "dev": true,
        "port": 3010
      }
    },
    "test": {
      "executor": "@nx/jest:jest",
      "outputs": ["{workspaceRoot}/coverage/{projectRoot}"],
      "options": {
        "jestConfig": "apps/web/jest.config.cjs"
      }
    },
    "lint": {
      "executor": "@nx/eslint:lint",
      "outputs": ["{options.outputFile}"],
      "options": {
        "lintFilePatterns": ["apps/web/**/*.{ts,tsx,js,jsx}"]
      }
    }
  }
}
```

#### **Configuration Validation Checklist (MANDATORY)**

Before committing any project.json changes, ALWAYS verify:

1. **✅ Executor Existence Check**:

   ```bash
   nx list @nx/js        # Check available executors
   nx list @nx/next      # Check available executors
   nx list @nx/nest      # Should show NO executors, only generators
   ```

2. **✅ Basic Functionality Test**:

   ```bash
   npm run dev           # Must start without executor errors
   nx serve <project>    # Must work for individual projects
   nx build <project>    # Must build successfully
   ```

3. **✅ File Path Validation**:
   - Verify all referenced files exist (tsconfig.json, jest.config.json)
   - Ensure main entry points are correct
   - Check output paths are properly configured

4. **✅ Dependency Chain Test**:
   ```bash
   nx dep-graph          # Visualize and verify dependencies
   nx affected:build     # Test affected project builds
   ```

#### **Emergency Recovery Procedures**

If you encounter executor resolution errors:

1. **STOP immediately** - Don't disable or bypass the error
2. **Identify the problematic executor** from the error message
3. **Consult the executor mapping table** above for the correct replacement
4. **Verify the replacement exists**: `nx list @nx/<package-name>`
5. **Update project.json** with the correct executor
6. **Test the fix**: `nx serve <project-name>`
7. **Validate all affected projects**: `npm run affected:test`

#### **Common Configuration Patterns**

**TypeScript Library (packages/shared):**

```json
{
  "targets": {
    "build": {
      "executor": "@nx/js:tsc",
      "outputs": ["{options.outputPath}"],
      "options": {
        "outputPath": "dist/packages/shared",
        "main": "packages/shared/src/index.ts",
        "tsConfig": "packages/shared/tsconfig.lib.json"
      }
    }
  }
}
```

**React Component Library (apps/ui):**

```json
{
  "targets": {
    "build": {
      "executor": "@nx/rollup:rollup",
      "outputs": ["{options.outputPath}"],
      "options": {
        "outputPath": "dist/apps/ui",
        "main": "apps/ui/src/index.ts",
        "tsConfig": "apps/ui/tsconfig.lib.json"
      }
    }
  }
}
```

#### **Troubleshooting Executor Errors**

**Error Pattern**: `Unable to resolve @nx/<package>:<executor>`

```bash
# 1. Check what the package actually provides
nx list @nx/<package>

# 2. Look for the correct executor package
nx list | grep -i <functionality>

# 3. Install missing executor package if needed
npm install @nx/<correct-package> --save-dev

# 4. Update project.json with correct executor
# 5. Test the configuration
nx <target> <project>
```

**Error Pattern**: `Cannot find executor '<target>' in /path/to/executors.json`

```bash
# This means the executor doesn't exist in that package
# 1. Verify executor availability
nx list @nx/<package>

# 2. Find the correct package that provides this executor
# 3. Update project.json accordingly
```

### Development Workflow

#### **Nx-powered Command Patterns**

所有开发命令现在使用Nx的强大功能，支持缓存、并行执行和智能依赖分析：

```bash
# ✅ 推荐：使用Nx命令
npm run dev                              # 启动核心服务 (api-gateway + user-service + web)
npm run dev:web                          # 仅启动前端应用
npm run dev:backend                      # 启动所有后端服务
nx serve web                             # 直接使用Nx命令启动web应用
nx run-many --target=build --all         # 构建所有项目
nx run-many --target=test --projects=tag:service  # 测试所有服务

# ✅ 便捷：使用Makefile快捷命令
make dev                                 # 启动开发环境
make build                               # 构建所有项目
make test                                # 运行所有测试
make setup                               # 初始化开发环境

# ❌ 旧命令（已废弃）
cd frontend && npm run dev               # 不再适用
npm run dev --workspace=frontend        # 已移除workspace概念
```

#### **智能缓存和增量操作**

Nx提供智能缓存，大幅提升开发效率：

```bash
# 增量构建 - 只构建受影响的项目
npm run affected:build                   # 基于Git变更
npm run affected:test                    # 智能测试
npm run affected:lint                    # 智能代码检查

# 缓存管理
nx reset                                 # 清除缓存
nx show projects                         # 显示所有项目
nx dep-graph                             # 显示依赖图
```

#### **项目间依赖管理**

新的包管理方式更加清晰和类型安全：

```typescript
// ✅ 新的导入方式
import { User, ApiResponse } from '@imagine-creator/shared';
import { UserRepository } from '@imagine-creator/database';
import { LoggingInterceptor } from '@imagine-creator/server-shared';

// ❌ 旧的导入方式（已废弃）
import { User } from '../shared/src/entities/user.entity';
import { ApiResponse } from '../../shared/src/interfaces';
```

#### **开发环境启动顺序**

1. **基础设施服务**：`make dev-infra` 或 `npm run dev:services`
2. **共享包构建**：`nx build shared` （如果需要）
3. **后端服务**：`npm run dev:backend`
4. **前端应用**：`npm run dev:web`
5. **或者一键启动**：`make dev` 或 `npm run dev`

#### **测试策略**

基于新的项目结构，测试策略更加明确：

```bash
# 按层级测试
npm run test:packages                    # 测试共享包
npm run test:services                    # 测试微服务
npm run test:web                         # 测试前端应用

# 按受影响范围测试
npm run affected:test                    # 只测试受影响的项目

# 按标签测试
nx run-many --target=test --projects=tag:lib      # 测试所有库
nx run-many --target=test --projects=tag:service  # 测试所有服务
```

#### **构建和部署**

新的构建系统支持更高效的CI/CD流程：

```bash
# 智能构建
npm run build                            # 构建所有项目
npm run affected:build                   # 只构建受影响的项目
npm run build:services                   # 构建所有服务
npm run build:packages                   # 构建共享包

# 容器化构建
docker build -t imagine-creator-web -f apps/web/Dockerfile .
docker build -t imagine-creator-user-service -f services/user-service/Dockerfile .
```

### Current Development Status

✅ **Completed Migration to Nx Monorepo**:

- Nx-powered workspace with intelligent caching and dependency analysis
- Clean separation of apps, services, and packages
- Unified build system with parallel execution
- Smart affected project detection
- Professional monorepo tooling

✅ **Project Structure**:

- **Apps layer**: Next.js web application ready for development
- **Services layer**: 5 microservices with proper Nx configuration
- **Packages layer**: Shared libraries with clear dependency boundaries
- **Infrastructure**: Docker and Kubernetes ready deployment configs

✅ **Development Ready**:

- All existing tests preserved and migrated
- TypeScript strict mode enabled across all projects
- ESLint and Prettier configured consistently
- Database migrations and entity definitions ready
- Authentication and API infrastructure in place

🔄 **Next Steps**:

- UI component library development in `apps/ui/`
- Admin dashboard development in `apps/admin/`
- Service-to-service communication implementation
- Image generation pipeline integration
- Performance optimization with Nx caching

### Project Structure

```
ImagineCreator/
├── apps/                           # 应用层
│   ├── web/                        # Next.js 15.4 + React 19 前端应用
│   │   ├── src/
│   │   │   ├── app/                # Next.js App Router
│   │   │   ├── components/         # React组件
│   │   │   ├── lib/                # 工具库
│   │   │   └── store/              # Zustand状态管理
│   │   ├── __tests__/              # 测试文件
│   │   ├── package.json            # 前端依赖
│   │   └── project.json            # Nx项目配置
│   ├── admin/                      # 管理后台应用 (待创建)
│   └── ui/                         # UI组件库 (待创建)
├── services/                       # 微服务层
│   ├── api-gateway/               # Port 8090 - API网关
│   ├── user-service/              # Port 8091 - 用户管理
│   ├── ai-agent-service/          # Port 8092 - AI编排
│   ├── template-service/          # Port 8093 - 模板管理
│   └── generation-service/        # Port 8094 - 图像生成
├── packages/                      # 共享包
│   ├── shared/                    # 前后端共享代码
│   ├── database/                  # 数据库相关
│   ├── server-shared/             # 服务端共享代码
│   └── config/                    # 配置管理
├── infrastructure/                # 基础设施
│   ├── docker/                    # Docker配置
│   ├── k8s/                       # Kubernetes配置
│   └── monitoring/                # 监控配置
├── tools/                         # 构建工具
├── docs/                          # 文档
├── nx.json                        # Nx配置
├── tsconfig.base.json            # TypeScript配置
└── Makefile                      # 便捷命令
```

### Debugging Tips

- **日志位置**: 各服务日志保存在 `services/*/logs/` 目录
- **详细日志**: 使用 `DEBUG=*` 环境变量启用详细日志
- **前端调试**: 使用 React DevTools 和 Redux DevTools
- **服务健康检查**: 访问 `http://localhost:{service-port}/health`
- **依赖图调试**: 使用 `npm run graph` 查看项目依赖关系
- **缓存问题**: 使用 `nx reset` 清除Nx缓存
- **构建问题**: 使用 `nx run-many --target=build --verbose` 查看详细构建信息

### Nx-specific Debugging

- **项目信息**: `nx show projects` 显示所有项目
- **项目详情**: `nx show project <project-name>` 显示特定项目信息
- **依赖分析**: `nx dep-graph` 显示交互式依赖图
- **受影响分析**: `nx affected:dep-graph` 显示受Git变更影响的项目
- **缓存状态**: `nx daemon --help` 查看Nx daemon状态

### Common Pitfalls to Avoid

#### **1. Monorepo-Specific Issues**

- **Broken workspace paths**: Always use workspace-aware commands from root
  directory
- **Dependency conflicts**: Never install backend dependencies in frontend
  workspace
- **Build order violations**: Ensure shared library builds before dependent
  services
- **Path mapping errors**: Use `@shared/*` for shared imports, `@/*` for
  internal paths
- **TypeScript configuration drift**: Keep all tsconfig.json files consistent
  with root base config

#### **2. Service Dependencies Issues**

- **Port Configuration**: Don't use standard ports - all services use +10 offset
- **Service Dependencies**: Ensure Docker services are running before starting
  backend
- **Cross-service imports**: Use shared library instead of direct
  service-to-service imports
- **Environment variables**: All config via `.env` files, never hardcode values
- **Database migrations**: Run migrations before starting services that depend
  on DB schema

#### **3. Development Workflow Issues**

- **Workspace context loss**: Always run commands from root using `--workspace=`
  flag
- **Dependency installation**: Run `npm install` from root to install all
  workspace dependencies
- **Type checking**: Use `npm run type-check` to validate all projects together
- **Code quality**: Don't commit without running linting and formatting from
  root
- **ES Modules**: Frontend uses ES modules (`"type": "module"` in package.json)

#### **4. Build and Deployment Issues**

- **Build order**: Shared library must build first, then services can build in
  parallel
- **Output directories**: Each workspace has its own `dist/` directory
- **Asset handling**: Frontend assets and backend APIs are separate build
  outputs
- **Docker builds**: Use multi-stage builds that respect monorepo structure
- **Environment separation**: Different config for dev/test/prod environments

### Monorepo Troubleshooting Guide

#### **Common Error Patterns and Solutions**

**Error**: `Module not found: Can't resolve '@shared/...'` **Solution**:

1. Check that `@shared/*` path mapping exists in tsconfig.json
2. Ensure shared library is built: `npm run build --workspace=backend/shared`
3. Verify imports use correct path:
   `import { User } from '@shared/entities/user.entity';`

**Error**: `Command failed: npm run dev --workspace=...` **Solution**:

1. Run `npm install` from root to install all workspace dependencies
2. Check that workspace name matches package.json "name" field
3. Verify script exists in target workspace's package.json

**Error**: `TypeScript compilation errors in strict mode` **Solution**:

1. Never disable strict mode - fix the underlying type issues
2. Use definite assignment assertions (`!`) for framework-initialized properties
3. Use conditional spreading for optional properties: `...(prop && { prop })`
4. Ensure all function parameters and return values have explicit types

**Error**: `Cannot find module 'backend/shared'` **Solution**:

1. Don't use direct filesystem imports between workspaces
2. Use the published shared package:
   `"@imagine-creator/shared": "file:../shared"`
3. Import via path mapping: `import { Entity } from '@shared/entities/entity';`

**Error**: `ENOENT: no such file or directory, open 'dist/...'` **Solution**:

1. Build dependencies in correct order: shared library first
2. Run `npm run build --workspace=backend/shared` before building services
3. Check that output directory matches tsconfig.json "outDir" setting

### Common Pitfalls to Avoid

1. **Port Configuration**: Don't use standard ports - all services use +10
   offset
2. **Service Dependencies**: Ensure Docker services are running before starting
   backend
3. **Dependency Management**: Run `npm run install:all` after pulling changes
4. **Type Safety**: Always check TypeScript errors with `npm run type-check`
5. **Code Quality**: Don't commit without running linting and formatting
6. **ES Modules**: Frontend uses ES modules (`"type": "module"` in package.json)
7. **Workspace Structure**: All backend services require complete directory
   structure with src/, tsconfig.json, and nest-cli.json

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
