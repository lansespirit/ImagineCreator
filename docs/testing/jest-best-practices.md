# Jest 30.x 测试最佳实践指南

## 版本信息

- **Jest**: 30.0.4
- **发布时间**: 2024年
- **主要更新**: 37%性能提升、77%内存优化、新特性增强

---

## 1. Jest 30.x 新特性

### 1.1 性能优化

Jest 30带来了显著的性能提升：

```javascript
// Jest 30 性能改进示例
describe('Performance Optimized Tests', () => {
  // Jest 30 的模块解析速度提升37%
  beforeAll(async () => {
    // 使用新的 unrs-resolver 进行更快的模块解析
    await setupTestEnvironment();
  });

  // 内存使用减少77%
  afterEach(() => {
    // Jest 30 自动清理内存，减少手动清理需求
    jest.clearAllMocks();
  });

  it('should run faster with Jest 30 optimizations', async () => {
    // 测试执行速度显著提升
    const startTime = performance.now();

    const result = await performComplexOperation();

    const endTime = performance.now();
    const duration = endTime - startTime;

    // Jest 30 中同样的测试运行更快
    expect(duration).toBeLessThan(1000);
    expect(result).toBeDefined();
  });
});
```

### 1.2 显式资源管理

Jest 30支持JavaScript的新显式资源管理语法：

```javascript
// 使用 using 关键字进行自动清理
describe('Explicit Resource Management', () => {
  it('should automatically cleanup spies with using', () => {
    // Jest 30 新特性：自动清理spy
    using consoleSpy = jest.spyOn(console, 'warn');
    using errorSpy = jest.spyOn(console, 'error');

    // 执行可能产生警告的操作
    doSomethingThatMightWarn();

    expect(consoleSpy).toHaveBeenCalled();
    // 当块结束时，spy会自动清理，无需手动恢复
  });

  it('should handle resource cleanup in async tests', async () => {
    using dbConnection = await createTestDatabaseConnection();
    using fileHandle = await openTestFile();

    // 执行需要数据库和文件的测试
    await performDatabaseOperations(dbConnection);
    await writeTestData(fileHandle);

    // 资源会在测试结束时自动清理
  });
});
```

### 1.3 新的 expect.arrayOf 匹配器

```javascript
describe('Array Validation', () => {
  it('should validate array elements with expect.arrayOf', () => {
    const users = [
      { id: '1', name: 'John', age: 30 },
      { id: '2', name: 'Jane', age: 25 },
      { id: '3', name: 'Bob', age: 35 },
    ];

    // Jest 30 新特性：验证数组中每个元素
    expect(users).toEqual(
      expect.arrayOf(
        expect.objectContaining({
          id: expect.any(String),
          name: expect.any(String),
          age: expect.any(Number),
        })
      )
    );

    // 验证数组中每个元素都符合条件
    expect(users).toEqual(
      expect.arrayOf(
        expect.objectContaining({
          age: expect.any(Number),
        })
      )
    );
  });

  it('should validate nested arrays', () => {
    const matrix = [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ];

    // 验证二维数组
    expect(matrix).toEqual(expect.arrayOf(expect.arrayOf(expect.any(Number))));
  });
});
```

### 1.4 改进的Promise处理

Jest 30更好地处理Promise的拒绝和捕获：

```javascript
describe('Improved Promise Handling', () => {
  it('should handle promise rejection and catch correctly', async () => {
    const mockApi = jest
      .fn()
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({ data: 'success' });

    // Jest 30 正确处理先拒绝后捕获的Promise
    let result;
    try {
      await mockApi();
    } catch (error) {
      // 第一次调用被拒绝
      expect(error.message).toBe('Network error');

      // 第二次调用成功
      result = await mockApi();
    }

    expect(result).toEqual({ data: 'success' });
    expect(mockApi).toHaveBeenCalledTimes(2);
  });

  it('should wait extra event loop turn for promise handling', async () => {
    let promiseResolved = false;

    const promise = Promise.reject(new Error('Test error')).catch(() => {
      promiseResolved = true;
      return 'handled';
    });

    // Jest 30 等待额外的事件循环周期
    await new Promise(resolve => setImmediate(resolve));

    const result = await promise;
    expect(result).toBe('handled');
    expect(promiseResolved).toBe(true);
  });
});
```

### 1.5 增强的TypeScript支持

```typescript
// Jest 30 支持 TypeScript 配置文件
// jest.config.ts
import type { Config } from 'jest';

const config: Config = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.ts', '**/?(*.)+(spec|test).ts'],
  transform: {
    '^.+\\.ts$': 'ts-jest',
  },
  collectCoverageFrom: ['src/**/*.ts', '!src/**/*.d.ts', '!src/test/**/*'],
  // Jest 30 原生支持 .mts 和 .cts 文件
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'mts', 'cts'],
  // 支持 import.meta
  extensionsToTreatAsEsm: ['.ts', '.mts'],
  globals: {
    'ts-jest': {
      useESM: true,
    },
  },
};

export default config;
```

---

## 2. 测试配置优化

### 2.1 基础配置

```json
{
  "preset": "ts-jest",
  "testEnvironment": "node",
  "rootDir": ".",
  "roots": ["<rootDir>/src", "<rootDir>/test"],

  // Jest 30 优化的测试匹配
  "testMatch": ["**/__tests__/**/*.(t|j)s", "**/*.(test|spec).(t|j)s"],
  "testPathIgnorePatterns": ["/node_modules/", "/dist/", "/build/"],

  // 性能优化配置
  "maxWorkers": "50%",
  "testTimeout": 10000,
  "slowTestThreshold": 5,

  // Jest 30 改进的缓存
  "cache": true,
  "cacheDirectory": "/tmp/jest_cache",

  // 覆盖率配置
  "collectCoverage": true,
  "collectCoverageFrom": [
    "src/**/*.(t|j)s",
    "!src/**/*.spec.ts",
    "!src/**/*.test.ts",
    "!src/test/**/*",
    "!src/main.ts"
  ],
  "coverageDirectory": "./coverage",
  "coverageReporters": ["json", "lcov", "text", "clover", "html"],
  "coverageThreshold": {
    "global": {
      "branches": 80,
      "functions": 80,
      "lines": 80,
      "statements": 80
    }
  },

  // Jest 30 改进的模块解析
  "moduleNameMapper": {
    "^@/(.*)$": "<rootDir>/src/$1",
    "^@shared/(.*)$": "<rootDir>/../shared/src/$1",
    "^@test/(.*)$": "<rootDir>/test/$1"
  },

  // 设置和清理
  "setupFilesAfterEnv": ["<rootDir>/test/setup.ts"],
  "clearMocks": true,
  "restoreMocks": true,

  // Jest 30 新的全局清理功能
  "globalSetup": "<rootDir>/test/global-setup.ts",
  "globalTeardown": "<rootDir>/test/global-teardown.ts"
}
```

### 2.2 E2E测试配置

```json
{
  "displayName": "E2E Tests",
  "preset": "ts-jest",
  "testEnvironment": "node",
  "rootDir": ".",
  "testRegex": ".*\\.e2e-spec\\.ts$",
  "testTimeout": 30000,
  "maxWorkers": 1,
  "forceExit": true,
  "detectOpenHandles": true,

  // Jest 30 改进的内存管理
  "logHeapUsage": true,
  "exposedGC": true,

  "moduleNameMapper": {
    "^@shared/(.*)$": "<rootDir>/../shared/src/$1"
  },

  "setupFilesAfterEnv": ["<rootDir>/test/e2e-setup.ts"],
  "globalSetup": "<rootDir>/test/e2e-global-setup.ts",
  "globalTeardown": "<rootDir>/test/e2e-global-teardown.ts"
}
```

### 2.3 测试环境设置

```typescript
// test/setup.ts - Jest 30 优化的设置
import 'reflect-metadata';

// Jest 30 改进的全局错误处理
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Jest 30 支持的自定义匹配器
expect.extend({
  toBeValidUser(received: any) {
    const pass =
      received &&
      typeof received.id === 'string' &&
      typeof received.email === 'string' &&
      typeof received.name === 'string';

    if (pass) {
      return {
        message: () => `expected ${received} not to be a valid user`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be a valid user`,
        pass: false,
      };
    }
  },
});

// 扩展Jest类型定义
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeValidUser(): R;
    }
  }
}

// Jest 30 改进的模拟设置
jest.mock('fs', () => ({
  readFileSync: jest.fn(),
  writeFileSync: jest.fn(),
  existsSync: jest.fn(),
}));

// 全局测试超时设置
jest.setTimeout(10000);
```

---

## 3. 单元测试最佳实践

### 3.1 服务层测试

```typescript
// 遵循AAA模式的单元测试
describe('UserService', () => {
  let service: UserService;
  let mockRepository: jest.Mocked<UserRepository>;
  let mockEmailService: jest.Mocked<EmailService>;
  let mockLogger: jest.Mocked<Logger>;

  beforeEach(async () => {
    // Arrange - 设置测试环境
    mockRepository = {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      save: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    } as jest.Mocked<UserRepository>;

    mockEmailService = {
      sendWelcomeEmail: jest.fn(),
      sendPasswordResetEmail: jest.fn(),
    } as jest.Mocked<EmailService>;

    mockLogger = {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
    } as jest.Mocked<Logger>;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: UserRepository, useValue: mockRepository },
        { provide: EmailService, useValue: mockEmailService },
        { provide: Logger, useValue: mockLogger },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  describe('createUser', () => {
    it('should create a new user successfully', async () => {
      // Arrange
      const userData: CreateUserDto = {
        email: 'test@example.com',
        password: 'securePassword123',
        firstName: 'Test',
        lastName: 'User',
      };

      const expectedUser = {
        id: 'user-123',
        ...userData,
        password: 'hashedPassword',
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as User;

      mockRepository.findByEmail.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(expectedUser);
      mockRepository.save.mockResolvedValue(expectedUser);
      mockEmailService.sendWelcomeEmail.mockResolvedValue(undefined);

      // Act
      const result = await service.createUser(userData);

      // Assert
      expect(result).toEqual(expectedUser);
      expect(mockRepository.findByEmail).toHaveBeenCalledWith(userData.email);
      expect(mockRepository.create).toHaveBeenCalledWith(userData);
      expect(mockRepository.save).toHaveBeenCalledWith(expectedUser);
      expect(mockEmailService.sendWelcomeEmail).toHaveBeenCalledWith(
        expectedUser
      );
      expect(mockLogger.log).toHaveBeenCalledWith('Creating new user', {
        email: userData.email,
      });
    });

    it('should throw ConflictException when user already exists', async () => {
      // Arrange
      const userData: CreateUserDto = {
        email: 'existing@example.com',
        password: 'password123',
        firstName: 'Existing',
        lastName: 'User',
      };

      const existingUser = {
        id: 'existing-id',
        email: userData.email,
      } as User;

      mockRepository.findByEmail.mockResolvedValue(existingUser);

      // Act & Assert
      await expect(service.createUser(userData)).rejects.toThrow(
        ConflictException
      );
      expect(mockRepository.findByEmail).toHaveBeenCalledWith(userData.email);
      expect(mockRepository.create).not.toHaveBeenCalled();
      expect(mockRepository.save).not.toHaveBeenCalled();
      expect(mockEmailService.sendWelcomeEmail).not.toHaveBeenCalled();
    });

    it('should handle email service failure gracefully', async () => {
      // Arrange
      const userData: CreateUserDto = {
        email: 'test@example.com',
        password: 'securePassword123',
        firstName: 'Test',
        lastName: 'User',
      };

      const expectedUser = {
        id: 'user-123',
        ...userData,
      } as User;

      mockRepository.findByEmail.mockResolvedValue(null);
      mockRepository.create.mockReturnValue(expectedUser);
      mockRepository.save.mockResolvedValue(expectedUser);
      mockEmailService.sendWelcomeEmail.mockRejectedValue(
        new Error('Email service unavailable')
      );

      // Act
      const result = await service.createUser(userData);

      // Assert
      expect(result).toEqual(expectedUser);
      expect(mockLogger.error).toHaveBeenCalledWith(
        'Failed to send welcome email',
        expect.objectContaining({
          userId: expectedUser.id,
          error: 'Email service unavailable',
        })
      );
    });
  });

  describe('validateUser', () => {
    it('should validate user credentials successfully', async () => {
      // Arrange
      const email = 'test@example.com';
      const password = 'password123';
      const user = {
        id: 'user-123',
        email,
        status: UserStatus.ACTIVE,
        validatePassword: jest.fn().mockResolvedValue(true),
      } as any;

      mockRepository.findByEmail.mockResolvedValue(user);

      // Act
      const result = await service.validateUser(email, password);

      // Assert
      expect(result).toEqual(user);
      expect(mockRepository.findByEmail).toHaveBeenCalledWith(email);
      expect(user.validatePassword).toHaveBeenCalledWith(password);
    });

    it('should return null for invalid password', async () => {
      // Arrange
      const email = 'test@example.com';
      const password = 'wrongpassword';
      const user = {
        id: 'user-123',
        email,
        status: UserStatus.ACTIVE,
        validatePassword: jest.fn().mockResolvedValue(false),
      } as any;

      mockRepository.findByEmail.mockResolvedValue(user);

      // Act
      const result = await service.validateUser(email, password);

      // Assert
      expect(result).toBeNull();
      expect(user.validatePassword).toHaveBeenCalledWith(password);
    });

    it('should return null for inactive user', async () => {
      // Arrange
      const email = 'test@example.com';
      const password = 'password123';
      const user = {
        id: 'user-123',
        email,
        status: UserStatus.INACTIVE,
        validatePassword: jest.fn().mockResolvedValue(true),
      } as any;

      mockRepository.findByEmail.mockResolvedValue(user);

      // Act
      const result = await service.validateUser(email, password);

      // Assert
      expect(result).toBeNull();
      expect(user.validatePassword).not.toHaveBeenCalled();
    });
  });
});
```

### 3.2 控制器测试

```typescript
describe('UserController', () => {
  let controller: UserController;
  let mockUserService: jest.Mocked<UserService>;

  beforeEach(async () => {
    mockUserService = {
      createUser: jest.fn(),
      findById: jest.fn(),
      updateUser: jest.fn(),
      deleteUser: jest.fn(),
      validateUser: jest.fn(),
      login: jest.fn(),
      refreshToken: jest.fn(),
    } as jest.Mocked<UserService>;

    const module: TestingModule = await Test.createTestingModule({
      controllers: [UserController],
      providers: [{ provide: UserService, useValue: mockUserService }],
    }).compile();

    controller = module.get<UserController>(UserController);
  });

  describe('register', () => {
    it('should register a new user and return formatted response', async () => {
      // Arrange
      const registerDto: RegisterDto = {
        email: 'test@example.com',
        password: 'securePassword123',
        firstName: 'Test',
        lastName: 'User',
      };

      const createdUser = {
        id: 'user-123',
        email: registerDto.email,
        firstName: registerDto.firstName,
        lastName: registerDto.lastName,
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as User;

      mockUserService.createUser.mockResolvedValue(createdUser);

      // Act
      const result = await controller.register(registerDto);

      // Assert
      expect(result).toEqual({
        success: true,
        data: {
          id: createdUser.id,
          email: createdUser.email,
          firstName: createdUser.firstName,
          lastName: createdUser.lastName,
          role: createdUser.role,
          status: createdUser.status,
          fullName: `${createdUser.firstName} ${createdUser.lastName}`,
        },
        message: 'User registered successfully',
        timestamp: expect.any(String),
      });
      expect(mockUserService.createUser).toHaveBeenCalledWith(registerDto);
    });

    it('should handle validation errors', async () => {
      // Arrange
      const invalidDto = {
        email: 'invalid-email',
        password: '123', // Too short
        firstName: '',
        lastName: 'User',
      };

      // 这个测试应该在集成测试中进行，因为验证是在管道中处理的
      // 单元测试专注于控制器逻辑
    });
  });

  describe('getProfile', () => {
    it('should return user profile', async () => {
      // Arrange
      const userId = 'user-123';
      const user = {
        id: userId,
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
      } as User;

      mockUserService.findById.mockResolvedValue(user);

      // Act
      const result = await controller.getProfile(user);

      // Assert
      expect(result).toEqual({
        success: true,
        data: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          status: user.status,
          fullName: `${user.firstName} ${user.lastName}`,
        },
        message: 'Profile retrieved successfully',
        timestamp: expect.any(String),
      });
    });
  });
});
```

---

## 4. 集成测试最佳实践

### 4.1 API集成测试

```typescript
describe('User API Integration Tests', () => {
  let app: INestApplication;
  let moduleFixture: TestingModule;
  let userRepository: Repository<User>;

  beforeAll(async () => {
    // 设置测试模块
    moduleFixture = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: '.env.test',
        }),
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          entities: [User],
          synchronize: true,
          logging: false,
        }),
        UserModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();

    // 应用全局管道和中间件
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      })
    );

    app.setGlobalPrefix('api');

    await app.init();

    userRepository = moduleFixture.get<Repository<User>>(
      getRepositoryToken(User)
    );
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    // 清理测试数据
    await userRepository.clear();
  });

  describe('POST /api/users/register', () => {
    it('should register a new user successfully', async () => {
      // Arrange
      const registerDto = {
        email: 'test@example.com',
        password: 'securePassword123',
        firstName: 'Test',
        lastName: 'User',
      };

      // Act
      const response = await request(app.getHttpServer())
        .post('/api/users/register')
        .send(registerDto)
        .expect(201);

      // Assert
      expect(response.body).toMatchObject({
        success: true,
        data: {
          email: registerDto.email,
          firstName: registerDto.firstName,
          lastName: registerDto.lastName,
          role: 'user',
          status: 'active',
        },
        message: 'User registered successfully',
      });

      expect(response.body.data).toHaveProperty('id');
      expect(response.body.data).not.toHaveProperty('password');
      expect(response.body).toHaveProperty('timestamp');

      // 验证数据库中的数据
      const savedUser = await userRepository.findOne({
        where: { email: registerDto.email },
      });
      expect(savedUser).toBeDefined();
      expect(savedUser.email).toBe(registerDto.email);
    });

    it('should return 409 when user already exists', async () => {
      // Arrange
      const registerDto = {
        email: 'existing@example.com',
        password: 'password123',
        firstName: 'Existing',
        lastName: 'User',
      };

      // 创建已存在的用户
      const existingUser = userRepository.create({
        ...registerDto,
        password: 'hashedPassword',
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
      });
      await userRepository.save(existingUser);

      // Act & Assert
      await request(app.getHttpServer())
        .post('/api/users/register')
        .send(registerDto)
        .expect(409);
    });

    it('should validate request body', async () => {
      const invalidRequests = [
        {
          description: 'missing email',
          data: {
            password: 'password123',
            firstName: 'Test',
            lastName: 'User',
          },
        },
        {
          description: 'invalid email format',
          data: {
            email: 'invalid-email',
            password: 'password123',
            firstName: 'Test',
            lastName: 'User',
          },
        },
        {
          description: 'weak password',
          data: {
            email: 'test@example.com',
            password: '123',
            firstName: 'Test',
            lastName: 'User',
          },
        },
        {
          description: 'missing first name',
          data: {
            email: 'test@example.com',
            password: 'password123',
            lastName: 'User',
          },
        },
      ];

      for (const testCase of invalidRequests) {
        await request(app.getHttpServer())
          .post('/api/users/register')
          .send(testCase.data)
          .expect(400);
      }
    });
  });

  describe('POST /api/users/login', () => {
    let testUser: User;

    beforeEach(async () => {
      // 创建测试用户
      testUser = userRepository.create({
        email: 'login@example.com',
        password: await bcrypt.hash('password123', 12),
        firstName: 'Login',
        lastName: 'Test',
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
      });
      await userRepository.save(testUser);
    });

    it('should login successfully and return tokens', async () => {
      // Arrange
      const loginDto = {
        email: 'login@example.com',
        password: 'password123',
      };

      // Act
      const response = await request(app.getHttpServer())
        .post('/api/users/login')
        .send(loginDto)
        .expect(200);

      // Assert
      expect(response.body).toMatchObject({
        success: true,
        data: {
          user: {
            id: testUser.id,
            email: testUser.email,
            firstName: testUser.firstName,
            lastName: testUser.lastName,
          },
          accessToken: expect.any(String),
          refreshToken: expect.any(String),
        },
        message: 'Login successful',
      });

      expect(response.body.data.user).not.toHaveProperty('password');
    });

    it('should return 401 for invalid credentials', async () => {
      // Arrange
      const invalidLoginDto = {
        email: 'login@example.com',
        password: 'wrongpassword',
      };

      // Act & Assert
      await request(app.getHttpServer())
        .post('/api/users/login')
        .send(invalidLoginDto)
        .expect(401);
    });
  });

  describe('GET /api/users/profile', () => {
    let testUser: User;
    let accessToken: string;

    beforeEach(async () => {
      // 创建测试用户并获取访问令牌
      testUser = userRepository.create({
        email: 'profile@example.com',
        password: await bcrypt.hash('password123', 12),
        firstName: 'Profile',
        lastName: 'Test',
        role: UserRole.USER,
        status: UserStatus.ACTIVE,
      });
      await userRepository.save(testUser);

      // 登录获取token
      const loginResponse = await request(app.getHttpServer())
        .post('/api/users/login')
        .send({
          email: 'profile@example.com',
          password: 'password123',
        });

      accessToken = loginResponse.body.data.accessToken;
    });

    it('should return user profile with valid token', async () => {
      // Act
      const response = await request(app.getHttpServer())
        .get('/api/users/profile')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200);

      // Assert
      expect(response.body).toMatchObject({
        success: true,
        data: {
          id: testUser.id,
          email: testUser.email,
          firstName: testUser.firstName,
          lastName: testUser.lastName,
          fullName: `${testUser.firstName} ${testUser.lastName}`,
        },
        message: 'Profile retrieved successfully',
      });
    });

    it('should return 401 without token', async () => {
      // Act & Assert
      await request(app.getHttpServer()).get('/api/users/profile').expect(401);
    });

    it('should return 401 with invalid token', async () => {
      // Act & Assert
      await request(app.getHttpServer())
        .get('/api/users/profile')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });
  });
});
```

---

## 5. E2E测试最佳实践

### 5.1 完整用户流程测试

```typescript
describe('User E2E Flow', () => {
  let app: INestApplication;
  let userRepository: Repository<User>;

  // 测试过程中创建的数据，用于清理
  const createdUserIds: string[] = [];

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    // 应用与生产环境相同的配置
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      })
    );

    app.useGlobalFilters(new GlobalExceptionFilter());
    app.useGlobalInterceptors(new ResponseFormatInterceptor());
    app.setGlobalPrefix('api');

    await app.init();

    userRepository = moduleFixture.get<Repository<User>>(
      getRepositoryToken(User)
    );
  });

  afterAll(async () => {
    // 清理测试数据
    if (createdUserIds.length > 0) {
      await userRepository.delete(createdUserIds);
    }
    await app.close();
  });

  it('should complete full user journey: register -> login -> profile -> update -> logout', async () => {
    // Step 1: User Registration
    const registerDto = {
      email: 'e2e-user@example.com',
      password: 'securePassword123',
      firstName: 'E2E',
      lastName: 'User',
    };

    const registerResponse = await request(app.getHttpServer())
      .post('/api/users/register')
      .send(registerDto)
      .expect(201);

    expect(registerResponse.body.success).toBe(true);
    expect(registerResponse.body.data.email).toBe(registerDto.email);

    const userId = registerResponse.body.data.id;
    createdUserIds.push(userId);

    // Step 2: User Login
    const loginDto = {
      email: registerDto.email,
      password: registerDto.password,
    };

    const loginResponse = await request(app.getHttpServer())
      .post('/api/users/login')
      .send(loginDto)
      .expect(200);

    expect(loginResponse.body.success).toBe(true);
    expect(loginResponse.body.data.user.id).toBe(userId);

    const { accessToken, refreshToken } = loginResponse.body.data;
    expect(accessToken).toBeDefined();
    expect(refreshToken).toBeDefined();

    // Step 3: Access User Profile
    const profileResponse = await request(app.getHttpServer())
      .get('/api/users/profile')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(profileResponse.body.success).toBe(true);
    expect(profileResponse.body.data.email).toBe(registerDto.email);
    expect(profileResponse.body.data.firstName).toBe(registerDto.firstName);
    expect(profileResponse.body.data.lastName).toBe(registerDto.lastName);

    // Step 4: Update User Profile
    const updateDto = {
      firstName: 'Updated',
      lastName: 'Name',
    };

    const updateResponse = await request(app.getHttpServer())
      .put('/api/users/profile')
      .set('Authorization', `Bearer ${accessToken}`)
      .send(updateDto)
      .expect(200);

    expect(updateResponse.body.success).toBe(true);
    expect(updateResponse.body.data.firstName).toBe(updateDto.firstName);
    expect(updateResponse.body.data.lastName).toBe(updateDto.lastName);
    expect(updateResponse.body.data.fullName).toBe('Updated Name');

    // Step 5: Verify Profile Update Persisted
    const updatedProfileResponse = await request(app.getHttpServer())
      .get('/api/users/profile')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(updatedProfileResponse.body.data.firstName).toBe(
      updateDto.firstName
    );
    expect(updatedProfileResponse.body.data.lastName).toBe(updateDto.lastName);

    // Step 6: Refresh Token
    const refreshResponse = await request(app.getHttpServer())
      .post('/api/users/refresh')
      .send({ refreshToken })
      .expect(200);

    expect(refreshResponse.body.success).toBe(true);
    expect(refreshResponse.body.data.accessToken).toBeDefined();
    expect(refreshResponse.body.data.refreshToken).toBeDefined();

    const newAccessToken = refreshResponse.body.data.accessToken;

    // Step 7: Verify New Token Works
    await request(app.getHttpServer())
      .get('/api/users/profile')
      .set('Authorization', `Bearer ${newAccessToken}`)
      .expect(200);

    // Step 8: Test Invalid Token Access
    await request(app.getHttpServer())
      .get('/api/users/profile')
      .set('Authorization', `Bearer ${accessToken}`) // Old token might still work depending on implementation
      .expect(200);

    // Verify database state
    const finalUser = await userRepository.findOne({ where: { id: userId } });
    expect(finalUser).toBeDefined();
    expect(finalUser.firstName).toBe(updateDto.firstName);
    expect(finalUser.lastName).toBe(updateDto.lastName);
    expect(finalUser.email).toBe(registerDto.email);
  });

  it('should handle concurrent user registrations', async () => {
    // 测试并发场景
    const userPromises = Array.from({ length: 5 }, (_, index) => {
      const userData = {
        email: `concurrent-user-${index}@example.com`,
        password: 'password123',
        firstName: `User${index}`,
        lastName: 'Concurrent',
      };

      return request(app.getHttpServer())
        .post('/api/users/register')
        .send(userData)
        .expect(201);
    });

    const responses = await Promise.all(userPromises);

    // 验证所有用户都成功创建
    responses.forEach((response, index) => {
      expect(response.body.success).toBe(true);
      expect(response.body.data.email).toBe(
        `concurrent-user-${index}@example.com`
      );
      createdUserIds.push(response.body.data.id);
    });

    // 验证数据库中确实有5个用户
    const createdUsers = await userRepository.findByIds(
      responses.map(r => r.body.data.id)
    );
    expect(createdUsers).toHaveLength(5);
  });

  it('should handle error scenarios gracefully', async () => {
    // 测试各种错误场景

    // 1. 重复邮箱注册
    const userData = {
      email: 'duplicate@example.com',
      password: 'password123',
      firstName: 'Duplicate',
      lastName: 'User',
    };

    const firstResponse = await request(app.getHttpServer())
      .post('/api/users/register')
      .send(userData)
      .expect(201);

    createdUserIds.push(firstResponse.body.data.id);

    await request(app.getHttpServer())
      .post('/api/users/register')
      .send(userData)
      .expect(409);

    // 2. 无效凭据登录
    await request(app.getHttpServer())
      .post('/api/users/login')
      .send({
        email: 'nonexistent@example.com',
        password: 'wrongpassword',
      })
      .expect(401);

    // 3. 无效token访问
    await request(app.getHttpServer())
      .get('/api/users/profile')
      .set('Authorization', 'Bearer invalid-token')
      .expect(401);

    // 4. 格式错误的请求
    await request(app.getHttpServer())
      .post('/api/users/register')
      .send({
        email: 'invalid-email-format',
        password: '123', // Too short
      })
      .expect(400);
  });
});
```

---

## 6. 测试工具和辅助函数

### 6.1 测试数据工厂

```typescript
// test/factories/user.factory.ts
export class UserFactory {
  private static sequenceCounter = 0;

  static createUserData(overrides: Partial<CreateUserDto> = {}): CreateUserDto {
    this.sequenceCounter++;

    return {
      email: `user${this.sequenceCounter}@example.com`,
      password: 'securePassword123',
      firstName: `User${this.sequenceCounter}`,
      lastName: 'Test',
      ...overrides,
    };
  }

  static createUser(overrides: Partial<User> = {}): User {
    this.sequenceCounter++;

    return {
      id: `user-${this.sequenceCounter}`,
      email: `user${this.sequenceCounter}@example.com`,
      password: 'hashedPassword',
      firstName: `User${this.sequenceCounter}`,
      lastName: 'Test',
      role: UserRole.USER,
      status: UserStatus.ACTIVE,
      emailVerified: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides,
    } as User;
  }

  static createMockUser(overrides: Partial<User> = {}): jest.Mocked<User> {
    const user = this.createUser(overrides);

    return {
      ...user,
      validatePassword: jest.fn().mockResolvedValue(true),
      hashPassword: jest.fn(),
      toJSON: jest.fn().mockReturnValue(user),
    } as jest.Mocked<User>;
  }

  static createUserList(count: number): User[] {
    return Array.from({ length: count }, () => this.createUser());
  }

  static generateUniqueEmail(): string {
    return `test-${Date.now()}-${Math.random().toString(36).substring(2)}@example.com`;
  }

  static reset(): void {
    this.sequenceCounter = 0;
  }
}
```

### 6.2 测试数据库管理

```typescript
// test/utils/database.utils.ts
export class TestDatabaseUtils {
  private static dataSource: DataSource;

  static async setupTestDatabase(): Promise<DataSource> {
    if (this.dataSource) {
      return this.dataSource;
    }

    this.dataSource = new DataSource({
      type: 'sqlite',
      database: ':memory:',
      entities: [User], // 添加所有实体
      synchronize: true,
      logging: false,
      dropSchema: true,
    });

    await this.dataSource.initialize();
    return this.dataSource;
  }

  static async clearDatabase(): Promise<void> {
    if (!this.dataSource) return;

    const entities = this.dataSource.entityMetadatas;

    // 按依赖关系倒序删除
    for (const entity of entities.reverse()) {
      const repository = this.dataSource.getRepository(entity.name);
      await repository.clear();
    }
  }

  static async closeDatabase(): Promise<void> {
    if (this.dataSource) {
      await this.dataSource.destroy();
      this.dataSource = null;
    }
  }

  static getRepository<T>(entity: any): Repository<T> {
    return this.dataSource.getRepository(entity);
  }

  static async runInTransaction<T>(
    operation: (manager: EntityManager) => Promise<T>
  ): Promise<T> {
    return this.dataSource.transaction(operation);
  }
}
```

### 6.3 Mock工厂

```typescript
// test/mocks/service.mocks.ts
export class ServiceMocks {
  static createMockRepository<T>(): jest.Mocked<Repository<T>> {
    return {
      find: jest.fn(),
      findOne: jest.fn(),
      findByIds: jest.fn(),
      findAndCount: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      remove: jest.fn(),
      count: jest.fn(),
      query: jest.fn(),
      manager: {
        transaction: jest.fn(),
        save: jest.fn(),
        remove: jest.fn(),
      } as any,
    } as jest.Mocked<Repository<T>>;
  }

  static createMockLogger(): jest.Mocked<Logger> {
    return {
      log: jest.fn(),
      error: jest.fn(),
      warn: jest.fn(),
      debug: jest.fn(),
      verbose: jest.fn(),
    } as jest.Mocked<Logger>;
  }

  static createMockJwtService(): jest.Mocked<JwtService> {
    return {
      sign: jest.fn(),
      signAsync: jest.fn(),
      verify: jest.fn(),
      verifyAsync: jest.fn(),
      decode: jest.fn(),
    } as jest.Mocked<JwtService>;
  }

  static createMockConfigService(): jest.Mocked<ConfigService> {
    return {
      get: jest.fn(),
      getOrThrow: jest.fn(),
    } as jest.Mocked<ConfigService>;
  }
}
```

### 6.4 测试断言助手

```typescript
// test/utils/assertions.ts
export class TestAssertions {
  static expectValidUser(user: any): void {
    expect(user).toHaveProperty('id');
    expect(user).toHaveProperty('email');
    expect(user).toHaveProperty('firstName');
    expect(user).toHaveProperty('lastName');
    expect(user).toHaveProperty('role');
    expect(user).toHaveProperty('status');
    expect(user).not.toHaveProperty('password');
  }

  static expectValidApiResponse(response: any): void {
    expect(response).toHaveProperty('success');
    expect(response).toHaveProperty('data');
    expect(response).toHaveProperty('message');
    expect(response).toHaveProperty('timestamp');
    expect(typeof response.success).toBe('boolean');
    expect(typeof response.message).toBe('string');
    expect(typeof response.timestamp).toBe('string');
  }

  static expectValidJwtTokens(tokens: any): void {
    expect(tokens).toHaveProperty('accessToken');
    expect(tokens).toHaveProperty('refreshToken');
    expect(typeof tokens.accessToken).toBe('string');
    expect(typeof tokens.refreshToken).toBe('string');
    expect(tokens.accessToken.split('.')).toHaveLength(3); // JWT format
    expect(tokens.refreshToken.split('.')).toHaveLength(3); // JWT format
  }

  static expectValidationError(response: any, field?: string): void {
    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('statusCode', 400);
    expect(response.body).toHaveProperty('message');

    if (field) {
      expect(response.body.message).toContain(field);
    }
  }

  static expectUnauthorizedError(response: any): void {
    expect(response.status).toBe(401);
    expect(response.body).toHaveProperty('statusCode', 401);
  }

  static expectNotFoundError(response: any): void {
    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty('statusCode', 404);
  }

  static expectConflictError(response: any): void {
    expect(response.status).toBe(409);
    expect(response.body).toHaveProperty('statusCode', 409);
  }
}
```

---

## 7. 性能测试和基准测试

### 7.1 性能基准测试

```typescript
// test/performance/user-service.perf.spec.ts
describe('UserService Performance Tests', () => {
  let service: UserService;
  let mockRepository: jest.Mocked<Repository<User>>;

  beforeEach(async () => {
    mockRepository = ServiceMocks.createMockRepository<User>();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        { provide: getRepositoryToken(User), useValue: mockRepository },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  it('should handle bulk user creation efficiently', async () => {
    // Arrange
    const userCount = 1000;
    const users = UserFactory.createUserList(userCount);

    mockRepository.findByEmail.mockResolvedValue(null);
    mockRepository.create.mockImplementation(
      data => ({ ...data, id: 'test-id' }) as User
    );
    mockRepository.save.mockImplementation(user => Promise.resolve(user));

    // Act
    const startTime = performance.now();

    const promises = users.map(user =>
      service.createUser({
        email: user.email,
        password: 'password123',
        firstName: user.firstName,
        lastName: user.lastName,
      })
    );

    await Promise.all(promises);

    const endTime = performance.now();
    const duration = endTime - startTime;

    // Assert
    expect(duration).toBeLessThan(5000); // Should complete within 5 seconds
    expect(mockRepository.save).toHaveBeenCalledTimes(userCount);

    console.log(
      `Bulk user creation (${userCount} users): ${duration.toFixed(2)}ms`
    );
  });

  it('should maintain performance under memory pressure', async () => {
    // Simulate memory pressure
    const largeArrays = [];
    for (let i = 0; i < 100; i++) {
      largeArrays.push(new Array(10000).fill(Math.random()));
    }

    mockRepository.findByEmail.mockResolvedValue(null);
    mockRepository.create.mockReturnValue(UserFactory.createUser());
    mockRepository.save.mockResolvedValue(UserFactory.createUser());

    // Measure performance under memory pressure
    const startTime = performance.now();

    await service.createUser(UserFactory.createUserData());

    const endTime = performance.now();
    const duration = endTime - startTime;

    expect(duration).toBeLessThan(100); // Should still be fast under memory pressure

    // Clean up
    largeArrays.length = 0;
  });
});
```

### 7.2 负载测试

```typescript
// test/load/api.load.spec.ts
describe('API Load Tests', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should handle concurrent requests efficiently', async () => {
    const concurrentRequests = 50;
    const requestsPerBatch = 10;

    // Create test user first
    const testUser = {
      email: 'load-test@example.com',
      password: 'password123',
      firstName: 'Load',
      lastName: 'Test',
    };

    await request(app.getHttpServer())
      .post('/api/users/register')
      .send(testUser);

    // Login to get token
    const loginResponse = await request(app.getHttpServer())
      .post('/api/users/login')
      .send({
        email: testUser.email,
        password: testUser.password,
      });

    const accessToken = loginResponse.body.data.accessToken;

    // Execute concurrent profile requests
    const batches = Math.ceil(concurrentRequests / requestsPerBatch);
    const allResults = [];

    for (let batch = 0; batch < batches; batch++) {
      const batchPromises = [];

      for (
        let i = 0;
        i < requestsPerBatch &&
        batch * requestsPerBatch + i < concurrentRequests;
        i++
      ) {
        batchPromises.push(
          request(app.getHttpServer())
            .get('/api/users/profile')
            .set('Authorization', `Bearer ${accessToken}`)
        );
      }

      const batchResults = await Promise.all(batchPromises);
      allResults.push(...batchResults);
    }

    // Verify all requests succeeded
    allResults.forEach(response => {
      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
    });

    console.log(
      `Successfully handled ${concurrentRequests} concurrent requests`
    );
  }, 30000); // 30 second timeout for load test
});
```

这份Jest
30.x最佳实践指南涵盖了新特性、配置优化、各层级测试实践和性能测试，为项目提供全面的测试解决方案。
