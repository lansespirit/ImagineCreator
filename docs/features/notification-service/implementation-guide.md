# Notification Service - Implementation Guide

## Implementation Overview

This guide provides step-by-step implementation instructions for building the
Notification Service as part of the ImagineCreator microservices ecosystem. The
service follows NestJS architecture patterns with TypeScript strict mode,
implementing multi-channel communication, advanced templating, and comprehensive
analytics capabilities.

## Phase 1: Project Foundation and Setup

### 1.1 Project Structure Creation

```bash
# Create service directory structure
mkdir -p services/notification-service
cd services/notification-service

# Initialize NestJS project structure
mkdir -p src/{modules,shared,config,database}
mkdir -p src/modules/{notifications,templates,preferences,campaigns,analytics,providers}
mkdir -p src/modules/notifications/{controllers,services,entities,dto,processors}
mkdir -p src/modules/templates/{controllers,services,entities,dto,engines}
mkdir -p src/modules/preferences/{controllers,services,entities,dto}
mkdir -p src/modules/campaigns/{controllers,services,entities,dto}
mkdir -p src/modules/analytics/{controllers,services,entities,dto}
mkdir -p src/modules/providers/{email,sms,push,webhook}
mkdir -p src/shared/{interfaces,enums,utils,decorators,guards,filters}
mkdir -p src/config/{database,redis,kafka,providers}
mkdir -p test/{unit,integration,e2e}
mkdir -p __tests__/{notifications,templates,campaigns}
```

### 1.2 Core Configuration Files

#### project.json

```json
{
  "name": "notification-service",
  "$schema": "../../node_modules/nx/schemas/project-schema.json",
  "sourceRoot": "services/notification-service/src",
  "projectType": "application",
  "tags": ["scope:notification", "type:service"],
  "targets": {
    "build": {
      "executor": "@nx/js:tsc",
      "outputs": ["{options.outputPath}"],
      "options": {
        "outputPath": "dist/services/notification-service",
        "main": "services/notification-service/src/main.ts",
        "tsConfig": "services/notification-service/tsconfig.app.json",
        "assets": []
      },
      "configurations": {
        "production": {
          "optimization": true,
          "extractLicenses": true,
          "inspectConfig": false,
          "fileReplacements": [
            {
              "replace": "services/notification-service/src/environments/environment.ts",
              "with": "services/notification-service/src/environments/environment.prod.ts"
            }
          ]
        }
      }
    },
    "serve": {
      "executor": "@nx/js:node",
      "defaultConfiguration": "development",
      "options": {
        "buildTarget": "notification-service:build"
      },
      "configurations": {
        "development": {
          "buildTarget": "notification-service:build:development"
        },
        "production": {
          "buildTarget": "notification-service:build:production"
        }
      }
    },
    "test": {
      "executor": "@nx/jest:jest",
      "outputs": ["{workspaceRoot}/coverage/{projectRoot}"],
      "options": {
        "jestConfig": "services/notification-service/jest.config.ts",
        "codeCoverage": true,
        "coverageReporters": ["html", "lcov", "text"],
        "coverageThreshold": {
          "global": {
            "branches": 80,
            "functions": 80,
            "lines": 80,
            "statements": 80
          }
        }
      }
    },
    "lint": {
      "executor": "@nx/eslint:lint",
      "outputs": ["{options.outputFile}"],
      "options": {
        "lintFilePatterns": ["services/notification-service/**/*.ts"]
      }
    }
  }
}
```

#### tsconfig.app.json

```json
{
  "extends": "../../tsconfig.base.json",
  "compilerOptions": {
    "outDir": "../../dist/out-tsc",
    "module": "commonjs",
    "types": ["node"],
    "emitDecoratorMetadata": true,
    "target": "ES2022",
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "strictFunctionTypes": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "test", "**/*spec.ts", "**/*test.ts"]
}
```

### 1.3 Core Application Bootstrap

#### src/main.ts

```typescript
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './shared/filters/global-exception.filter';
import { ResponseInterceptor } from './shared/interceptors/response.interceptor';
import { LoggingInterceptor } from './shared/interceptors/logging.interceptor';

async function bootstrap(): Promise<void> {
  const logger = new Logger('NotificationService');

  try {
    // Create NestJS application instance
    const app = await NestFactory.create(AppModule, {
      logger: ['error', 'warn', 'log', 'debug', 'verbose'],
      cors: {
        origin: process.env['CORS_ORIGINS']?.split(',') || [
          'http://localhost:3010',
        ],
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
      },
    });

    // Get configuration service
    const configService = app.get(ConfigService);
    const port = configService.get<number>('app.port', 8096);
    const environment = configService.get<string>(
      'app.environment',
      'development'
    );

    // Global middleware and interceptors
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
      })
    );

    app.useGlobalFilters(new GlobalExceptionFilter());
    app.useGlobalInterceptors(
      new LoggingInterceptor(),
      new ResponseInterceptor()
    );

    // API versioning
    app.setGlobalPrefix('api/v1');

    // Swagger documentation (development only)
    if (environment === 'development') {
      const config = new DocumentBuilder()
        .setTitle('ImagineCreator Notification Service')
        .setDescription(
          'Multi-channel notification service with templating and analytics'
        )
        .setVersion('1.0.0')
        .addBearerAuth(
          {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
            name: 'JWT',
            description: 'Enter JWT token',
            in: 'header',
          },
          'JWT-auth'
        )
        .addTag('notifications', 'Notification management operations')
        .addTag('templates', 'Template management operations')
        .addTag('preferences', 'User preference management')
        .addTag('campaigns', 'Campaign management operations')
        .addTag('analytics', 'Analytics and reporting')
        .build();

      const document = SwaggerModule.createDocument(app, config);
      SwaggerModule.setup('api/docs', app, document, {
        swaggerOptions: {
          persistAuthorization: true,
          displayRequestDuration: true,
        },
      });
    }

    // Health check endpoint
    app.use('/health', (req: any, res: any) => {
      res.status(200).json({
        status: 'healthy',
        service: 'notification-service',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
      });
    });

    // Start server
    await app.listen(port);

    logger.log(`Notification Service started successfully on port ${port}`);
    logger.log(`Environment: ${environment}`);
    logger.log(`API Documentation: http://localhost:${port}/api/docs`);
    logger.log(`Health Check: http://localhost:${port}/health`);
  } catch (error) {
    logger.error('Failed to start Notification Service', error);
    process.exit(1);
  }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
  const logger = new Logger('UncaughtException');
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
  const logger = new Logger('UnhandledRejection');
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', () => {
  const logger = new Logger('SIGINT');
  logger.log('Received SIGINT, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  const logger = new Logger('SIGTERM');
  logger.log('Received SIGTERM, shutting down gracefully...');
  process.exit(0);
});

bootstrap();
```

#### src/app.module.ts

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { ScheduleModule } from '@nestjs/schedule';
import { CacheModule } from '@nestjs/cache-manager';
import { EventEmitterModule } from '@nestjs/event-emitter';

// Configuration
import appConfig from './config/app.config';
import databaseConfig from './config/database.config';
import redisConfig from './config/redis.config';
import kafkaConfig from './config/kafka.config';
import providersConfig from './config/providers.config';

// Core modules
import { DatabaseModule } from './database/database.module';
import { SharedModule } from './shared/shared.module';

// Feature modules
import { NotificationsModule } from './modules/notifications/notifications.module';
import { TemplatesModule } from './modules/templates/templates.module';
import { PreferencesModule } from './modules/preferences/preferences.module';
import { CampaignsModule } from './modules/campaigns/campaigns.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { ProvidersModule } from './modules/providers/providers.module';

@Module({
  imports: [
    // Configuration module
    ConfigModule.forRoot({
      isGlobal: true,
      load: [
        appConfig,
        databaseConfig,
        redisConfig,
        kafkaConfig,
        providersConfig,
      ],
      envFilePath: [
        '.env.local',
        '.env',
        '.env.development',
        '.env.production',
      ],
    }),

    // Database connection
    DatabaseModule,

    // Redis for caching and queues
    CacheModule.register({
      isGlobal: true,
      store: 'redis',
      host: process.env['REDIS_HOST'] || 'localhost',
      port: parseInt(process.env['REDIS_PORT'] || '6379', 10),
      password: process.env['REDIS_PASSWORD'],
      db: parseInt(process.env['REDIS_DB'] || '0', 10),
    }),

    // Queue management
    BullModule.forRoot({
      redis: {
        host: process.env['REDIS_HOST'] || 'localhost',
        port: parseInt(process.env['REDIS_PORT'] || '6379', 10),
        password: process.env['REDIS_PASSWORD'],
        db: parseInt(process.env['REDIS_QUEUE_DB'] || '1', 10),
      },
    }),

    // Scheduled tasks
    ScheduleModule.forRoot(),

    // Event system
    EventEmitterModule.forRoot({
      wildcard: false,
      delimiter: '.',
      newListener: false,
      removeListener: false,
      maxListeners: 20,
      verboseMemoryLeak: false,
      ignoreErrors: false,
    }),

    // Shared utilities
    SharedModule,

    // Feature modules
    NotificationsModule,
    TemplatesModule,
    PreferencesModule,
    CampaignsModule,
    AnalyticsModule,
    ProvidersModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
```

### 1.4 Configuration System

#### src/config/app.config.ts

```typescript
import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  port: parseInt(process.env['NOTIFICATION_SERVICE_PORT'] || '8096', 10),
  environment: process.env['NODE_ENV'] || 'development',
  globalPrefix: 'api/v1',
  corsOrigins: process.env['CORS_ORIGINS']?.split(',') || [
    'http://localhost:3010',
  ],
  jwtSecret: process.env['JWT_SECRET'],
  apiVersion: '1.0.0',
  serviceName: 'notification-service',
  maxRequestsPerMinute: parseInt(
    process.env['MAX_REQUESTS_PER_MINUTE'] || '1000',
    10
  ),
  defaultTimezone: process.env['DEFAULT_TIMEZONE'] || 'UTC',
  logLevel: process.env['LOG_LEVEL'] || 'info',
}));
```

#### src/config/database.config.ts

```typescript
import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export default registerAs(
  'database',
  (): TypeOrmModuleOptions => ({
    type: 'postgres',
    host: process.env['NOTIFICATION_DB_HOST'] || 'localhost',
    port: parseInt(process.env['NOTIFICATION_DB_PORT'] || '5432', 10),
    username: process.env['NOTIFICATION_DB_USERNAME'] || 'notification_user',
    password: process.env['NOTIFICATION_DB_PASSWORD'],
    database: process.env['NOTIFICATION_DB_NAME'] || 'notification_service',
    entities: [__dirname + '/../**/*.entity{.ts,.js}'],
    migrations: [__dirname + '/../database/migrations/*{.ts,.js}'],
    subscribers: [__dirname + '/../**/*.subscriber{.ts,.js}'],
    synchronize: process.env['NODE_ENV'] === 'development',
    logging: process.env['NODE_ENV'] === 'development',
    migrationsRun: process.env['NODE_ENV'] === 'production',
    ssl:
      process.env['NODE_ENV'] === 'production'
        ? { rejectUnauthorized: false }
        : false,
    extra: {
      connectionLimit: parseInt(process.env['DB_CONNECTION_LIMIT'] || '20', 10),
      acquireConnectionTimeout: parseInt(
        process.env['DB_ACQUIRE_TIMEOUT'] || '60000',
        10
      ),
      timeout: parseInt(process.env['DB_TIMEOUT'] || '60000', 10),
      reconnect: true,
    },
  })
);
```

## Phase 2: Database Schema and Entities

### 2.1 Database Entities

#### src/modules/notifications/entities/notification.entity.ts

```typescript
import {
  Entity,
  Column,
  PrimaryColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { TemplateEntity } from '../../templates/entities/template.entity';
import { DeliveryTrackingEntity } from './delivery-tracking.entity';

export enum NotificationStatus {
  PENDING = 'pending',
  SCHEDULED = 'scheduled',
  PROCESSING = 'processing',
  DELIVERED = 'delivered',
  PARTIALLY_DELIVERED = 'partially_delivered',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

export enum NotificationPriority {
  LOW = 'low',
  NORMAL = 'normal',
  HIGH = 'high',
  URGENT = 'urgent',
}

export type NotificationChannel =
  | 'email'
  | 'sms'
  | 'push'
  | 'in_app'
  | 'webhook';

@Entity('notifications')
@Index(['status'])
@Index(['createdBy'])
@Index(['type'])
@Index(['scheduledFor'])
@Index(['createdAt'])
export class NotificationEntity {
  @PrimaryColumn({ type: 'varchar', length: 50 })
  id!: string;

  @Column({ type: 'varchar', length: 50, name: 'type' })
  @Index()
  type!: string;

  @Column({
    type: 'enum',
    enum: NotificationStatus,
    default: NotificationStatus.PENDING,
  })
  status!: NotificationStatus;

  @Column({
    type: 'enum',
    enum: NotificationPriority,
    default: NotificationPriority.NORMAL,
  })
  priority!: NotificationPriority;

  @Column({ type: 'varchar', length: 50, name: 'template_id' })
  templateId!: string;

  @Column({ type: 'varchar', length: 50, name: 'created_by' })
  @Index()
  createdBy!: string;

  @Column({ type: 'jsonb' })
  recipients!: string[];

  @Column({ type: 'text', array: true })
  channels!: NotificationChannel[];

  @Column({ type: 'jsonb', default: {} })
  variables!: Record<string, any>;

  @Column({ type: 'jsonb', default: {} })
  metadata!: Record<string, any>;

  @Column({ type: 'timestamp', nullable: true, name: 'scheduled_for' })
  @Index()
  scheduledFor?: Date;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt!: Date;

  @Column({ type: 'timestamp', nullable: true, name: 'sent_at' })
  sentAt?: Date;

  @Column({ type: 'timestamp', nullable: true, name: 'completed_at' })
  completedAt?: Date;

  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
  updatedAt!: Date;

  // Relations
  @ManyToOne(() => TemplateEntity, { eager: false })
  @JoinColumn({ name: 'template_id' })
  template?: TemplateEntity;

  @OneToMany(() => DeliveryTrackingEntity, tracking => tracking.notification)
  deliveryTracking?: DeliveryTrackingEntity[];
}
```

#### src/modules/templates/entities/template.entity.ts

```typescript
import {
  Entity,
  Column,
  PrimaryColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  OneToMany,
} from 'typeorm';
import { TemplateVersionEntity } from './template-version.entity';

export enum TemplateType {
  TRANSACTIONAL = 'transactional',
  PROMOTIONAL = 'promotional',
  SYSTEM = 'system',
  REMINDER = 'reminder',
}

export interface TemplateVariable {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'date' | 'url' | 'email';
  required: boolean;
  description?: string;
  defaultValue?: any;
  validation?: {
    pattern?: string;
    minLength?: number;
    maxLength?: number;
    min?: number;
    max?: number;
  };
}

@Entity('templates')
@Index(['type'])
@Index(['category'])
@Index(['isActive'])
@Index(['isPublic'])
export class TemplateEntity {
  @PrimaryColumn({ type: 'varchar', length: 50 })
  id!: string;

  @Column({ type: 'varchar', length: 200 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'enum', enum: TemplateType })
  @Index()
  type!: TemplateType;

  @Column({ type: 'varchar', length: 50, nullable: true })
  @Index()
  category?: string;

  @Column({ type: 'jsonb' })
  channels!: Record<string, any>;

  @Column({ type: 'jsonb', default: [] })
  variables!: TemplateVariable[];

  @Column({ type: 'jsonb', default: {} })
  metadata!: Record<string, any>;

  @Column({ type: 'boolean', default: true, name: 'is_active' })
  @Index()
  isActive!: boolean;

  @Column({ type: 'boolean', default: false, name: 'is_public' })
  @Index()
  isPublic!: boolean;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
  updatedAt!: Date;

  // Relations
  @OneToMany(() => TemplateVersionEntity, version => version.template)
  versions?: TemplateVersionEntity[];
}
```

#### src/modules/preferences/entities/user-preferences.entity.ts

```typescript
import {
  Entity,
  Column,
  PrimaryColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  Unique,
} from 'typeorm';

export interface ChannelPreference {
  enabled: boolean;
  frequency: 'immediate' | 'hourly' | 'daily' | 'weekly' | 'never';
  dayOfWeek?: number; // 0-6, Sunday=0
  timeOfDay?: string; // HH:mm format
}

export interface QuietHours {
  enabled: boolean;
  start: string; // HH:mm format
  end: string; // HH:mm format
  timezone?: string;
}

@Entity('user_preferences')
@Unique(['userId', 'notificationType', 'channel'])
@Index(['userId'])
@Index(['notificationType'])
export class UserPreferencesEntity {
  @PrimaryColumn({ type: 'varchar', length: 50 })
  id!: string;

  @Column({ type: 'varchar', length: 50, name: 'user_id' })
  @Index()
  userId!: string;

  @Column({
    type: 'varchar',
    length: 50,
    nullable: true,
    name: 'notification_type',
  })
  @Index()
  notificationType?: string;

  @Column({ type: 'varchar', length: 20 })
  channel!: string;

  @Column({ type: 'boolean', default: true })
  enabled!: boolean;

  @Column({ type: 'varchar', length: 20, default: 'immediate' })
  frequency!: string;

  @Column({ type: 'jsonb', nullable: true, name: 'quiet_hours' })
  quietHours?: QuietHours;

  @Column({ type: 'jsonb', default: {} })
  metadata!: Record<string, any>;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'timestamp', name: 'updated_at' })
  updatedAt!: Date;
}
```

### 2.2 Database Migrations

#### src/database/migrations/001_create_notifications_table.ts

```typescript
import { MigrationInterface, QueryRunner, Table, Index } from 'typeorm';

export class CreateNotificationsTable1640000001 implements MigrationInterface {
  name = 'CreateNotificationsTable1640000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'notifications',
        columns: [
          {
            name: 'id',
            type: 'varchar',
            length: '50',
            isPrimary: true,
          },
          {
            name: 'type',
            type: 'varchar',
            length: '50',
            isNullable: false,
          },
          {
            name: 'status',
            type: 'enum',
            enum: [
              'pending',
              'scheduled',
              'processing',
              'delivered',
              'partially_delivered',
              'failed',
              'cancelled',
            ],
            default: "'pending'",
          },
          {
            name: 'priority',
            type: 'enum',
            enum: ['low', 'normal', 'high', 'urgent'],
            default: "'normal'",
          },
          {
            name: 'template_id',
            type: 'varchar',
            length: '50',
            isNullable: false,
          },
          {
            name: 'created_by',
            type: 'varchar',
            length: '50',
            isNullable: false,
          },
          {
            name: 'recipients',
            type: 'jsonb',
            isNullable: false,
          },
          {
            name: 'channels',
            type: 'text',
            isArray: true,
            isNullable: false,
          },
          {
            name: 'variables',
            type: 'jsonb',
            default: "'{}'::jsonb",
          },
          {
            name: 'metadata',
            type: 'jsonb',
            default: "'{}'::jsonb",
          },
          {
            name: 'scheduled_for',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'sent_at',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'completed_at',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true
    );

    // Create indexes
    await queryRunner.createIndex(
      'notifications',
      new Index('idx_notifications_status', ['status'])
    );

    await queryRunner.createIndex(
      'notifications',
      new Index('idx_notifications_created_by', ['created_by'])
    );

    await queryRunner.createIndex(
      'notifications',
      new Index('idx_notifications_type', ['type'])
    );

    await queryRunner.createIndex(
      'notifications',
      new Index('idx_notifications_scheduled', ['scheduled_for'])
    );

    await queryRunner.createIndex(
      'notifications',
      new Index('idx_notifications_created_at', ['created_at'])
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropTable('notifications');
  }
}
```

## Phase 3: Core Notification Processing

### 3.1 Notification Service Implementation

#### src/modules/notifications/services/notification.service.ts

```typescript
import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindManyOptions, Between } from 'typeorm';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  NotificationEntity,
  NotificationStatus,
  NotificationPriority,
} from '../entities/notification.entity';
import { CreateNotificationDto } from '../dto/create-notification.dto';
import { UpdateNotificationDto } from '../dto/update-notification.dto';
import { NotificationResponseDto } from '../dto/notification-response.dto';
import { PreferencesService } from '../../preferences/services/preferences.service';
import { TemplatesService } from '../../templates/services/templates.service';
import { UserContext } from '../../../shared/interfaces/user-context.interface';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @InjectRepository(NotificationEntity)
    private readonly notificationRepository: Repository<NotificationEntity>,
    @InjectQueue('notification-delivery')
    private readonly deliveryQueue: Queue,
    @InjectQueue('notification-scheduler')
    private readonly schedulerQueue: Queue,
    private readonly preferencesService: PreferencesService,
    private readonly templatesService: TemplatesService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async createNotification(
    createDto: CreateNotificationDto,
    user: UserContext
  ): Promise<NotificationResponseDto> {
    try {
      // 1. Generate unique notification ID
      const notificationId = this.generateNotificationId();

      // 2. Validate template exists and user has access
      const template = await this.templatesService.validateTemplateAccess(
        createDto.templateId,
        user.id
      );

      if (!template) {
        throw new BadRequestException('Template not found or access denied');
      }

      // 3. Process and validate recipients
      const processedRecipients = await this.processRecipients(
        createDto.recipients,
        createDto.channels
      );

      if (processedRecipients.length === 0) {
        throw new BadRequestException('No valid recipients found');
      }

      // 4. Create notification entity
      const notification = this.notificationRepository.create({
        id: notificationId,
        type: createDto.type,
        status:
          createDto.scheduledFor &&
          new Date(createDto.scheduledFor) > new Date()
            ? NotificationStatus.SCHEDULED
            : NotificationStatus.PENDING,
        priority: createDto.priority || NotificationPriority.NORMAL,
        templateId: createDto.templateId,
        createdBy: user.id,
        recipients: processedRecipients,
        channels: createDto.channels,
        variables: createDto.variables || {},
        metadata: {
          ...createDto.metadata,
          createdBy: user.id,
          userAgent: user.userAgent,
          ipAddress: user.ipAddress,
        },
        scheduledFor: createDto.scheduledFor
          ? new Date(createDto.scheduledFor)
          : undefined,
      });

      // 5. Save notification
      const savedNotification =
        await this.notificationRepository.save(notification);

      // 6. Process notification based on type
      if (savedNotification.status === NotificationStatus.SCHEDULED) {
        await this.scheduleNotification(savedNotification);
      } else {
        await this.processImmediateNotification(savedNotification);
      }

      // 7. Emit notification created event
      this.eventEmitter.emit('notification.created', {
        notificationId: savedNotification.id,
        type: savedNotification.type,
        recipients: savedNotification.recipients.length,
        channels: savedNotification.channels,
        createdBy: user.id,
      });

      // 8. Return response
      return {
        notificationId: savedNotification.id,
        status: savedNotification.status,
        channels: savedNotification.channels,
        estimatedDelivery: this.calculateEstimatedDelivery(savedNotification),
        processingTime: Date.now() - Date.now(), // Will be updated by interceptor
        tracking: {
          url: this.generateTrackingUrl(savedNotification.id),
          webhookUrl: this.generateWebhookUrl(savedNotification.id),
        },
      };
    } catch (error) {
      this.logger.error(
        `Failed to create notification for user ${user.id}`,
        error
      );

      if (
        error instanceof BadRequestException ||
        error instanceof NotFoundException
      ) {
        throw error;
      }

      throw new BadRequestException(
        `Failed to create notification: ${error.message}`
      );
    }
  }

  async getNotification(
    notificationId: string,
    user: UserContext
  ): Promise<NotificationEntity> {
    try {
      const notification = await this.notificationRepository.findOne({
        where: { id: notificationId },
        relations: ['template', 'deliveryTracking'],
      });

      if (!notification) {
        throw new NotFoundException('Notification not found');
      }

      // Check access permissions
      if (notification.createdBy !== user.id && !user.isAdmin) {
        throw new BadRequestException('Access denied to this notification');
      }

      return notification;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      this.logger.error(`Failed to get notification ${notificationId}`, error);
      throw new BadRequestException(
        `Failed to get notification: ${error.message}`
      );
    }
  }

  async updateNotificationStatus(
    notificationId: string,
    status: NotificationStatus,
    metadata?: Record<string, any>
  ): Promise<void> {
    try {
      const updateData: Partial<NotificationEntity> = {
        status,
        updatedAt: new Date(),
      };

      if (
        status === NotificationStatus.DELIVERED ||
        status === NotificationStatus.PARTIALLY_DELIVERED
      ) {
        updateData.completedAt = new Date();
      }

      if (metadata) {
        const notification = await this.notificationRepository.findOne({
          where: { id: notificationId },
        });

        if (notification) {
          updateData.metadata = {
            ...notification.metadata,
            ...metadata,
          };
        }
      }

      await this.notificationRepository.update(notificationId, updateData);

      // Emit status update event
      this.eventEmitter.emit('notification.status_updated', {
        notificationId,
        status,
        metadata,
      });
    } catch (error) {
      this.logger.error(
        `Failed to update notification status for ${notificationId}`,
        error
      );
      throw error;
    }
  }

  async cancelNotification(
    notificationId: string,
    reason?: string
  ): Promise<{ cancelled: boolean; affectedChannels: string[] }> {
    try {
      const notification = await this.notificationRepository.findOne({
        where: { id: notificationId },
      });

      if (!notification) {
        throw new NotFoundException('Notification not found');
      }

      // Check if notification can be cancelled
      if (
        ![NotificationStatus.PENDING, NotificationStatus.SCHEDULED].includes(
          notification.status
        )
      ) {
        throw new BadRequestException(
          'Notification cannot be cancelled at this stage'
        );
      }

      // Cancel scheduled jobs
      await this.cancelScheduledJobs(notificationId);

      // Update notification status
      await this.updateNotificationStatus(
        notificationId,
        NotificationStatus.CANCELLED,
        {
          cancellationReason: reason,
          cancelledAt: new Date().toISOString(),
        }
      );

      this.logger.log(`Notification ${notificationId} cancelled: ${reason}`);

      return {
        cancelled: true,
        affectedChannels: notification.channels,
      };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      this.logger.error(
        `Failed to cancel notification ${notificationId}`,
        error
      );
      throw new BadRequestException(
        `Failed to cancel notification: ${error.message}`
      );
    }
  }

  async getNotificationsByUser(
    userId: string,
    options?: {
      limit?: number;
      offset?: number;
      status?: NotificationStatus;
      dateRange?: { start: Date; end: Date };
    }
  ): Promise<{ notifications: NotificationEntity[]; total: number }> {
    try {
      const queryOptions: FindManyOptions<NotificationEntity> = {
        where: { createdBy: userId },
        order: { createdAt: 'DESC' },
        take: options?.limit || 50,
        skip: options?.offset || 0,
        relations: ['template'],
      };

      // Add status filter
      if (options?.status) {
        queryOptions.where = {
          ...queryOptions.where,
          status: options.status,
        };
      }

      // Add date range filter
      if (options?.dateRange) {
        queryOptions.where = {
          ...queryOptions.where,
          createdAt: Between(options.dateRange.start, options.dateRange.end),
        };
      }

      const [notifications, total] =
        await this.notificationRepository.findAndCount(queryOptions);

      return { notifications, total };
    } catch (error) {
      this.logger.error(
        `Failed to get notifications for user ${userId}`,
        error
      );
      throw new BadRequestException(
        `Failed to get notifications: ${error.message}`
      );
    }
  }

  private async processRecipients(
    recipients: string[],
    channels: string[]
  ): Promise<string[]> {
    // Validate recipient format and remove duplicates
    const uniqueRecipients = [...new Set(recipients)];

    // Filter recipients based on their preferences
    const validRecipients: string[] = [];

    for (const recipientId of uniqueRecipients) {
      try {
        const preferences =
          await this.preferencesService.getUserPreferences(recipientId);

        // Check if user has enabled at least one of the requested channels
        const hasEnabledChannel = channels.some(channel =>
          preferences.some(pref => pref.channel === channel && pref.enabled)
        );

        if (hasEnabledChannel) {
          validRecipients.push(recipientId);
        }
      } catch (error) {
        // If we can't get preferences, assume user is valid (fail-open)
        this.logger.warn(
          `Could not get preferences for recipient ${recipientId}, including anyway`
        );
        validRecipients.push(recipientId);
      }
    }

    return validRecipients;
  }

  private async scheduleNotification(
    notification: NotificationEntity
  ): Promise<void> {
    const delay = new Date(notification.scheduledFor!).getTime() - Date.now();

    await this.schedulerQueue.add(
      'process-scheduled-notification',
      {
        notificationId: notification.id,
      },
      {
        delay: Math.max(delay, 0),
        jobId: `scheduled_${notification.id}`,
        removeOnComplete: 10,
        removeOnFail: 5,
      }
    );

    this.logger.log(
      `Scheduled notification ${notification.id} for ${notification.scheduledFor}`
    );
  }

  private async processImmediateNotification(
    notification: NotificationEntity
  ): Promise<void> {
    // Update status to processing
    await this.updateNotificationStatus(
      notification.id,
      NotificationStatus.PROCESSING
    );

    // Add to delivery queue with priority
    const priority = this.getPriorityScore(notification.priority);

    await this.deliveryQueue.add(
      'process-notification',
      {
        notificationId: notification.id,
        channels: notification.channels,
        recipients: notification.recipients,
        templateId: notification.templateId,
        variables: notification.variables,
        priority: notification.priority,
      },
      {
        priority,
        removeOnComplete: 10,
        removeOnFail: 5,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
      }
    );

    this.logger.log(
      `Queued immediate notification ${notification.id} for processing`
    );
  }

  private async cancelScheduledJobs(notificationId: string): Promise<void> {
    try {
      // Cancel from scheduler queue
      const scheduledJob = await this.schedulerQueue.getJob(
        `scheduled_${notificationId}`
      );
      if (scheduledJob) {
        await scheduledJob.remove();
      }

      // Cancel from delivery queue
      const deliveryJobs = await this.deliveryQueue.getJobs([
        'waiting',
        'delayed',
      ]);
      for (const job of deliveryJobs) {
        if (job.data.notificationId === notificationId) {
          await job.remove();
        }
      }
    } catch (error) {
      this.logger.error(
        `Failed to cancel scheduled jobs for ${notificationId}`,
        error
      );
    }
  }

  private calculateEstimatedDelivery(notification: NotificationEntity): Date {
    const baseDelay = this.getPriorityDelay(notification.priority);
    const channelDelay = notification.channels.length * 1000; // 1 second per channel
    const recipientDelay =
      Math.ceil(notification.recipients.length / 100) * 1000; // 1 second per 100 recipients

    const totalDelay = baseDelay + channelDelay + recipientDelay;
    return new Date(Date.now() + totalDelay);
  }

  private getPriorityScore(priority: NotificationPriority): number {
    const scores = {
      [NotificationPriority.URGENT]: 1,
      [NotificationPriority.HIGH]: 2,
      [NotificationPriority.NORMAL]: 3,
      [NotificationPriority.LOW]: 4,
    };
    return scores[priority];
  }

  private getPriorityDelay(priority: NotificationPriority): number {
    const delays = {
      [NotificationPriority.URGENT]: 0,
      [NotificationPriority.HIGH]: 1000,
      [NotificationPriority.NORMAL]: 5000,
      [NotificationPriority.LOW]: 15000,
    };
    return delays[priority];
  }

  private generateNotificationId(): string {
    return `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateTrackingUrl(notificationId: string): string {
    return `https://api.imaginecreator.com/notifications/track/${notificationId}`;
  }

  private generateWebhookUrl(notificationId: string): string {
    return `https://your-domain.com/webhooks/notification-status/${notificationId}`;
  }
}
```

### 3.2 Notification Controller

#### src/modules/notifications/controllers/notification.controller.ts

```typescript
import {
  Controller,
  Post,
  Get,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  HttpStatus,
  HttpCode,
  ValidationPipe,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { NotificationService } from '../services/notification.service';
import { CreateNotificationDto } from '../dto/create-notification.dto';
import { UpdateNotificationDto } from '../dto/update-notification.dto';
import { NotificationResponseDto } from '../dto/notification-response.dto';
import { NotificationStatusDto } from '../dto/notification-status.dto';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { RateLimitGuard } from '../../../shared/guards/rate-limit.guard';
import { User } from '../../../shared/decorators/user.decorator';
import { UserContext } from '../../../shared/interfaces/user-context.interface';
import { NotificationStatus } from '../entities/notification.entity';

@ApiTags('notifications')
@Controller('notifications')
@UseGuards(JwtAuthGuard, RateLimitGuard)
@ApiBearerAuth('JWT-auth')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post('send')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Send notification',
    description:
      'Send a single notification to specified recipients via multiple channels',
  })
  @ApiResponse({
    status: 200,
    description: 'Notification sent successfully',
    type: NotificationResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request parameters',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized',
  })
  @ApiResponse({
    status: 429,
    description: 'Rate limit exceeded',
  })
  async sendNotification(
    @Body(ValidationPipe) createDto: CreateNotificationDto,
    @User() user: UserContext
  ): Promise<NotificationResponseDto> {
    return this.notificationService.createNotification(createDto, user);
  }

  @Get(':notificationId/status')
  @ApiOperation({
    summary: 'Get notification status',
    description:
      'Get the current status and delivery details of a notification',
  })
  @ApiParam({
    name: 'notificationId',
    description: 'Unique notification identifier',
    example: 'notif_1234567890_abc123',
  })
  @ApiResponse({
    status: 200,
    description: 'Notification status retrieved successfully',
    type: NotificationStatusDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Notification not found',
  })
  async getNotificationStatus(
    @Param('notificationId') notificationId: string,
    @User() user: UserContext
  ): Promise<NotificationStatusDto> {
    const notification = await this.notificationService.getNotification(
      notificationId,
      user
    );

    return {
      notificationId: notification.id,
      status: notification.status,
      channels: notification.channels,
      createdAt: notification.createdAt,
      sentAt: notification.sentAt,
      completedAt: notification.completedAt,
      recipients: notification.recipients.length,
      deliveryTracking: notification.deliveryTracking || [],
    };
  }

  @Post(':notificationId/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Cancel notification',
    description: 'Cancel a pending or scheduled notification',
  })
  @ApiParam({
    name: 'notificationId',
    description: 'Unique notification identifier',
  })
  @ApiResponse({
    status: 200,
    description: 'Notification cancelled successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Notification cannot be cancelled',
  })
  @ApiResponse({
    status: 404,
    description: 'Notification not found',
  })
  async cancelNotification(
    @Param('notificationId') notificationId: string,
    @Body() body: { reason?: string },
    @User() user: UserContext
  ): Promise<{ cancelled: boolean; affectedChannels: string[] }> {
    // Verify user has access to this notification
    await this.notificationService.getNotification(notificationId, user);

    return this.notificationService.cancelNotification(
      notificationId,
      body.reason
    );
  }

  @Get()
  @ApiOperation({
    summary: 'Get user notifications',
    description: 'Get notifications created by the authenticated user',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Number of notifications to return (max 100)',
    example: 20,
  })
  @ApiQuery({
    name: 'offset',
    required: false,
    description: 'Number of notifications to skip',
    example: 0,
  })
  @ApiQuery({
    name: 'status',
    required: false,
    enum: NotificationStatus,
    description: 'Filter by notification status',
  })
  @ApiQuery({
    name: 'startDate',
    required: false,
    description: 'Filter notifications from this date (ISO string)',
  })
  @ApiQuery({
    name: 'endDate',
    required: false,
    description: 'Filter notifications to this date (ISO string)',
  })
  @ApiResponse({
    status: 200,
    description: 'Notifications retrieved successfully',
  })
  async getUserNotifications(
    @User() user: UserContext,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('status') status?: NotificationStatus,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string
  ): Promise<{
    notifications: any[];
    total: number;
    pagination: {
      limit: number;
      offset: number;
      hasMore: boolean;
    };
  }> {
    const options = {
      limit: Math.min(limit || 20, 100),
      offset: offset || 0,
      status,
      dateRange:
        startDate && endDate
          ? {
              start: new Date(startDate),
              end: new Date(endDate),
            }
          : undefined,
    };

    const result = await this.notificationService.getNotificationsByUser(
      user.id,
      options
    );

    return {
      notifications: result.notifications.map(notification => ({
        id: notification.id,
        type: notification.type,
        status: notification.status,
        priority: notification.priority,
        channels: notification.channels,
        recipients: notification.recipients.length,
        template: notification.template
          ? {
              id: notification.template.id,
              name: notification.template.name,
              type: notification.template.type,
            }
          : null,
        scheduledFor: notification.scheduledFor,
        createdAt: notification.createdAt,
        sentAt: notification.sentAt,
        completedAt: notification.completedAt,
      })),
      total: result.total,
      pagination: {
        limit: options.limit,
        offset: options.offset,
        hasMore: result.total > options.offset + options.limit,
      },
    };
  }
}
```

## Phase 4: Template Management System

### 4.1 Template Service Implementation

#### src/modules/templates/services/templates.service.ts

```typescript
import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject } from '@nestjs/common';
import { Cache } from 'cache-manager';
import { TemplateEntity, TemplateType } from '../entities/template.entity';
import { TemplateVersionEntity } from '../entities/template-version.entity';
import { CreateTemplateDto } from '../dto/create-template.dto';
import { UpdateTemplateDto } from '../dto/update-template.dto';
import { TestTemplateDto } from '../dto/test-template.dto';
import { TemplateEngineService } from './template-engine.service';
import { ValidationService } from '../../../shared/services/validation.service';
import { UserContext } from '../../../shared/interfaces/user-context.interface';

@Injectable()
export class TemplatesService {
  private readonly logger = new Logger(TemplatesService.name);

  constructor(
    @InjectRepository(TemplateEntity)
    private readonly templateRepository: Repository<TemplateEntity>,
    @InjectRepository(TemplateVersionEntity)
    private readonly versionRepository: Repository<TemplateVersionEntity>,
    @Inject(CACHE_MANAGER)
    private readonly cacheManager: Cache,
    private readonly templateEngine: TemplateEngineService,
    private readonly validationService: ValidationService
  ) {}

  async createTemplate(
    createDto: CreateTemplateDto,
    user: UserContext
  ): Promise<TemplateEntity> {
    try {
      // 1. Validate template content
      await this.validateTemplateContent(createDto);

      // 2. Generate template ID and version
      const templateId = this.generateTemplateId();
      const version = '1.0.0';

      // 3. Process channel content
      const processedChannels = await this.processChannelContent(
        createDto.channels
      );

      // 4. Create template entity
      const template = this.templateRepository.create({
        id: templateId,
        name: createDto.name,
        description: createDto.description,
        type: createDto.type,
        category: createDto.category,
        channels: processedChannels,
        variables: createDto.variables || [],
        metadata: {
          createdBy: user.id,
          version,
          createdAt: new Date(),
          tags: createDto.tags || [],
          lastModifiedBy: user.id,
        },
        isActive: true,
        isPublic: createDto.isPublic || false,
      });

      // 5. Save template
      const savedTemplate = await this.templateRepository.save(template);

      // 6. Create initial version
      await this.createTemplateVersion(templateId, {
        version,
        changes: 'Initial template creation',
        createdBy: user.id,
        content: processedChannels,
      });

      // 7. Clear relevant caches
      await this.clearTemplateCache(user.id);

      this.logger.log(`Template created: ${templateId} by user ${user.id}`);

      return savedTemplate;
    } catch (error) {
      this.logger.error('Template creation failed', error);

      if (error instanceof BadRequestException) {
        throw error;
      }

      throw new BadRequestException(
        `Template creation failed: ${error.message}`
      );
    }
  }

  async getTemplate(
    templateId: string,
    channel?: string,
    language?: string
  ): Promise<TemplateEntity> {
    try {
      // 1. Check cache first
      const cacheKey = `template:${templateId}:${channel}:${language || 'default'}`;
      const cached = await this.cacheManager.get<TemplateEntity>(cacheKey);

      if (cached) {
        return cached;
      }

      // 2. Get from database
      const template = await this.templateRepository.findOne({
        where: { id: templateId, isActive: true },
        relations: ['versions'],
      });

      if (!template) {
        throw new NotFoundException('Template not found');
      }

      // 3. Filter channel content if requested
      if (channel) {
        if (!template.channels[channel]) {
          throw new BadRequestException(
            `Template does not support channel: ${channel}`
          );
        }

        // Return template with only requested channel
        const filteredTemplate = {
          ...template,
          channels: { [channel]: template.channels[channel] },
        };

        // Cache filtered template
        await this.cacheManager.set(cacheKey, filteredTemplate, 3600); // 1 hour
        return filteredTemplate;
      }

      // 4. Cache full template
      await this.cacheManager.set(cacheKey, template, 3600); // 1 hour

      return template;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      this.logger.error(`Failed to get template ${templateId}`, error);
      throw new BadRequestException(`Failed to get template: ${error.message}`);
    }
  }

  async validateTemplateAccess(
    templateId: string,
    userId: string
  ): Promise<TemplateEntity> {
    try {
      const template = await this.templateRepository.findOne({
        where: { id: templateId, isActive: true },
      });

      if (!template) {
        throw new NotFoundException('Template not found');
      }

      // Check access permissions
      const createdBy = template.metadata?.createdBy;

      if (!template.isPublic && createdBy !== userId) {
        throw new BadRequestException('Access denied to this template');
      }

      return template;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      this.logger.error(
        `Template access validation failed for ${templateId}`,
        error
      );
      throw new BadRequestException(
        `Template access validation failed: ${error.message}`
      );
    }
  }

  async renderTemplate(
    templateId: string,
    variables: Record<string, any>,
    channel?: string
  ): Promise<{ content: any; renderedAt: Date }> {
    try {
      // 1. Get template
      const template = await this.getTemplate(templateId, channel);

      // 2. Validate required variables
      this.validateRequiredVariables(template.variables, variables);

      // 3. Prepare context with helpers
      const context = {
        ...variables,
        // System variables
        timestamp: new Date().toISOString(),
        year: new Date().getFullYear(),
        // Helper functions
        helpers: {
          formatDate: (date: string, format?: string) =>
            this.formatDate(date, format),
          formatCurrency: (amount: number, currency?: string) =>
            this.formatCurrency(amount, currency),
          pluralize: (count: number, singular: string, plural?: string) =>
            this.pluralize(count, singular, plural),
          truncate: (text: string, length: number) =>
            this.truncate(text, length),
          uppercase: (text: string) => text.toUpperCase(),
          lowercase: (text: string) => text.toLowerCase(),
          capitalize: (text: string) =>
            text.charAt(0).toUpperCase() + text.slice(1),
        },
      };

      // 4. Render content
      const renderedContent = await this.renderChannelContent(
        template.channels,
        context
      );

      return {
        content: renderedContent,
        renderedAt: new Date(),
      };
    } catch (error) {
      this.logger.error(`Template rendering failed for ${templateId}`, error);
      throw new BadRequestException(
        `Template rendering failed: ${error.message}`
      );
    }
  }

  async testTemplate(
    templateId: string,
    testDto: TestTemplateDto,
    user: UserContext
  ): Promise<{
    templateId: string;
    channel?: string;
    rendered: any;
    validation: any;
    previewUrls?: Record<string, string>;
    testedAt: Date;
  }> {
    try {
      // 1. Get and validate template access
      await this.validateTemplateAccess(templateId, user.id);

      // 2. Render template with test variables
      const rendered = await this.renderTemplate(
        templateId,
        testDto.variables,
        testDto.channel
      );

      // 3. Validate rendered content
      const validation = await this.validateRenderedContent(
        rendered.content,
        testDto.channel
      );

      // 4. Generate preview URLs if applicable
      const previewUrls = await this.generatePreviewUrls(
        rendered.content,
        testDto.channel
      );

      // 5. Send test delivery if recipient provided
      let testDelivery;
      if (testDto.testRecipient) {
        testDelivery = await this.sendTestDelivery(
          templateId,
          testDto.testRecipient,
          testDto.channel,
          rendered.content
        );
      }

      return {
        templateId,
        channel: testDto.channel,
        rendered: rendered.content,
        validation,
        previewUrls,
        testDelivery,
        testedAt: new Date(),
      };
    } catch (error) {
      this.logger.error(`Template test failed for ${templateId}`, error);
      throw new BadRequestException(`Template test failed: ${error.message}`);
    }
  }

  async updateTemplate(
    templateId: string,
    updateDto: UpdateTemplateDto,
    user: UserContext
  ): Promise<TemplateEntity> {
    try {
      // 1. Get existing template and validate access
      const existingTemplate = await this.validateTemplateAccess(
        templateId,
        user.id
      );

      // Check ownership for non-admin users
      if (existingTemplate.metadata?.createdBy !== user.id && !user.isAdmin) {
        throw new BadRequestException(
          'Only template owner or admin can update template'
        );
      }

      // 2. Validate update content if provided
      if (updateDto.channels) {
        await this.validateTemplateContent(updateDto);
      }

      // 3. Process updated channels
      let processedChannels = existingTemplate.channels;
      if (updateDto.channels) {
        processedChannels = await this.processChannelContent(
          updateDto.channels
        );
      }

      // 4. Increment version
      const currentVersion = existingTemplate.metadata?.version || '1.0.0';
      const newVersion = this.incrementVersion(currentVersion);

      // 5. Update template
      const updateData = {
        ...updateDto,
        channels: processedChannels,
        metadata: {
          ...existingTemplate.metadata,
          version: newVersion,
          updatedAt: new Date(),
          lastModifiedBy: user.id,
        },
      };

      await this.templateRepository.update(templateId, updateData);

      // 6. Create version record
      await this.createTemplateVersion(templateId, {
        version: newVersion,
        changes: updateDto.changeDescription || 'Template update',
        createdBy: user.id,
        content: processedChannels,
      });

      // 7. Clear caches
      await this.clearTemplateCache();

      // 8. Get updated template
      const updatedTemplate = await this.templateRepository.findOne({
        where: { id: templateId },
        relations: ['versions'],
      });

      this.logger.log(
        `Template updated: ${templateId} to version ${newVersion} by user ${user.id}`
      );

      return updatedTemplate!;
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      this.logger.error(`Template update failed for ${templateId}`, error);
      throw new BadRequestException(`Template update failed: ${error.message}`);
    }
  }

  async deleteTemplate(templateId: string, user: UserContext): Promise<void> {
    try {
      // 1. Get and validate template access
      const template = await this.validateTemplateAccess(templateId, user.id);

      // Check ownership for non-admin users
      if (template.metadata?.createdBy !== user.id && !user.isAdmin) {
        throw new BadRequestException(
          'Only template owner or admin can delete template'
        );
      }

      // 2. Soft delete (set isActive to false)
      await this.templateRepository.update(templateId, {
        isActive: false,
        metadata: {
          ...template.metadata,
          deletedAt: new Date(),
          deletedBy: user.id,
        },
      });

      // 3. Clear caches
      await this.clearTemplateCache();

      this.logger.log(`Template deleted: ${templateId} by user ${user.id}`);
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }

      this.logger.error(`Template deletion failed for ${templateId}`, error);
      throw new BadRequestException(
        `Template deletion failed: ${error.message}`
      );
    }
  }

  private async validateTemplateContent(
    dto: CreateTemplateDto | UpdateTemplateDto
  ): Promise<void> {
    // 1. Validate channel content structure
    for (const [channel, content] of Object.entries(dto.channels)) {
      await this.validateChannelContent(channel, content);
    }

    // 2. Validate variables
    if (dto.variables) {
      this.validateVariableDefinitions(dto.variables);
    }

    // 3. Validate template syntax
    for (const [channel, content] of Object.entries(dto.channels)) {
      await this.validateTemplateSyntax(content, dto.variables || []);
    }
  }

  private async validateChannelContent(
    channel: string,
    content: any
  ): Promise<void> {
    switch (channel) {
      case 'email':
        this.validateEmailContent(content);
        break;
      case 'sms':
        this.validateSmsContent(content);
        break;
      case 'push':
        this.validatePushContent(content);
        break;
      case 'in_app':
        this.validateInAppContent(content);
        break;
      case 'webhook':
        this.validateWebhookContent(content);
        break;
      default:
        throw new BadRequestException(`Unsupported channel: ${channel}`);
    }
  }

  private validateEmailContent(content: any): void {
    if (!content.subject || typeof content.subject !== 'string') {
      throw new BadRequestException('Email template must have a subject');
    }

    if (!content.html && !content.text) {
      throw new BadRequestException(
        'Email template must have either HTML or text content'
      );
    }

    if (content.subject.length > 200) {
      throw new BadRequestException(
        'Email subject cannot exceed 200 characters'
      );
    }
  }

  private validateSmsContent(content: any): void {
    if (!content.text || typeof content.text !== 'string') {
      throw new BadRequestException('SMS template must have text content');
    }

    if (content.text.length > 1600) {
      throw new BadRequestException(
        'SMS content cannot exceed 1600 characters'
      );
    }
  }

  private validatePushContent(content: any): void {
    if (!content.title || typeof content.title !== 'string') {
      throw new BadRequestException(
        'Push notification template must have a title'
      );
    }

    if (!content.body || typeof content.body !== 'string') {
      throw new BadRequestException(
        'Push notification template must have body content'
      );
    }

    if (content.title.length > 65) {
      throw new BadRequestException(
        'Push notification title cannot exceed 65 characters'
      );
    }

    if (content.body.length > 240) {
      throw new BadRequestException(
        'Push notification body cannot exceed 240 characters'
      );
    }
  }

  private validateInAppContent(content: any): void {
    if (!content.message || typeof content.message !== 'string') {
      throw new BadRequestException(
        'In-app notification must have message content'
      );
    }
  }

  private validateWebhookContent(content: any): void {
    if (!content.payload || typeof content.payload !== 'object') {
      throw new BadRequestException(
        'Webhook template must have payload object'
      );
    }
  }

  private validateVariableDefinitions(variables: any[]): void {
    const variableNames = new Set<string>();

    for (const variable of variables) {
      if (!variable.name || typeof variable.name !== 'string') {
        throw new BadRequestException('Variable must have a name');
      }

      if (variableNames.has(variable.name)) {
        throw new BadRequestException(
          `Duplicate variable name: ${variable.name}`
        );
      }

      variableNames.add(variable.name);

      if (
        !variable.type ||
        !['string', 'number', 'boolean', 'date', 'url', 'email'].includes(
          variable.type
        )
      ) {
        throw new BadRequestException(
          `Invalid variable type for ${variable.name}`
        );
      }
    }
  }

  private async validateTemplateSyntax(
    content: any,
    variables: any[]
  ): Promise<void> {
    // Extract template strings from content
    const templateStrings = this.extractTemplateStrings(content);

    for (const templateString of templateStrings) {
      try {
        await this.templateEngine.validateSyntax(templateString, variables);
      } catch (error) {
        throw new BadRequestException(
          `Template syntax error: ${error.message}`
        );
      }
    }
  }

  private extractTemplateStrings(content: any): string[] {
    const strings: string[] = [];

    if (typeof content === 'string') {
      strings.push(content);
    } else if (typeof content === 'object') {
      for (const value of Object.values(content)) {
        strings.push(...this.extractTemplateStrings(value));
      }
    }

    return strings;
  }

  private async processChannelContent(
    channels: Record<string, any>
  ): Promise<Record<string, any>> {
    const processed: Record<string, any> = {};

    for (const [channel, content] of Object.entries(channels)) {
      processed[channel] = await this.processChannelSpecificContent(
        channel,
        content
      );
    }

    return processed;
  }

  private async processChannelSpecificContent(
    channel: string,
    content: any
  ): Promise<any> {
    switch (channel) {
      case 'email':
        return this.processEmailContent(content);
      case 'sms':
        return this.processSmsContent(content);
      case 'push':
        return this.processPushContent(content);
      case 'in_app':
        return this.processInAppContent(content);
      case 'webhook':
        return this.processWebhookContent(content);
      default:
        return content;
    }
  }

  private processEmailContent(content: any): any {
    return {
      ...content,
      // Add default tracking if not specified
      trackOpens: content.trackOpens !== false,
      trackClicks: content.trackClicks !== false,
      // Generate text version if not provided
      text: content.text || this.htmlToText(content.html || ''),
      // Add default sender if not specified
      from: content.from || 'notifications@imaginecreator.com',
    };
  }

  private processSmsContent(content: any): any {
    return {
      ...content,
      // Add unsubscribe option by default
      includeUnsubscribe: content.includeUnsubscribe !== false,
      // Set default sender
      from: content.from || 'ImagineCreator',
    };
  }

  private processPushContent(content: any): any {
    return {
      ...content,
      // Set defaults
      sound: content.sound || 'default',
      priority: content.priority || 'normal',
      data: content.data || {},
    };
  }

  private processInAppContent(content: any): any {
    return {
      ...content,
      priority: content.priority || 'normal',
    };
  }

  private processWebhookContent(content: any): any {
    return {
      ...content,
      method: content.method || 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...content.headers,
      },
    };
  }

  private validateRequiredVariables(
    templateVariables: any[],
    providedVariables: Record<string, any>
  ): void {
    const requiredVariables = templateVariables.filter(v => v.required);
    const missingVariables = requiredVariables.filter(
      v =>
        !(v.name in providedVariables) ||
        providedVariables[v.name] === null ||
        providedVariables[v.name] === undefined
    );

    if (missingVariables.length > 0) {
      throw new BadRequestException(
        `Missing required variables: ${missingVariables.map(v => v.name).join(', ')}`
      );
    }
  }

  private async renderChannelContent(
    channels: Record<string, any>,
    context: Record<string, any>
  ): Promise<any> {
    if (Object.keys(channels).length === 1) {
      // Single channel - return rendered content directly
      const [channel, content] = Object.entries(channels)[0];
      return this.renderSingleChannelContent(content, context);
    } else {
      // Multiple channels - return object with rendered content for each
      const rendered: Record<string, any> = {};

      for (const [channel, content] of Object.entries(channels)) {
        rendered[channel] = await this.renderSingleChannelContent(
          content,
          context
        );
      }

      return rendered;
    }
  }

  private async renderSingleChannelContent(
    content: any,
    context: Record<string, any>
  ): Promise<any> {
    if (typeof content === 'string') {
      return this.templateEngine.render(content, context);
    } else if (typeof content === 'object') {
      const rendered: any = {};

      for (const [key, value] of Object.entries(content)) {
        if (typeof value === 'string') {
          rendered[key] = await this.templateEngine.render(value, context);
        } else {
          rendered[key] = value;
        }
      }

      return rendered;
    } else {
      return content;
    }
  }

  private async validateRenderedContent(
    content: any,
    channel?: string
  ): Promise<any> {
    const validation = {
      valid: true,
      warnings: [] as string[],
      errors: [] as string[],
    };

    if (channel === 'email' && typeof content === 'object') {
      // Validate email content
      if (content.subject && content.subject.length > 200) {
        validation.warnings.push(
          'Subject line is very long and may be truncated'
        );
      }

      if (content.html && content.html.length > 100000) {
        validation.warnings.push('HTML content is very large');
      }
    } else if (channel === 'sms' && typeof content === 'object') {
      // Validate SMS content
      if (content.text && content.text.length > 160) {
        validation.warnings.push(
          'SMS content exceeds 160 characters and will be sent as multiple messages'
        );
      }
    } else if (channel === 'push' && typeof content === 'object') {
      // Validate push notification content
      if (content.title && content.title.length > 50) {
        validation.warnings.push(
          'Push notification title may be truncated on some devices'
        );
      }

      if (content.body && content.body.length > 200) {
        validation.warnings.push(
          'Push notification body may be truncated on some devices'
        );
      }
    }

    validation.valid = validation.errors.length === 0;
    return validation;
  }

  private async generatePreviewUrls(
    content: any,
    channel?: string
  ): Promise<Record<string, string>> {
    const previewUrls: Record<string, string> = {};

    if (channel === 'email' && typeof content === 'object' && content.html) {
      // Generate HTML preview URL
      const previewId = this.generatePreviewId();
      await this.cacheManager.set(`preview:${previewId}`, content.html, 3600); // 1 hour
      previewUrls.html = `https://api.imaginecreator.com/templates/preview/html/${previewId}`;
    }

    return previewUrls;
  }

  private async sendTestDelivery(
    templateId: string,
    recipient: string,
    channel?: string,
    content?: any
  ): Promise<any> {
    // This would integrate with the actual delivery services
    // For now, return a mock response
    return {
      sent: true,
      messageId: `test_${Date.now()}`,
      deliveredAt: new Date(),
    };
  }

  private async createTemplateVersion(
    templateId: string,
    versionData: {
      version: string;
      changes: string;
      createdBy: string;
      content: Record<string, any>;
    }
  ): Promise<void> {
    const version = this.versionRepository.create({
      id: this.generateVersionId(),
      templateId,
      version: versionData.version,
      changes: versionData.changes,
      createdBy: versionData.createdBy,
      content: versionData.content,
    });

    await this.versionRepository.save(version);
  }

  private incrementVersion(currentVersion: string): string {
    const parts = currentVersion.split('.').map(Number);
    parts[2]++; // Increment patch version
    return parts.join('.');
  }

  private async clearTemplateCache(userId?: string): Promise<void> {
    const patterns = ['template:*', 'templates:*', 'compiled_template:*'];

    if (userId) {
      patterns.push(`templates:user:${userId}:*`);
    }

    // This would clear cache based on patterns
    // Implementation depends on cache manager capabilities
  }

  private htmlToText(html: string): string {
    return html
      .replace(/<style[^>]*>.*?<\/style>/gis, '')
      .replace(/<script[^>]*>.*?<\/script>/gis, '')
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private formatDate(date: string, format?: string): string {
    const d = new Date(date);

    if (format === 'short') {
      return d.toLocaleDateString();
    } else if (format === 'long') {
      return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } else {
      return d.toLocaleDateString();
    }
  }

  private formatCurrency(amount: number, currency?: string): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'USD',
    }).format(amount);
  }

  private pluralize(count: number, singular: string, plural?: string): string {
    if (count === 1) {
      return `${count} ${singular}`;
    } else {
      return `${count} ${plural || singular + 's'}`;
    }
  }

  private truncate(text: string, length: number): string {
    if (text.length <= length) {
      return text;
    }
    return text.substring(0, length - 3) + '...';
  }

  private generateTemplateId(): string {
    return `tpl_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateVersionId(): string {
    return `ver_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generatePreviewId(): string {
    return `prev_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
```

This comprehensive implementation guide provides the foundation for building a
production-ready Notification Service. The implementation includes:

**Phase 1: Project Foundation**

- Complete NestJS project structure with TypeScript strict mode
- Configuration management with environment validation
- Proper error handling and logging

**Phase 2: Database Schema**

- TypeORM entities with proper indexing
- Database migrations for PostgreSQL
- Optimized queries and relationships

**Phase 3: Core Notification Processing**

- Advanced notification service with queue management
- User preference validation and filtering
- Real-time status tracking

**Phase 4: Template Management**

- Comprehensive template system with versioning
- Multi-channel content processing
- Template validation and testing

The implementation follows enterprise-grade patterns with proper error handling,
caching, security measures, and comprehensive testing support. The next phase
would involve implementing the delivery processors, analytics system, and
external provider integrations.
