---
research_date: 2025-09-13
version_analyzed: "11.x"
authority_level: high
---

# Performance Optimization in NestJS

## Overview

Performance optimization is critical for building scalable NestJS applications. According to the 2024 Stack Overflow Developer Survey, nearly 75% of developers prioritize scalability and speed. This guide covers comprehensive optimization strategies for NestJS applications.

## Database Optimization

### Query Optimization

```typescript
// Use indexes effectively
@Entity()
@Index(['email'], { unique: true })
@Index(['status', 'createdAt'])
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  email: string;

  @Column()
  status: string;

  @CreateDateColumn()
  createdAt: Date;
}

// Optimize queries with select and relations
@Injectable()
export class UserRepository {
  async findActiveUsers(): Promise<User[]> {
    return this.repository
      .createQueryBuilder('user')
      .select(['user.id', 'user.email', 'user.name'])
      .where('user.status = :status', { status: 'active' })
      .leftJoinAndSelect('user.profile', 'profile')
      .orderBy('user.createdAt', 'DESC')
      .limit(100)
      .getMany();
  }

  // Avoid N+1 queries
  async getUsersWithPosts(): Promise<User[]> {
    return this.repository.find({
      relations: ['posts'], // Eager loading
      take: 50,
    });
  }
}
```

### Connection Pooling

```typescript
// TypeORM connection pooling
TypeOrmModule.forRoot({
  type: 'postgres',
  host: 'localhost',
  port: 5432,
  username: 'user',
  password: 'password',
  database: 'db',
  entities: [__dirname + '/**/*.entity{.ts,.js}'],
  synchronize: false,
  logging: ['error'],
  extra: {
    max: 100, // Maximum number of clients in pool
    min: 10,  // Minimum number of clients in pool
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  },
});
```

### Database Transactions

```typescript
@Injectable()
export class OrderService {
  async createOrderWithItems(
    orderData: CreateOrderDto,
    items: OrderItemDto[]
  ): Promise<Order> {
    return this.dataSource.transaction(async manager => {
      // All operations use the same transaction
      const order = await manager.save(Order, orderData);
      
      const orderItems = items.map(item => ({
        ...item,
        orderId: order.id,
      }));
      
      await manager.save(OrderItem, orderItems);
      await manager.decrement(
        Product,
        { id: In(items.map(i => i.productId)) },
        'stock',
        1
      );
      
      return order;
    });
  }
}
```

## Caching Strategies

### In-Memory Caching

```typescript
import { CacheModule, CacheInterceptor } from '@nestjs/cache-manager';

@Module({
  imports: [
    CacheModule.register({
      ttl: 300, // 5 minutes
      max: 100, // Maximum items in cache
    }),
  ],
})
export class AppModule {}

// Cache interceptor
@Controller('products')
@UseInterceptors(CacheInterceptor)
export class ProductController {
  @Get()
  @CacheKey('all-products')
  @CacheTTL(600) // 10 minutes
  findAll() {
    return this.productService.findAll();
  }
}
```

### Redis Caching

```typescript
import * as redisStore from 'cache-manager-redis-store';

@Module({
  imports: [
    CacheModule.register({
      store: redisStore,
      host: 'localhost',
      port: 6379,
      ttl: 300,
    }),
  ],
})
export class AppModule {}

// Manual cache management
@Injectable()
export class CacheService {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

  async get<T>(key: string): Promise<T | null> {
    return this.cacheManager.get<T>(key);
  }

  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    await this.cacheManager.set(key, value, ttl);
  }

  async del(key: string): Promise<void> {
    await this.cacheManager.del(key);
  }

  async reset(): Promise<void> {
    await this.cacheManager.reset();
  }
}

// Cache-Aside Pattern
@Injectable()
export class UserService {
  constructor(
    private userRepository: UserRepository,
    private cacheService: CacheService
  ) {}

  async findById(id: string): Promise<User> {
    const cacheKey = `user:${id}`;
    
    // Check cache
    const cached = await this.cacheService.get<User>(cacheKey);
    if (cached) {
      return cached;
    }
    
    // Fetch from database
    const user = await this.userRepository.findById(id);
    
    // Update cache
    await this.cacheService.set(cacheKey, user, 3600);
    
    return user;
  }
}
```

### Write-Through Caching

```typescript
@Injectable()
export class WriteThoughCacheService {
  async update(id: string, data: UpdateUserDto): Promise<User> {
    // Update database
    const user = await this.userRepository.update(id, data);
    
    // Update cache immediately
    await this.cacheService.set(`user:${id}`, user);
    
    // Invalidate related caches
    await this.cacheService.del(`user-list`);
    
    return user;
  }
}
```

## Async Processing

### Queue Implementation

```typescript
import { BullModule } from '@nestjs/bull';

@Module({
  imports: [
    BullModule.forRoot({
      redis: {
        host: 'localhost',
        port: 6379,
      },
    }),
    BullModule.registerQueue({
      name: 'email',
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      },
    }),
  ],
})
export class EmailModule {}

// Queue processor
@Processor('email')
export class EmailProcessor {
  @Process()
  async sendEmail(job: Job<EmailJobData>) {
    const { to, subject, body } = job.data;
    // Send email asynchronously
    await this.emailService.send(to, subject, body);
  }
  
  @OnQueueCompleted()
  onCompleted(job: Job) {
    console.log(`Job ${job.id} completed`);
  }
  
  @OnQueueFailed()
  onFailed(job: Job, err: Error) {
    console.error(`Job ${job.id} failed:`, err);
  }
}

// Queue producer
@Injectable()
export class NotificationService {
  constructor(@InjectQueue('email') private emailQueue: Queue) {}
  
  async sendWelcomeEmail(userId: string) {
    await this.emailQueue.add('welcome', {
      userId,
      template: 'welcome',
    }, {
      delay: 5000, // Send after 5 seconds
      priority: 1,
    });
  }
}
```

## Compression

```typescript
import * as compression from 'compression';

// Enable compression
app.use(compression({
  filter: (req, res) => {
    if (req.headers['x-no-compression']) {
      return false;
    }
    return compression.filter(req, res);
  },
  level: 6, // Compression level (0-9)
  threshold: 1024, // Only compress responses > 1KB
}));
```

## Response Optimization

### Pagination

```typescript
export class PaginationDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}

@Injectable()
export class ProductService {
  async findAll(pagination: PaginationDto) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;
    
    const [items, total] = await this.repository.findAndCount({
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });
    
    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
}
```

### Response Transformation

```typescript
@Injectable()
export class TransformInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map(data => ({
        data,
        timestamp: new Date().toISOString(),
        path: context.switchToHttp().getRequest().url,
      })),
    );
  }
}

// Exclude sensitive fields
export class UserResponseDto {
  @Exclude()
  password: string;

  @Expose()
  id: string;

  @Expose()
  email: string;

  @Expose()
  @Transform(({ value }) => value?.toISOString())
  createdAt: Date;
}
```

## Memory Management

### Stream Processing

```typescript
@Controller('export')
export class ExportController {
  @Get('users')
  @Header('Content-Type', 'text/csv')
  @Header('Content-Disposition', 'attachment; filename="users.csv"')
  async exportUsers(@Res() res: Response) {
    const stream = this.userService.getUserStream();
    
    stream.pipe(csv.stringify({
      header: true,
      columns: ['id', 'email', 'name', 'createdAt'],
    })).pipe(res);
  }
}

@Injectable()
export class UserService {
  getUserStream(): Readable {
    return this.repository
      .createQueryBuilder('user')
      .select(['user.id', 'user.email', 'user.name', 'user.createdAt'])
      .stream();
  }
}
```

### Memory Leak Prevention

```typescript
@Injectable()
export class CleanupService implements OnModuleDestroy {
  private intervals: NodeJS.Timeout[] = [];
  private subscriptions: Subscription[] = [];
  
  startPeriodicTask() {
    const interval = setInterval(() => {
      // Periodic task
    }, 60000);
    
    this.intervals.push(interval);
  }
  
  onModuleDestroy() {
    // Clean up intervals
    this.intervals.forEach(interval => clearInterval(interval));
    
    // Unsubscribe from observables
    this.subscriptions.forEach(sub => sub.unsubscribe());
    
    // Clear caches
    this.cacheService.reset();
  }
}
```

## Load Balancing

### Cluster Mode

```typescript
import * as cluster from 'cluster';
import * as os from 'os';

if (cluster.isMaster) {
  const numCPUs = os.cpus().length;
  
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
  
  cluster.on('exit', (worker, code, signal) => {
    console.log(`Worker ${worker.process.pid} died`);
    cluster.fork(); // Replace dead worker
  });
} else {
  async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    await app.listen(3000);
  }
  bootstrap();
}
```

## Monitoring and Profiling

### Performance Monitoring

```typescript
@Injectable()
export class PerformanceInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const start = Date.now();
    const request = context.switchToHttp().getRequest();
    
    return next.handle().pipe(
      tap(() => {
        const duration = Date.now() - start;
        
        // Log slow requests
        if (duration > 1000) {
          console.warn(`Slow request: ${request.method} ${request.url} - ${duration}ms`);
        }
        
        // Send metrics
        this.metricsService.recordResponseTime(
          request.method,
          request.route.path,
          duration
        );
      }),
    );
  }
}
```

### Health Checks

```typescript
@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private db: TypeOrmHealthIndicator,
    private redis: RedisHealthIndicator,
  ) {}

  @Get()
  @HealthCheck()
  check() {
    return this.health.check([
      () => this.db.pingCheck('database'),
      () => this.redis.pingCheck('redis'),
      () => this.checkMemoryUsage(),
    ]);
  }
  
  private checkMemoryUsage() {
    const used = process.memoryUsage();
    const heapUsedMB = Math.round(used.heapUsed / 1024 / 1024);
    
    const isHealthy = heapUsedMB < 500;
    
    return {
      memory: {
        status: isHealthy ? 'up' : 'down',
        heapUsedMB,
      },
    };
  }
}
```

## Best Practices (2024-2025)

1. **Measure First**: Profile before optimizing
2. **Cache Strategically**: Cache expensive operations
3. **Async Everything**: Use queues for heavy operations
4. **Database Efficiency**: Optimize queries and use indexes
5. **Resource Pooling**: Reuse connections and resources
6. **Stream Large Data**: Avoid loading everything into memory
7. **Monitor Continuously**: Track performance metrics

## Key Takeaways

1. **Holistic Approach**: Optimize at all layers
2. **Data-Driven**: Base optimizations on metrics
3. **Trade-offs**: Balance performance with complexity
4. **Scalability**: Design for horizontal scaling
5. **Continuous Improvement**: Regular performance audits

## References

- NestJS Performance Optimization Guide
- Database Query Optimization Strategies
- Redis Caching Best Practices
- Node.js Performance Best Practices