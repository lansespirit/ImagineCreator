# NestJS Testing Standards and Best Practices

## Overview

This document outlines the mandatory testing standards for all NestJS services in the ImagineCreator platform, based on validated implementations and architectural requirements.

## Critical Testing Principles

### 1. NestJS Testing Module (MANDATORY)
All service tests must use the `@nestjs/testing` framework:

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';

describe('UserService', () => {
  let service: UserService;
  let mockRepository: jest.Mocked<Repository<User>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: getRepositoryToken(User),
          useValue: {
            findOne: jest.fn(),
            save: jest.fn(),
            create: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    mockRepository = module.get(getRepositoryToken(User));
  });
});
```

### 2. File Naming and Placement (MANDATORY)

#### Unit Tests and Integration Tests
- **Unit Tests**: `src/user.service.spec.ts` (alongside source file)
- **Integration Tests**: `src/user.controller.spec.ts` (alongside source file)
- **Service Integration**: `src/user.module.spec.ts` (alongside source file)

#### End-to-End (E2E) Tests
- **E2E Tests**: `__tests__/user-service.e2e-spec.ts` (in __tests__ directory)
- **API Integration**: `__tests__/auth.e2e-spec.ts` (in __tests__ directory)

#### File Extension Rules
- **Correct**: `.spec.ts` for all test types
- **Wrong**: `.test.js` or other extensions

### 3. TypeScript Strict Mode Compliance (MANDATORY)
All test files must pass TypeScript strict mode compilation:
```bash
npx tsc --noEmit  # Must pass without errors
```

## Test Architecture Patterns

### Service Layer Testing (Unit Tests)

#### Structure Template
```typescript
describe('UserService', () => {
  let service: UserService;
  let userRepository: jest.Mocked<Repository<User>>;
  let userAuthRepository: jest.Mocked<Repository<UserAuth>>;

  // Mock data setup
  const mockUser = {
    id: 'user-id',
    email: 'test@example.com',
    // ... other properties
  } as User;

  beforeEach(async () => {
    // NestJS testing module setup
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        // Mock all dependencies
        { provide: getRepositoryToken(User), useValue: createMockRepository() },
        { provide: getRepositoryToken(UserAuth), useValue: createMockRepository() },
        { provide: JwtService, useValue: createMockJwtService() },
        { provide: ConfigService, useValue: createMockConfigService() },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    userRepository = module.get(getRepositoryToken(User));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should successfully register a new user', async () => {
      // Arrange
      userRepository.findOne.mockResolvedValue(null);
      userRepository.create.mockReturnValue(mockUser);
      userRepository.save.mockResolvedValue(mockUser);

      // Act
      const result = await service.register(createUserDto);

      // Assert
      expect(result).toBeDefined();
      expect(userRepository.save).toHaveBeenCalled();
    });

    it('should throw UserAlreadyExistsException when user exists', async () => {
      // Arrange
      userRepository.findOne.mockResolvedValue(mockUser);

      // Act & Assert
      await expect(service.register(createUserDto))
        .rejects.toThrow(UserAlreadyExistsException);
    });
  });
});
```

### Controller Layer Testing (Integration Tests)

#### HTTP Endpoint Testing with Supertest
```typescript
import * as request from 'supertest';
import { INestApplication } from '@nestjs/common';

describe('UserController (Integration)', () => {
  let app: INestApplication;
  let userService: jest.Mocked<UserService>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [
        {
          provide: UserService,
          useValue: {
            register: jest.fn(),
            login: jest.fn(),
            // ... other mocked methods
          },
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    userService = moduleFixture.get(UserService);
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('POST /users/auth/register', () => {
    it('should successfully register a user', async () => {
      // Arrange
      userService.register.mockResolvedValue(mockUser);

      // Act & Assert
      await request(app.getHttpServer())
        .post('/users/auth/register')
        .send(validRegistrationDto)
        .expect(201)
        .expect(res => {
          expect(res.body.success).toBe(true);
          expect(res.body.data).toBeDefined();
        });
    });

    it('should return 400 for invalid input', async () => {
      await request(app.getHttpServer())
        .post('/users/auth/register')
        .send(invalidDto)
        .expect(400);
    });
  });
});
```

## End-to-End (E2E) Testing

### E2E Test Structure
E2E tests are placed in the `__tests__` directory and test the complete application flow with real database connections.

#### File Structure
```
services/user-service/
├── src/
│   ├── user.service.spec.ts        # Unit tests
│   └── user.controller.spec.ts     # Integration tests
└── __tests__/
    ├── auth.e2e-spec.ts            # E2E authentication flow
    ├── user-management.e2e-spec.ts # E2E user operations
    └── subscription.e2e-spec.ts    # E2E billing flow
```

#### E2E Test Template
```typescript
// __tests__/auth.e2e-spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { DatabaseTestManager } from '@imagine-creator/shared';

describe('Authentication E2E', () => {
  let app: INestApplication;
  let dbManager: DatabaseTestManager;

  beforeAll(async () => {
    // Set up real database connection for E2E tests
    dbManager = DatabaseTestManager.getInstance();
    await dbManager.initialize({
      schema: 'user_service_test',
      dropSchema: true,
      synchronize: true,
    });

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    await dbManager.cleanup();
  });

  describe('User Registration Flow', () => {
    it('should complete full registration and login flow', async () => {
      const userData = {
        email: 'e2e-test@example.com',
        password: 'SecurePass123!',
        firstName: 'E2E',
        lastName: 'Test',
      };

      // Step 1: Register user
      const registerResponse = await request(app.getHttpServer())
        .post('/api/v1/auth/register')
        .send(userData)
        .expect(201);

      expect(registerResponse.body.success).toBe(true);
      expect(registerResponse.body.data.user.email).toBe(userData.email);

      // Step 2: Login with created user
      const loginResponse = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({
          email: userData.email,
          password: userData.password,
        })
        .expect(200);

      expect(loginResponse.body.data.tokens.accessToken).toBeDefined();

      // Step 3: Access protected route
      const token = loginResponse.body.data.tokens.accessToken;
      await request(app.getHttpServer())
        .get('/api/v1/users/profile')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
    });
  });

  describe('Database Schema Isolation', () => {
    it('should operate in isolated test schema', async () => {
      const result = await dbManager.query(
        "SELECT schemaname FROM pg_tables WHERE tablename = 'users'"
      );
      expect(result[0].schemaname).toBe('user_service_test');
    });
  });
});
```

### E2E Testing Best Practices

#### 1. Database Usage
- All tests use the same PostgreSQL database instance (localhost:5442)
- E2E tests use isolated test schemas (e.g., `user_service_test`)
- Database schema is dropped and recreated for each test suite
- Transaction-based isolation ensures test independence

#### 2. Complete Application Bootstrap
```typescript
// Use real application module with full dependency injection
const moduleFixture: TestingModule = await Test.createTestingModule({
  imports: [AppModule],  // Real app module with all services
}).compile();
```

#### 3. Test Data Management
```typescript
describe('Subscription E2E', () => {
  let testUser: User;

  beforeEach(async () => {
    // Create test data using database managers
    testUser = await dbManager.createTestUser({
      email: 'subscription-test@example.com',
      membershipTier: 'FREE',
    });
  });

  afterEach(async () => {
    // Clean up test data through transaction rollback
    await dbManager.rollbackTransaction();
  });
});
```

## Schema Isolation Testing

### Database Testing per Service
```typescript
describe('User Service Database Layer', () => {
  let dataSource: DataSource;

  beforeAll(async () => {
    dataSource = new DataSource({
      type: 'postgres',
      host: 'localhost',
      port: 5442,
      username: 'test_user',
      password: 'test_password',
      database: 'test_db',
      schema: 'user_service_test',  // Service-specific test schema
      entities: [User, UserAuth, UserSession],  // Service entities only
      synchronize: true,
      dropSchema: true,  // Clean slate for tests
    });
    
    await dataSource.initialize();
  });

  afterAll(async () => {
    await dataSource.destroy();
  });

  it('should create user in isolated test schema', async () => {
    const userRepo = dataSource.getRepository(User);
    const user = userRepo.create({ email: 'test@example.com' });
    const savedUser = await userRepo.save(user);
    
    expect(savedUser.id).toBeDefined();
    
    // Verify schema isolation
    const result = await dataSource.query(
      "SELECT schemaname FROM pg_tables WHERE tablename = 'users'"
    );
    expect(result[0].schemaname).toBe('user_service_test');
  });
});

## Mock Patterns and Utilities

### Repository Mock Factory
```typescript
function createMockRepository<T = any>(): jest.Mocked<Repository<T>> {
  return {
    findOne: jest.fn(),
    find: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    createQueryBuilder: jest.fn(() => ({
      select: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      getOne: jest.fn(),
      getMany: jest.fn(),
    })),
  } as any;
}
```

### Service Mock Patterns
```typescript
function createMockUserService(): jest.Mocked<Partial<UserService>> {
  return {
    register: jest.fn(),
    login: jest.fn(),
    findById: jest.fn(),
    updateProfile: jest.fn(),
    changePassword: jest.fn(),
  };
}
```

## Test Coverage Requirements

### Minimum Coverage Thresholds
```json
// jest.config.json
{
  "collectCoverageFrom": [
    "src/**/*.ts",
    "!src/**/*.spec.ts",
    "!src/main.ts"
  ],
  "coverageThreshold": {
    "global": {
      "branches": 80,
      "functions": 80,
      "lines": 80,
      "statements": 80
    }
  }
}
```

### Critical Testing Areas
1. **Service Methods**: All public methods must have tests
2. **Error Handling**: All exception paths must be tested
3. **Input Validation**: Test boundary conditions and edge cases
4. **Authentication**: Security-related functionality requires extensive testing
5. **Database Operations**: CRUD operations with proper transaction management

## Jest Configuration

### Standard Configuration
```json
{
  "preset": "ts-jest",
  "testEnvironment": "node",
  "rootDir": ".",
  "testMatch": ["**/*.spec.ts"],
  "collectCoverageFrom": ["src/**/*.ts"],
  "moduleNameMapper": {
    "^@imagine-creator/shared$": "<rootDir>/../../packages/shared/src/index",
    "^@imagine-creator/database$": "<rootDir>/../../packages/database/src/index"
  },
  "setupFilesAfterEnv": ["<rootDir>/src/test/jest.setup.ts"]
}
```

### Test Setup File
```typescript
// src/test/jest.setup.ts
beforeEach(() => {
  jest.clearAllMocks();
});

afterEach(() => {
  jest.resetAllMocks();
});
```

## Error Detection and Prevention

### TypeScript Compilation Errors
- All tests must pass `npx tsc --noEmit`
- No `any` types allowed in test files
- Proper type annotations for all mock objects

### Common Anti-Patterns to Avoid

#### ❌ Wrong: Direct Database Connection
```typescript
// Don't do this - bypasses NestJS DI and schema isolation
const client = new Client(dbConfig);
await client.connect();
```

#### ✅ Correct: NestJS Testing Module with Schema Isolation
```typescript
// Use NestJS testing framework with proper schema setup
const module = await Test.createTestingModule({
  providers: [UserService, ...mocks]
}).compile();

// For E2E tests, ensure proper schema isolation
const dbManager = DatabaseTestManager.getInstance();
await dbManager.initialize({
  schema: 'user_service_test',
  dropSchema: true,
});
```

#### ❌ Wrong: Incomplete Mocking
```typescript
// Don't partially mock - causes unexpected behavior
const mockRepo = {
  findOne: jest.fn()
  // Missing other methods that might be called
};
```

#### ✅ Correct: Complete Mock Interface
```typescript
// Mock entire interface
const mockRepo: jest.Mocked<Repository<User>> = {
  findOne: jest.fn(),
  save: jest.fn(),
  create: jest.fn(),
  // ... all other methods
} as any;
```

## Test Execution Standards

### Running Tests
```bash
# Run all tests
npm test

# Run with coverage
npm run test:cov

# Run specific test file
npm test -- user.service.spec.ts

# Run tests in watch mode
npm run test:watch
```

### Pre-commit Testing
All commits must pass:
```bash
npm run lint && npm run format && npm run type-check && npm test
```

## Validation Checklist

### Unit Tests (`src/*.spec.ts`)
For each unit test file, verify:
- [ ] Uses `.spec.ts` extension
- [ ] Located alongside source file in `src/` directory
- [ ] Uses `@nestjs/testing` module
- [ ] All dependencies properly mocked
- [ ] Passes TypeScript strict mode compilation
- [ ] Covers all public methods
- [ ] Tests error conditions
- [ ] No direct database connections
- [ ] Proper cleanup in afterEach

### Integration Tests (`src/*.spec.ts`)
For each integration test file, verify:
- [ ] Uses `.spec.ts` extension
- [ ] Located alongside source file in `src/` directory
- [ ] Uses `@nestjs/testing` module with controllers
- [ ] Services are mocked appropriately
- [ ] Uses supertest for HTTP testing
- [ ] Tests complete request/response flow
- [ ] Proper application cleanup in afterEach

### End-to-End Tests (`__tests__/*.e2e-spec.ts`)
For each E2E test file, verify:
- [ ] Uses `.e2e-spec.ts` extension
- [ ] Located in `__tests__/` directory
- [ ] Uses real application module (AppModule)
- [ ] Uses PostgreSQL database with isolated test schema
- [ ] Tests complete user workflows
- [ ] Proper schema isolation (e.g., `user_service_test`)
- [ ] Database cleanup through transaction rollback
- [ ] Achieves minimum coverage thresholds

## Conclusion

These testing standards ensure:
- **Consistency**: All services follow the same testing patterns
- **Quality**: High coverage with meaningful tests
- **Maintainability**: Tests are easy to understand and modify
- **Reliability**: Tests catch regressions and errors effectively
- **Performance**: Fast test execution through proper mocking

Adherence to these standards is mandatory for all NestJS services in the platform.