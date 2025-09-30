---
research_date: 2025-09-13
version_analyzed: "11.x"
authority_level: high
---

# Dependency Injection & IoC in NestJS

## Overview

Dependency Injection (DI) is the heart of NestJS architecture, providing Inversion of Control (IoC) that enables loosely coupled, testable, and maintainable applications. The NestJS IoC container manages object creation and dependency resolution automatically.

## Core Concepts

### How DI Works in NestJS

```typescript
// 1. Mark class as injectable
@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly emailService: EmailService
  ) {}
  
  async createUser(dto: CreateUserDto): Promise<User> {
    const user = await this.userRepository.create(dto);
    await this.emailService.sendWelcome(user.email);
    return user;
  }
}

// 2. Register in module
@Module({
  providers: [UserService, UserRepository, EmailService],
  exports: [UserService],
})
export class UserModule {}

// 3. Inject into controller
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}
  
  @Post()
  create(@Body() dto: CreateUserDto) {
    return this.userService.createUser(dto);
  }
}
```

### The @Injectable() Decorator

The `@Injectable()` decorator marks a class as a provider that can be managed by the NestJS IoC container:

```typescript
@Injectable()
export class LoggerService {
  log(message: string): void {
    console.log(`[LOG]: ${message}`);
  }
}

// With options
@Injectable({ scope: Scope.REQUEST })
export class RequestScopedService {
  constructor(@Inject(REQUEST) private request: Request) {}
}
```

## Provider Types

### 1. Class Providers (Standard)

```typescript
// Simple class provider
@Module({
  providers: [UserService],
})

// Equivalent to:
@Module({
  providers: [
    {
      provide: UserService,
      useClass: UserService,
    },
  ],
})
```

### 2. Value Providers

```typescript
const mockUserService = {
  findAll: () => ['test'],
  findOne: () => 'test',
};

@Module({
  providers: [
    {
      provide: 'USER_SERVICE',
      useValue: mockUserService,
    },
  ],
})
```

### 3. Factory Providers

```typescript
@Module({
  providers: [
    {
      provide: 'DATABASE_CONNECTION',
      useFactory: async (configService: ConfigService) => {
        const options = configService.get('database');
        const connection = await createConnection(options);
        return connection;
      },
      inject: [ConfigService],
    },
  ],
})
```

### 4. Alias Providers

```typescript
@Module({
  providers: [
    UserService,
    {
      provide: 'AliasedUserService',
      useExisting: UserService,
    },
  ],
})
```

## Provider Scopes

### 1. Singleton Scope (Default)

```typescript
@Injectable() // Default is singleton
export class SingletonService {
  private counter = 0;
  
  increment(): number {
    return ++this.counter; // Shared across entire application
  }
}
```

### 2. Request Scope

```typescript
@Injectable({ scope: Scope.REQUEST })
export class RequestScopedService {
  private requestId = Math.random();
  
  getRequestId(): number {
    return this.requestId; // New instance per request
  }
}
```

### 3. Transient Scope

```typescript
@Injectable({ scope: Scope.TRANSIENT })
export class TransientService {
  private instanceId = Math.random();
  
  getInstanceId(): number {
    return this.instanceId; // New instance per injection
  }
}
```

## Advanced Injection Techniques

### 1. Custom Tokens

```typescript
// Define injection token
export const USER_REPOSITORY = Symbol('USER_REPOSITORY');
export const CONFIG_OPTIONS = 'CONFIG_OPTIONS';

// Provide with token
@Module({
  providers: [
    {
      provide: USER_REPOSITORY,
      useClass: TypeOrmUserRepository,
    },
    {
      provide: CONFIG_OPTIONS,
      useValue: { apiUrl: 'https://api.example.com' },
    },
  ],
})

// Inject with token
@Injectable()
export class UserService {
  constructor(
    @Inject(USER_REPOSITORY) private userRepository: IUserRepository,
    @Inject(CONFIG_OPTIONS) private config: ConfigOptions
  ) {}
}
```

### 2. Optional Dependencies

```typescript
@Injectable()
export class UserService {
  constructor(
    @Optional() @Inject('CACHE_SERVICE')
    private cacheService?: CacheService
  ) {}
  
  async getUser(id: string): Promise<User> {
    // Check cache if available
    if (this.cacheService) {
      const cached = await this.cacheService.get(id);
      if (cached) return cached;
    }
    
    // Fetch from database
    return this.userRepository.findById(id);
  }
}
```

### 3. Circular Dependencies

```typescript
// Use forwardRef to resolve circular dependencies
@Injectable()
export class UserService {
  constructor(
    @Inject(forwardRef(() => AuthService))
    private authService: AuthService
  ) {}
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(forwardRef(() => UserService))
    private userService: UserService
  ) {}
}

// In module
@Module({
  providers: [
    UserService,
    AuthService,
  ],
})
```

### 4. Property-based Injection

```typescript
@Injectable()
export class UserService {
  @Inject('CONFIG_OPTIONS')
  private readonly config: ConfigOptions;
  
  @Inject()
  private readonly logger: LoggerService;
  
  // Note: Constructor injection is preferred over property injection
}
```

## Dynamic Modules

### Creating Dynamic Modules

```typescript
export interface DatabaseModuleOptions {
  host: string;
  port: number;
  database: string;
}

@Module({})
export class DatabaseModule {
  static forRoot(options: DatabaseModuleOptions): DynamicModule {
    return {
      module: DatabaseModule,
      providers: [
        {
          provide: 'DATABASE_OPTIONS',
          useValue: options,
        },
        {
          provide: 'DATABASE_CONNECTION',
          useFactory: async (opts: DatabaseModuleOptions) => {
            return createConnection(opts);
          },
          inject: ['DATABASE_OPTIONS'],
        },
      ],
      exports: ['DATABASE_CONNECTION'],
    };
  }
  
  static forRootAsync(options: {
    useFactory: (...args: any[]) => Promise<DatabaseModuleOptions>;
    inject?: any[];
  }): DynamicModule {
    return {
      module: DatabaseModule,
      providers: [
        {
          provide: 'DATABASE_OPTIONS',
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
        {
          provide: 'DATABASE_CONNECTION',
          useFactory: async (opts: DatabaseModuleOptions) => {
            return createConnection(opts);
          },
          inject: ['DATABASE_OPTIONS'],
        },
      ],
      exports: ['DATABASE_CONNECTION'],
    };
  }
}
```

## Testing with DI

### Unit Testing with Mock Providers

```typescript
describe('UserService', () => {
  let service: UserService;
  let repository: jest.Mocked<UserRepository>;
  
  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: UserRepository,
          useValue: {
            create: jest.fn(),
            findById: jest.fn(),
            update: jest.fn(),
          },
        },
      ],
    }).compile();
    
    service = module.get<UserService>(UserService);
    repository = module.get(UserRepository);
  });
  
  it('should create user', async () => {
    const dto = { email: 'test@example.com' };
    const user = { id: '1', ...dto };
    
    repository.create.mockResolvedValue(user);
    
    const result = await service.createUser(dto);
    
    expect(result).toEqual(user);
    expect(repository.create).toHaveBeenCalledWith(dto);
  });
});
```

### Integration Testing

```typescript
describe('UserController (Integration)', () => {
  let app: INestApplication;
  
  beforeEach(async () => {
    const module = await Test.createTestingModule({
      imports: [UserModule],
    })
    .overrideProvider(DatabaseConnection)
    .useValue(mockDatabaseConnection)
    .compile();
    
    app = module.createNestApplication();
    await app.init();
  });
  
  it('POST /users', () => {
    return request(app.getHttpServer())
      .post('/users')
      .send({ email: 'test@example.com' })
      .expect(201)
      .expect(res => {
        expect(res.body).toHaveProperty('id');
      });
  });
});
```

## Best Practices (2024-2025)

### 1. Interface-based Programming

```typescript
// Define interface
export interface IUserService {
  createUser(dto: CreateUserDto): Promise<User>;
  findUser(id: string): Promise<User>;
}

// Implement interface
@Injectable()
export class UserService implements IUserService {
  // Implementation
}

// Use abstract class for DI (TypeScript limitation)
export abstract class UserServiceBase {
  abstract createUser(dto: CreateUserDto): Promise<User>;
  abstract findUser(id: string): Promise<User>;
}

@Injectable()
export class UserService extends UserServiceBase {
  // Implementation
}

// Provide with token
{
  provide: UserServiceBase,
  useClass: UserService,
}
```

### 2. Avoid Service Locator Pattern

```typescript
// ❌ Bad - Service Locator
@Injectable()
export class UserService {
  getRepository(): UserRepository {
    return this.moduleRef.get(UserRepository);
  }
}

// ✅ Good - Constructor Injection
@Injectable()
export class UserService {
  constructor(private readonly repository: UserRepository) {}
}
```

### 3. Scope Management

```typescript
// Be cautious with request-scoped providers
@Injectable({ scope: Scope.REQUEST })
export class ExpensiveService {
  // Created for every request - performance impact
}

// Consider alternatives
@Injectable()
export class OptimizedService {
  private cache = new Map();
  
  getForRequest(requestId: string) {
    // Manual request isolation
    return this.cache.get(requestId);
  }
}
```

## Performance Considerations

### 1. Singleton vs Request Scope
- Singleton: Shared instance, better performance
- Request: New instance per request, isolation but overhead
- Transient: New instance per injection, highest overhead

### 2. Lazy Loading

```typescript
@Injectable()
export class UserService {
  private heavyService: HeavyService;
  
  constructor(private readonly moduleRef: ModuleRef) {}
  
  async performHeavyOperation() {
    // Lazy load only when needed
    if (!this.heavyService) {
      this.heavyService = await this.moduleRef.resolve(HeavyService);
    }
    return this.heavyService.process();
  }
}
```

## Common Pitfalls and Solutions

### Pitfall: Circular Dependencies
**Solution**: Use `forwardRef()` or refactor to eliminate circular dependency

### Pitfall: Missing Provider
**Solution**: Ensure all dependencies are registered in module providers

### Pitfall: Scope Mismatch
**Solution**: Request-scoped providers can't be injected into singleton providers

### Pitfall: Interface Injection
**Solution**: Use abstract classes or injection tokens for interface-like behavior

## Key Takeaways

1. **Constructor Injection**: Preferred method for dependency injection
2. **Scope Awareness**: Understand performance implications of different scopes
3. **Token-based Injection**: Use for configuration and interface-like patterns
4. **Testing Benefits**: DI makes unit testing straightforward with mocks
5. **Module Organization**: Keep related providers together in modules

## References

- NestJS Official Documentation - Custom Providers
- Dependency Injection in NestJS - Comprehensive Guide
- Understanding IoC and DI in TypeScript
- NestJS Architecture: IoC Container Explained