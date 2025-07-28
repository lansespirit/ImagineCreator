# Jest Testing Troubleshooting Guide

## 🎉 最新状态更新 (2025-07-19)

**✅ 项目测试基础设施已稳定**

- 总计: 324个测试通过
- UI组件库: 155个测试通过 (React hooks问题已解决)
- Admin应用: 13个测试通过 (React冲突已修复)
- 用户服务: 56个测试通过 (生产就绪)
- API网关: 78个测试通过 (核心功能稳定)

## 🔧 最新修复成果

### ✅ React多实例冲突解决 (2025-07-19)

**问题**: Admin应用测试失败，出现"Invalid hook call"错误 **根因**:
UI库和Admin应用存在多个React实例 **解决方案**:

1. UI库使用peer dependencies管理React
2. Jest moduleNameMapper确保单一React实例
3. 移除UI库中的React bundling

```typescript
// apps/admin/jest.config.json - 已修复配置
{
  "moduleNameMapper": {
    "^react$": "<rootDir>/node_modules/react",
    "^react-dom$": "<rootDir>/node_modules/react-dom",
    "^@imagine-creator/ui$": "<rootDir>/../ui/src/index.ts"
  }
}
```

### ✅ 构建工具统一化 (2025-07-19)

**问题**: rollup和webpack混用造成依赖冲突 **解决方案**:

1. 移除所有rollup配置
2. 统一使用Nx + Webpack构建链
3. 确保所有项目使用一致的构建工具

## 🚨 Critical Issue Resolution: Mock Isolation Failures

### Issue Pattern: "Tests fail with unexpected errors from previous tests"

**Symptoms:**

- Tests pass individually but fail when run together
- Error messages like "Rate limit exceeded", "Already exists", or other
  state-dependent errors
- Mock objects retain state from previous tests

**Root Cause:** Jest mocks maintain state across test boundaries due to
insufficient cleanup.

**Solution Pattern:**

```typescript
describe('TestSuite', () => {
  beforeEach(() => {
    // Create fresh mocks for each test
  });

  afterEach(() => {
    // CRITICAL: Use BOTH cleanup methods
    jest.clearAllMocks();
    jest.resetAllMocks();
  });
});
```

## 🔧 Mock Isolation Debugging Checklist

### When Tests Fail Unexpectedly:

1. **Check Mock State Persistence:**

   ```typescript
   // Add to failing test:
   console.log('Mock calls before test:', mockObject.method.mock.calls);
   console.log(
     'Mock implementation:',
     mockObject.method.getMockImplementation()
   );
   ```

2. **Verify Mock Cleanup:**

   ```typescript
   afterEach(() => {
     jest.clearAllMocks(); // Clears call history
     jest.resetAllMocks(); // Resets implementations
   });
   ```

3. **Check for Shared Mock Objects:**

   ```typescript
   // ❌ BAD: Shared across tests
   const sharedMock = jest.fn();

   // ✅ GOOD: Fresh per test
   beforeEach(() => {
     mockObject = jest.fn();
   });
   ```

4. **Identify Persistent Mock Behaviors:**

   ```typescript
   // ❌ DANGEROUS: Persists across tests
   mockService.method.mockRejectedValue(error);

   // ✅ SAFE: One-time use
   mockService.method.mockRejectedValueOnce(error);
   ```

## 📋 Standard Mock Patterns

### 1. NestJS Service Testing

```typescript
describe('UserService', () => {
  let service: UserService;
  let mockRepository: jest.Mocked<Repository<User>>;

  beforeEach(async () => {
    mockRepository = {
      findOne: jest.fn(),
      save: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    } as any;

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

  it('should create user', async () => {
    mockRepository.findOne.mockResolvedValue(null);
    mockRepository.save.mockResolvedValue(mockUser);

    const result = await service.createUser(userData);

    expect(result).toEqual(mockUser);
  });
});
```

### 2. NestJS Middleware Testing

```typescript
describe('RateLimitMiddleware', () => {
  let middleware: RateLimitMiddleware;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(async () => {
    mockRequest = {
      ip: '127.0.0.1',
      get: jest.fn().mockReturnValue(undefined),
      connection: { remoteAddress: '127.0.0.1' } as any,
    };

    mockResponse = {
      set: jest.fn(),
    };

    mockNext = jest.fn();

    const module = await Test.createTestingModule({
      providers: [RateLimitMiddleware, ConfigService],
    }).compile();

    middleware = module.get<RateLimitMiddleware>(RateLimitMiddleware);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.resetAllMocks();
  });

  it('should allow request when rate limit not exceeded', async () => {
    await middleware.use(
      mockRequest as Request,
      mockResponse as Response,
      mockNext
    );

    expect(mockNext).toHaveBeenCalled();
  });
});
```

### 3. External Library Mocking

```typescript
// At top of file, before imports
jest.mock('rate-limiter-flexible', () => ({
  RateLimiterMemory: jest.fn().mockImplementation(() => ({
    consume: jest.fn().mockResolvedValue(undefined),
    points: 100,
  })),
}));

import { RateLimiterMemory } from 'rate-limiter-flexible';
```

### 4. React Component Testing

```typescript
describe('UserComponent', () => {
  let mockOnSubmit: jest.Mock;

  beforeEach(() => {
    mockOnSubmit = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.resetAllMocks();
  });

  it('should call onSubmit when form submitted', () => {
    render(<UserComponent onSubmit={mockOnSubmit} />);

    fireEvent.click(screen.getByRole('button', { name: /submit/i }));

    expect(mockOnSubmit).toHaveBeenCalled();
  });
});
```

## 🚫 Anti-Patterns to Avoid

### 1. Shared Mock State

```typescript
// ❌ BAD: Global mock affects all tests
const globalMockUser = jest.fn();

describe('UserService', () => {
  // Tests will interfere with each other
});
```

### 2. Insufficient Mock Cleanup

```typescript
// ❌ BAD: Only clears call history
afterEach(() => {
  jest.clearAllMocks();
});

// ✅ GOOD: Clears both calls and implementations
afterEach(() => {
  jest.clearAllMocks();
  jest.resetAllMocks();
});
```

### 3. Complex Private Property Mocking

```typescript
// ❌ BAD: Brittle and unreliable
(service as any).privateProperty = mockValue;

// ✅ GOOD: Use dependency injection
const module = await Test.createTestingModule({
  providers: [Service, { provide: Dependency, useValue: mockDependency }],
}).compile();
```

### 4. Persistent Mock Behaviors

```typescript
// ❌ BAD: Affects all subsequent tests
mockService.method.mockRejectedValue(error);

// ✅ GOOD: One-time behavior
mockService.method.mockRejectedValueOnce(error);

// ✅ GOOD: Fresh mock per test
beforeEach(() => {
  mockService.method.mockResolvedValue(defaultValue);
});
```

## 🔍 Debugging Failed Tests

### Step 1: Isolate the Test

```bash
# Run single test to check if it passes alone
npm test -- --testNamePattern="specific test name"
```

### Step 2: Check Mock State

```typescript
it('failing test', () => {
  console.log('Mock calls before:', mockObject.mock.calls);
  console.log('Mock implementation:', mockObject.getMockImplementation());

  // Your test code here

  console.log('Mock calls after:', mockObject.mock.calls);
});
```

### Step 3: Verify Test Order Independence

```bash
# Run tests in different order
npm test -- --testNamePattern="TestSuite" --verbose
```

### Step 4: Check for Global State

- Look for variables declared outside `describe` blocks
- Check for shared mock objects
- Verify all mocks are created in `beforeEach`

## 📚 Additional Resources

### Jest Mock Methods Reference

- `jest.fn()` - Creates a mock function
- `jest.clearAllMocks()` - Clears call history
- `jest.resetAllMocks()` - Resets implementations
- `mockFunction.mockResolvedValue()` - Sets return value for promises
- `mockFunction.mockRejectedValue()` - Sets rejection value for promises
- `mockFunction.mockImplementation()` - Sets custom implementation

### NestJS Testing Utilities

- `Test.createTestingModule()` - Creates test module
- `getRepositoryToken()` - Gets TypeORM repository token
- `jest.spyOn()` - Spies on existing methods

### Common Jest Matchers

- `expect().toHaveBeenCalled()` - Function was called
- `expect().toHaveBeenCalledWith()` - Function called with specific args
- `expect().toHaveBeenCalledTimes()` - Function called specific number of times
- `expect().resolves.toEqual()` - Promise resolves to value
- `expect().rejects.toThrow()` - Promise rejects with error

## 🎯 Best Practices Summary

1. **Always use both `jest.clearAllMocks()` and `jest.resetAllMocks()` in
   `afterEach`**
2. **Create fresh mocks in `beforeEach` for each test**
3. **Use module-level mocking for external dependencies**
4. **Prefer `mockResolvedValueOnce()` over `mockResolvedValue()` for test
   isolation**
5. **Avoid mocking private properties - use dependency injection instead**
6. **Test in isolation first, then in suite to identify state dependency
   issues**
7. **Use descriptive test names that clearly indicate expected behavior**
8. **Keep test setup simple and focused**

## 🏥 Emergency Recovery Procedures

If tests are failing mysteriously:

1. **Clear all cache:**

   ```bash
   npm test -- --clearCache
   ```

2. **Run tests in band (no parallel execution):**

   ```bash
   npm test -- --runInBand
   ```

3. **Enable verbose logging:**

   ```bash
   npm test -- --verbose
   ```

4. **Check for hanging promises:**

   ```bash
   npm test -- --detectOpenHandles
   ```

5. **Reset everything:**
   ```bash
   rm -rf node_modules/.cache
   npm test -- --clearCache --resetMocks --resetModules
   ```
