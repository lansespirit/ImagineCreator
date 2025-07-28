# Testing Strategy for ImagineCreator Platform

## 🎯 Overview

This document outlines the comprehensive testing strategy for the ImagineCreator
NestJS/Next.js monorepo, including architecture decisions, test types, and
implementation patterns.

## 🏗️ Testing Architecture

### Nx Monorepo Testing Strategy

The ImagineCreator platform uses **Nx-powered testing** with intelligent caching
and affected project detection:

```bash
# Run tests for all projects
npm run test

# Run tests for affected projects only
npm run affected:test

# Run tests for specific project types
npm run test:web                 # Frontend tests
npm run test:services            # Backend service tests
npm run test:packages            # Shared package tests
```

### Test Pyramid Implementation

Following the **Test Pyramid** pattern with optimal distribution:

```
                    E2E Tests (10%)
                   /               \
              Integration Tests (20%)
             /                       \
          Unit Tests (70%)          /
```

**Unit Tests (70%)**:

- Fast execution (< 30 seconds total)
- Isolated component testing
- High coverage of business logic
- Mock external dependencies

**Integration Tests (20%)**:

- Service-to-service communication
- Database integration testing
- API endpoint validation
- External service integration

**E2E Tests (10%)**:

- Complete user workflows
- Browser automation
- Critical path validation
- Performance monitoring

## 🧪 Test Types and Structure

### 1. Unit Tests

**Location**: `__tests__/unit/` or `*.spec.ts` files  
**Purpose**: Test individual components in isolation  
**Tools**: Jest, Testing Library

```typescript
describe('UserService', () => {
  let service: UserService;
  let mockRepository: jest.Mocked<Repository<User>>;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: getRepositoryToken(User), useValue: mockRepository },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.resetAllMocks();
  });

  it('should create user successfully', async () => {
    // Test implementation
  });
});
```

### 2. Integration Tests

**Location**: `__tests__/integration/`  
**Purpose**: Test module interactions and external dependencies  
**Tools**: Jest, Supertest, Test databases

```typescript
describe('User API Integration', () => {
  let app: INestApplication;
  let userRepository: Repository<User>;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    userRepository = app.get(getRepositoryToken(User));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/users (POST) should create user', () => {
    return request(app.getHttpServer())
      .post('/users')
      .send({ email: 'test@example.com' })
      .expect(201);
  });
});
```

### 3. E2E Tests

**Location**: `__tests__/e2e/`  
**Purpose**: Test complete user workflows  
**Tools**: Jest, Playwright/Cypress, Test databases

```typescript
describe('User Registration Flow (e2e)', () => {
  it('should complete user registration workflow', async () => {
    // Navigate to registration page
    // Fill registration form
    // Submit and verify confirmation
    // Check database state
    // Verify email sent
  });
});
```

## 🗂️ Test File Organization

### Directory Structure

```
services/user-service/
├── src/
│   ├── **/*.spec.ts              # Unit tests alongside source
│   └── **/*.integration.spec.ts  # Integration tests
├── __tests__/
│   ├── unit/                     # Additional unit tests
│   │   ├── services/
│   │   ├── controllers/
│   │   └── utilities/
│   ├── integration/              # Integration tests
│   │   ├── api/
│   │   ├── database/
│   │   └── external-services/
│   ├── e2e/                      # E2E tests
│   │   ├── user-flows/
│   │   └── api-workflows/
│   ├── fixtures/                 # Test data
│   ├── mocks/                    # Mock implementations
│   └── helpers/                  # Test utilities
├── jest.config.json              # Jest configuration
├── jest.e2e.config.json          # E2E Jest config
└── jest.setup.ts                 # Test setup
```

### Naming Conventions

- **Unit Tests**: `*.spec.ts` or `*.test.ts`
- **Integration Tests**: `*.integration.spec.ts`
- **E2E Tests**: `*.e2e-spec.ts`
- **Test Utilities**: `*.helper.ts` or `*.util.ts`

## 🎯 Testing Standards

### Coverage Requirements

| Metric             | Minimum Threshold | Target |
| ------------------ | ----------------- | ------ |
| Statement Coverage | ≥80%              | ≥90%   |
| Branch Coverage    | ≥80%              | ≥85%   |
| Function Coverage  | ≥80%              | ≥90%   |
| Line Coverage      | ≥80%              | ≥90%   |

### Performance Targets

| Test Type         | Target Duration | Maximum     |
| ----------------- | --------------- | ----------- |
| Unit Tests        | <30 seconds     | <60 seconds |
| Integration Tests | <2 minutes      | <5 minutes  |
| E2E Tests         | <5 minutes      | <10 minutes |
| Full Test Suite   | <10 minutes     | <15 minutes |

## 🔧 Configuration Standards

### Jest Configuration

**Base Configuration** (`jest.preset.js`):

```javascript
module.exports = {
  displayName: 'imagine-creator',
  preset: 'ts-jest',
  testEnvironment: 'node',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapping: {
    '^@imagine-creator/(.*)$': '<rootDir>/packages/$1/src',
  },
  collectCoverageFrom: ['src/**/*.ts', '!src/**/*.d.ts', '!src/**/index.ts'],
  coverageThreshold: {
    global: {
      statements: 80,
      branches: 80,
      functions: 80,
      lines: 80,
    },
  },
};
```

### TypeScript Test Configuration

All test files must comply with TypeScript strict mode:

- Proper type annotations for test variables
- Mock type safety with `jest.Mocked<T>`
- Proper async/await handling

## 🚨 Critical Testing Patterns

### 1. Mock Isolation

**MANDATORY for all tests**:

```typescript
afterEach(() => {
  jest.clearAllMocks(); // Clear call history
  jest.resetAllMocks(); // Reset implementations
});
```

### 2. Database Testing

Use separate test databases:

```typescript
// Test-specific database connection
const testDbConnection = await createConnection({
  ...config,
  database: `${config.database}_test`,
  dropSchema: true,
  synchronize: true,
});
```

### 3. Environment Isolation

```typescript
// Isolated test environment
process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = 'postgresql://test:test@localhost:5432/test_db';
```

## 🔄 Test Execution Strategy

### CI/CD Pipeline

```yaml
# GitHub Actions workflow
- name: Run Tests
  run: |
    npm run lint
    npm run type-check
    npm run test:unit
    npm run test:integration
    npm run test:e2e
    npm run test:coverage
```

### Local Development

```bash
# Development workflow
npm run test:watch          # Watch mode for active development
npm run test:debug          # Debug mode for troubleshooting
npm run test:coverage       # Generate coverage reports
npm run affected:test       # Test only affected projects
```

### Parallel Execution

Nx enables intelligent parallel test execution:

- Tests run in parallel across available CPU cores
- Affected project detection reduces test time
- Shared test configuration ensures consistency

## 📊 Monitoring and Reporting

### Coverage Reporting

- **HTML Reports**: Generated for local review
- **LCOV Format**: For CI/CD integration
- **JSON Reports**: For automated analysis
- **Console Output**: Real-time feedback

### Performance Monitoring

- Track test execution times
- Monitor coverage trends
- Identify slow tests
- Optimize test suite performance

## 🎯 Best Practices Summary

1. **Write tests first** (TDD approach when possible)
2. **Isolate dependencies** with proper mocking
3. **Use descriptive test names** that explain behavior
4. **Maintain fast unit tests** (<1 second per test)
5. **Group related tests** in logical describe blocks
6. **Clean up after tests** with proper teardown
7. **Test edge cases** and error conditions
8. **Maintain test data fixtures** for consistency
9. **Use type-safe mocks** for TypeScript compliance
10. **Document complex test scenarios** with comments

## 🔗 Related Documentation

- [Unit Testing Guide](unit-testing-guide.md)
- [Integration Testing Guide](integration-testing-guide.md)
- [E2E Testing Guide](e2e-testing-guide.md)
- [Database Testing](database-testing.md)
- [Troubleshooting Guide](troubleshooting-guide.md)

---

**Maintained by**: Development Team  
**Last Updated**: 2025-07-19  
**Next Review**: Quarterly
