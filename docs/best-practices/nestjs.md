# NestJS 11.x 最佳实践指南

## 版本信息

- **NestJS**: 11.1.3 (最新稳定版)
- **发布时间**: 2024年
- **主要更新**: 性能优化、新特性增强、微服务改进

---

## 1. NestJS 11.x 新特性

### 1.1 增强的控制台日志系统

NestJS 11 中的 ConsoleLogger 获得了重大升级：

```typescript
import { Logger } from '@nestjs/common';

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  async createUser(userData: CreateUserDto): Promise<User> {
    // 支持JSON格式日志
    this.logger.log({
      message: 'Creating new user',
      userId: userData.email,
      timestamp: new Date().toISOString(),
      context: 'UserService.createUser',
      metadata: {
        requestId: 'req-123',
        source: 'web-api',
      },
    });

    // 更好的嵌套对象格式化
    this.logger.debug({
      userData: {
        email: userData.email,
        profile: {
          name: `${userData.firstName} ${userData.lastName}`,
          preferences: new Map([
            ['theme', 'dark'],
            ['lang', 'en'],
          ]),
        },
      },
    });

    return this.userRepository.save(userData);
  }
}
```

### 1.2 新的 ParseDatePipe

简化日期验证处理：

```typescript
@Controller('users')
export class UserController {
  @Get(':id/activities')
  async getUserActivities(
    @Param('id') id: string,
    @Query('from', ParseDatePipe) fromDate: Date,
    @Query('to', ParseDatePipe) toDate: Date,
    @Query('timezone') timezone: string = 'UTC'
  ): Promise<ActivityResponse> {
    // fromDate 和 toDate 自动转换为 Date 对象
    const activities = await this.userService.getUserActivities(
      id,
      fromDate,
      toDate,
      timezone
    );

    return {
      success: true,
      data: activities,
      period: {
        from: fromDate.toISOString(),
        to: toDate.toISOString(),
      },
    };
  }
}
```

### 1.3 改进的微服务传输器

新增 `unwrap()` 方法直接访问底层客户端：

```typescript
@Injectable()
export class MessageService {
  constructor(
    @Inject('KAFKA_CLIENT') private readonly kafkaClient: ClientKafka,
    @Inject('REDIS_CLIENT') private readonly redisClient: ClientRedis
  ) {}

  async sendKafkaMessage(topic: string, message: any): Promise<void> {
    // 直接访问底层Kafka客户端进行自定义操作
    const kafkaInstance = this.kafkaClient.unwrap();

    await kafkaInstance.send({
      topic,
      messages: [
        {
          value: JSON.stringify(message),
          headers: {
            'content-type': 'application/json',
            timestamp: Date.now().toString(),
          },
        },
      ],
    });
  }

  async getRedisClient(): Promise<any> {
    // 获取原生Redis客户端进行复杂操作
    const redisInstance = this.redisClient.unwrap();
    return redisInstance;
  }
}
```

### 1.4 模块性能优化

NestJS 11 改进了模块不透明键生成过程：

```typescript
// 动态模块性能优化示例
@Module({})
export class DatabaseModule {
  static forRootAsync(options: ConfigurableModuleAsyncOptions): DynamicModule {
    return {
      module: DatabaseModule,
      imports: options.imports || [],
      providers: [
        {
          provide: DATABASE_CONNECTION,
          useFactory: async (configService: ConfigService) => {
            // NestJS 11 使用对象引用生成键，提高启动性能
            return createDatabaseConnection({
              host: configService.get('DB_HOST'),
              port: configService.get('DB_PORT'),
              // 大型动态模块配置
            });
          },
          inject: [ConfigService],
        },
      ],
      exports: [DATABASE_CONNECTION],
      global: true,
    };
  }
}
```

### 1.5 新的 IntrinsicException

控制异常日志记录：

```typescript
import { IntrinsicException } from '@nestjs/common';

@Injectable()
export class UserService {
  async validateUserCredentials(
    email: string,
    password: string
  ): Promise<User> {
    const user = await this.userRepository.findOne({ where: { email } });

    if (!user) {
      // 使用 IntrinsicException 避免自动日志记录敏感信息
      throw new IntrinsicException('Invalid credentials', 'AUTH_FAILED');
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      throw new IntrinsicException('Invalid credentials', 'AUTH_FAILED');
    }

    return user;
  }
}
```

---

## 2. 架构最佳实践

### 2.1 模块化设计原则

#### 功能模块组织

```typescript
// 用户模块 - 遵循单一职责原则
@Module({
  imports: [
    TypeOrmModule.forFeature([User, UserProfile]),
    ConfigModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get('JWT_EXPIRES_IN', '15m'),
        },
      }),
    }),
    // 导入相关的功能模块
    EmailModule,
    FileUploadModule,
  ],
  controllers: [UserController],
  providers: [
    UserService,
    UserRepository,
    LocalStrategy,
    JwtStrategy,
    {
      provide: 'IUserEmailService',
      useClass: UserEmailService,
    },
  ],
  exports: [
    UserService,
    'IUserEmailService', // 导出接口供其他模块使用
  ],
})
export class UserModule {}
```

#### 共享模块设计

```typescript
// 共享模块 - 提供通用服务
@Global()
@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: 'ILogger',
      useFactory: (configService: ConfigService) => {
        return new Logger({
          level: configService.get('LOG_LEVEL', 'info'),
          format: configService.get('LOG_FORMAT', 'json'),
        });
      },
      inject: [ConfigService],
    },
    {
      provide: 'ICacheService',
      useClass: RedisCacheService,
    },
  ],
  exports: ['ILogger', 'ICacheService'],
})
export class SharedModule {}
```

### 2.2 依赖注入最佳实践

#### 接口驱动设计

```typescript
// 定义接口
export interface IUserRepository {
  findByEmail(email: string): Promise<User | null>;
  findById(id: string): Promise<User | null>;
  save(user: User): Promise<User>;
  update(id: string, updates: Partial<User>): Promise<User>;
  delete(id: string): Promise<void>;
}

export interface IEmailService {
  sendWelcomeEmail(user: User): Promise<void>;
  sendPasswordResetEmail(user: User, token: string): Promise<void>;
}

// 实现类
@Injectable()
export class TypeOrmUserRepository implements IUserRepository {
  constructor(
    @InjectRepository(User) private readonly userRepository: Repository<User>
  ) {}

  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { email },
      relations: ['profile'],
    });
  }

  async findById(id: string): Promise<User | null> {
    return this.userRepository.findOne({
      where: { id },
      relations: ['profile'],
    });
  }

  async save(user: User): Promise<User> {
    return this.userRepository.save(user);
  }

  async update(id: string, updates: Partial<User>): Promise<User> {
    await this.userRepository.update(id, updates);
    return this.findById(id);
  }

  async delete(id: string): Promise<void> {
    await this.userRepository.delete(id);
  }
}

// 服务类使用接口
@Injectable()
export class UserService {
  constructor(
    @Inject('IUserRepository') private readonly userRepository: IUserRepository,
    @Inject('IEmailService') private readonly emailService: IEmailService,
    @Inject('ILogger') private readonly logger: ILogger
  ) {}

  async createUser(userData: CreateUserDto): Promise<User> {
    this.logger.log('Creating new user', { email: userData.email });

    const existingUser = await this.userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new ConflictException('User already exists');
    }

    const hashedPassword = await bcrypt.hash(userData.password, 12);
    const user = new User({
      ...userData,
      password: hashedPassword,
    });

    const savedUser = await this.userRepository.save(user);

    // 异步发送欢迎邮件
    this.emailService.sendWelcomeEmail(savedUser).catch(error => {
      this.logger.error('Failed to send welcome email', {
        userId: savedUser.id,
        error: error.message,
      });
    });

    return savedUser;
  }
}
```

### 2.3 中间件和拦截器

#### 请求日志中间件

```typescript
@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  constructor(@Inject('ILogger') private readonly logger: ILogger) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const startTime = Date.now();
    const requestId = randomUUID();

    // 添加请求ID到请求对象
    req['requestId'] = requestId;

    this.logger.log('Incoming request', {
      requestId,
      method: req.method,
      url: req.originalUrl,
      userAgent: req.get('User-Agent'),
      ip: req.ip,
      timestamp: new Date().toISOString(),
    });

    res.on('finish', () => {
      const duration = Date.now() - startTime;

      this.logger.log('Request completed', {
        requestId,
        method: req.method,
        url: req.originalUrl,
        statusCode: res.statusCode,
        duration,
        timestamp: new Date().toISOString(),
      });

      // 性能警告
      if (duration > 1000) {
        this.logger.warn('Slow request detected', {
          requestId,
          method: req.method,
          url: req.originalUrl,
          duration,
        });
      }
    });

    next();
  }
}
```

#### 响应格式化拦截器

```typescript
@Injectable()
export class ResponseFormatInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map(data => {
        const request = context.switchToHttp().getRequest();
        const requestId = request['requestId'];

        return {
          success: true,
          data,
          message: 'Operation completed successfully',
          timestamp: new Date().toISOString(),
          requestId,
        };
      }),
      catchError(error => {
        const request = context.switchToHttp().getRequest();
        const requestId = request['requestId'];

        return throwError(() => ({
          ...error,
          requestId,
        }));
      })
    );
  }
}
```

### 2.4 全局异常处理

```typescript
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(@Inject('ILogger') private readonly logger: ILogger) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const requestId = request['requestId'];

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errorCode = 'INTERNAL_ERROR';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const errorResponse = exception.getResponse();

      if (typeof errorResponse === 'object' && errorResponse !== null) {
        message = (errorResponse as any).message || exception.message;
        errorCode = (errorResponse as any).errorCode || 'HTTP_ERROR';
      } else {
        message = errorResponse as string;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
      errorCode = exception.name;
    }

    const errorResponse = {
      success: false,
      statusCode: status,
      errorCode,
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
      requestId,
    };

    // 记录错误日志
    this.logger.error('Unhandled exception', {
      requestId,
      error: {
        message:
          exception instanceof Error ? exception.message : 'Unknown error',
        stack: exception instanceof Error ? exception.stack : undefined,
        name: exception instanceof Error ? exception.name : 'UnknownError',
      },
      request: {
        method: request.method,
        url: request.url,
        headers: request.headers,
        body: request.body,
        params: request.params,
        query: request.query,
      },
      response: {
        statusCode: status,
      },
    });

    response.status(status).json(errorResponse);
  }
}
```

---

## 3. 性能优化策略

### 3.1 数据库连接优化

```typescript
// 数据库模块配置
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST'),
        port: configService.get('DB_PORT'),
        username: configService.get('DB_USERNAME'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_NAME'),

        // 连接池配置
        extra: {
          max: configService.get('DB_POOL_MAX', 20),
          min: configService.get('DB_POOL_MIN', 5),
          acquire: configService.get('DB_POOL_ACQUIRE', 30000),
          idle: configService.get('DB_POOL_IDLE', 10000),
          evict: configService.get('DB_POOL_EVICT', 1000),
        },

        // 性能优化
        synchronize: false,
        logging:
          configService.get('NODE_ENV') === 'development' ? 'all' : ['error'],
        entities: ['dist/**/*.entity{.ts,.js}'],
        migrations: ['dist/migrations/*{.ts,.js}'],
        migrationsRun: true,

        // 查询优化
        cache: {
          type: 'redis',
          options: {
            host: configService.get('REDIS_HOST'),
            port: configService.get('REDIS_PORT'),
          },
          duration: 30000, // 30秒缓存
        },
      }),
    }),
  ],
})
export class DatabaseModule {}
```

### 3.2 多级缓存实现

```typescript
@Injectable()
export class CacheService {
  private memoryCache = new Map<string, { data: any; expiry: number }>();
  private readonly maxMemoryItems = 1000;

  constructor(
    @Inject('REDIS_CLIENT') private readonly redisClient: Redis,
    @Inject('ILogger') private readonly logger: ILogger
  ) {}

  async get<T>(key: string): Promise<T | null> {
    // 1. 检查内存缓存
    const memoryData = this.memoryCache.get(key);
    if (memoryData && Date.now() < memoryData.expiry) {
      this.logger.debug('Cache hit: memory', { key });
      return memoryData.data;
    }

    // 2. 检查Redis缓存
    try {
      const redisData = await this.redisClient.get(key);
      if (redisData) {
        const parsed = JSON.parse(redisData);

        // 回填内存缓存
        this.setMemoryCache(key, parsed, 60000); // 1分钟

        this.logger.debug('Cache hit: redis', { key });
        return parsed;
      }
    } catch (error) {
      this.logger.error('Redis cache error', { key, error: error.message });
    }

    this.logger.debug('Cache miss', { key });
    return null;
  }

  async set<T>(key: string, value: T, ttl: number = 3600): Promise<void> {
    // 设置Redis缓存
    try {
      await this.redisClient.setex(key, ttl, JSON.stringify(value));
    } catch (error) {
      this.logger.error('Failed to set Redis cache', {
        key,
        error: error.message,
      });
    }

    // 设置内存缓存（较短过期时间）
    const memoryTtl = Math.min(ttl * 1000, 60000); // 最多1分钟
    this.setMemoryCache(key, value, memoryTtl);
  }

  private setMemoryCache<T>(key: string, value: T, ttl: number): void {
    // 内存缓存大小限制
    if (this.memoryCache.size >= this.maxMemoryItems) {
      const oldestKey = this.memoryCache.keys().next().value;
      this.memoryCache.delete(oldestKey);
    }

    this.memoryCache.set(key, {
      data: value,
      expiry: Date.now() + ttl,
    });
  }

  async invalidate(pattern: string): Promise<void> {
    // 清除内存缓存
    for (const key of this.memoryCache.keys()) {
      if (key.includes(pattern)) {
        this.memoryCache.delete(key);
      }
    }

    // 清除Redis缓存
    try {
      const keys = await this.redisClient.keys(`*${pattern}*`);
      if (keys.length > 0) {
        await this.redisClient.del(...keys);
      }
    } catch (error) {
      this.logger.error('Failed to invalidate Redis cache', {
        pattern,
        error: error.message,
      });
    }
  }
}
```

### 3.3 异步队列处理

```typescript
// 队列服务
@Injectable()
export class QueueService {
  constructor(
    @Inject('KAFKA_CLIENT') private readonly kafkaClient: ClientKafka,
    @Inject('ILogger') private readonly logger: ILogger
  ) {}

  async addEmailJob(emailData: {
    to: string;
    subject: string;
    template: string;
    variables: Record<string, any>;
  }): Promise<void> {
    try {
      await this.kafkaClient.emit('email.send', {
        id: randomUUID(),
        timestamp: Date.now(),
        data: emailData,
      });

      this.logger.log('Email job queued', { to: emailData.to });
    } catch (error) {
      this.logger.error('Failed to queue email job', {
        to: emailData.to,
        error: error.message,
      });
      throw error;
    }
  }

  @EventPattern('email.send')
  async handleEmailJob(data: any): Promise<void> {
    const { id, data: emailData } = data;

    try {
      this.logger.log('Processing email job', { id, to: emailData.to });

      // 处理邮件发送逻辑
      await this.sendEmail(emailData);

      this.logger.log('Email job completed', { id, to: emailData.to });
    } catch (error) {
      this.logger.error('Email job failed', {
        id,
        to: emailData.to,
        error: error.message,
      });

      // 重试逻辑或死信队列处理
      await this.handleFailedEmailJob(id, emailData, error);
    }
  }

  private async sendEmail(emailData: any): Promise<void> {
    // 实际邮件发送逻辑
    // 使用邮件服务提供商API
  }

  private async handleFailedEmailJob(
    id: string,
    emailData: any,
    error: Error
  ): Promise<void> {
    // 重试逻辑或发送到死信队列
  }
}
```

---

## 4. 安全最佳实践

### 4.1 身份验证策略

```typescript
// JWT策略
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private configService: ConfigService,
    @Inject('IUserRepository') private userRepository: IUserRepository
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET'),
      issuer: configService.get('JWT_ISSUER'),
      audience: configService.get('JWT_AUDIENCE'),
    });
  }

  async validate(payload: JwtPayload): Promise<User> {
    const { sub: userId, email, iat, exp } = payload;

    // 验证token是否在有效期内
    const now = Math.floor(Date.now() / 1000);
    if (exp <= now) {
      throw new UnauthorizedException('Token expired');
    }

    // 从数据库验证用户
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // 检查用户状态
    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('User account is not active');
    }

    // 检查token版本（用于强制注销）
    if (user.tokenVersion && payload.tokenVersion !== user.tokenVersion) {
      throw new UnauthorizedException('Token version mismatch');
    }

    return user;
  }
}

// 角色和权限守卫
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    @Inject('ILogger') private readonly logger: ILogger
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      this.logger.warn('No user found in request for role check');
      return false;
    }

    const hasRole = requiredRoles.some(role => user.roles?.includes(role));

    if (!hasRole) {
      this.logger.warn('User lacks required roles', {
        userId: user.id,
        userRoles: user.roles,
        requiredRoles,
        endpoint: request.url,
      });
    }

    return hasRole;
  }
}
```

### 4.2 输入验证和清理

```typescript
// 自定义验证管道
@Injectable()
export class ValidationPipe implements PipeTransform<any> {
  constructor(@Inject('ILogger') private readonly logger: ILogger) {}

  async transform(value: any, { metatype }: ArgumentMetadata): Promise<any> {
    if (!metatype || !this.toValidate(metatype)) {
      return value;
    }

    const object = plainToClass(metatype, value);
    const errors = await validate(object, {
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      validateCustomDecorators: true,
    });

    if (errors.length > 0) {
      const errorMessages = this.buildErrorMessage(errors);
      this.logger.warn('Validation failed', { errors: errorMessages, value });
      throw new BadRequestException({
        message: 'Validation failed',
        errors: errorMessages,
      });
    }

    return object;
  }

  private toValidate(metatype: Function): boolean {
    const types: Function[] = [String, Boolean, Number, Array, Object];
    return !types.includes(metatype);
  }

  private buildErrorMessage(errors: ValidationError[]): string[] {
    return errors.flatMap(error => {
      if (error.children && error.children.length > 0) {
        return this.buildErrorMessage(error.children);
      }
      return Object.values(error.constraints || {});
    });
  }
}

// 数据传输对象验证
export class CreateUserDto {
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  @Transform(({ value }) => value?.toLowerCase()?.trim())
  email: string;

  @IsString({ message: 'Password must be a string' })
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @MaxLength(128, { message: 'Password must not exceed 128 characters' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message:
      'Password must contain at least one uppercase letter, one lowercase letter, one number and one special character',
  })
  password: string;

  @IsString({ message: 'First name must be a string' })
  @MinLength(2, { message: 'First name must be at least 2 characters long' })
  @MaxLength(50, { message: 'First name must not exceed 50 characters' })
  @Transform(({ value }) => value?.trim())
  @Matches(/^[a-zA-Z\s]+$/, {
    message: 'First name must contain only letters and spaces',
  })
  firstName: string;

  @IsString({ message: 'Last name must be a string' })
  @MinLength(2, { message: 'Last name must be at least 2 characters long' })
  @MaxLength(50, { message: 'Last name must not exceed 50 characters' })
  @Transform(({ value }) => value?.trim())
  @Matches(/^[a-zA-Z\s]+$/, {
    message: 'Last name must contain only letters and spaces',
  })
  lastName: string;

  @IsOptional()
  @IsEnum(UserRole, { message: 'Invalid user role' })
  role?: UserRole = UserRole.USER;
}
```

---

## 5. 监控和健康检查

### 5.1 健康检查实现

```typescript
@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private db: TypeOrmHealthIndicator,
    @Inject('REDIS_CLIENT') private readonly redisClient: Redis,
    @Inject('ILogger') private readonly logger: ILogger
  ) {}

  @Get()
  @HealthCheck()
  async check(): Promise<HealthCheckResult> {
    try {
      const result = await this.health.check([
        () => this.db.pingCheck('database'),
        () => this.checkRedis(),
        () => this.checkExternalServices(),
      ]);

      this.logger.log('Health check completed', {
        status: result.status,
        info: result.info,
      });

      return result;
    } catch (error) {
      this.logger.error('Health check failed', { error: error.message });
      throw error;
    }
  }

  @HealthCheckError()
  private async checkRedis(): Promise<HealthIndicatorResult> {
    try {
      await this.redisClient.ping();
      return {
        redis: {
          status: 'up',
          message: 'Redis is healthy',
        },
      };
    } catch (error) {
      throw new HealthCheckError('Redis check failed', {
        redis: {
          status: 'down',
          message: error.message,
        },
      });
    }
  }

  @HealthCheckError()
  private async checkExternalServices(): Promise<HealthIndicatorResult> {
    // 检查外部API服务
    const checks = await Promise.allSettled([
      this.checkEmailService(),
      this.checkFileStorageService(),
    ]);

    const results = checks.map((check, index) => {
      const serviceName = ['email', 'storage'][index];
      return check.status === 'fulfilled'
        ? { [serviceName]: check.value }
        : { [serviceName]: { status: 'down', message: check.reason?.message } };
    });

    return Object.assign({}, ...results);
  }

  private async checkEmailService(): Promise<any> {
    // 实现邮件服务健康检查
    return { status: 'up', message: 'Email service is healthy' };
  }

  private async checkFileStorageService(): Promise<any> {
    // 实现文件存储服务健康检查
    return { status: 'up', message: 'File storage service is healthy' };
  }
}
```

---

## 6. 配置管理

### 6.1 环境配置

```typescript
// 配置验证模式
export interface AppConfig {
  port: number;
  nodeEnv: 'development' | 'production' | 'test';
  database: {
    host: string;
    port: number;
    username: string;
    password: string;
    name: string;
  };
  jwt: {
    secret: string;
    refreshSecret: string;
    expiresIn: string;
    refreshExpiresIn: string;
  };
  redis: {
    host: string;
    port: number;
    password?: string;
  };
}

// 配置工厂
export const configFactory = (): AppConfig => ({
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: (process.env.NODE_ENV as any) || 'development',
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || '',
    name: process.env.DB_NAME || 'app_db',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'default-secret',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'default-refresh-secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD,
  },
});

// 配置模块
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configFactory],
      validationSchema: Joi.object({
        NODE_ENV: Joi.string()
          .valid('development', 'production', 'test')
          .default('development'),
        PORT: Joi.number().default(3000),
        DB_HOST: Joi.string().required(),
        DB_PORT: Joi.number().default(5432),
        DB_USERNAME: Joi.string().required(),
        DB_PASSWORD: Joi.string().required(),
        DB_NAME: Joi.string().required(),
        JWT_SECRET: Joi.string().required(),
        JWT_REFRESH_SECRET: Joi.string().required(),
        REDIS_HOST: Joi.string().required(),
        REDIS_PORT: Joi.number().default(6379),
      }),
    }),
  ],
})
export class AppConfigModule {}
```

这份NestJS
11.x最佳实践指南基于官方GitHub发布信息和实际项目经验，提供了完整的架构设计、性能优化和安全实践方案。
