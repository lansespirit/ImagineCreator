import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmOptionsFactory, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { registerAs } from '@nestjs/config';
import { DATABASE_SCHEMAS } from '../common/constants/database.constants';
import {
  // Core entities (from database package)
  User,
  UserAuth,
  UserSecurity,
  UserCompliance,
  UserSession,
  UserPreferences,
  EmailVerification,
  
  // Content entities
  Category,
  PromptTemplate,
  PromptEmbedding,
  GeneratedImage,
  Template,
  TemplateVersion,
  TemplateUsage,
  TemplateTag,
  
  // Generation entities
  GenerationTask,
  GenerationQueue,
  ProgressTracking,
  QualityAssessment,
  GenerationCostTracking,
  ImageEnhancement,
  
  // Subscription entities
  UserMembership,
  UserSubscription,
  PaymentMethod,
  Invoice,
  UsageMetrics,
  
  // Security entities
  AuditLog,
  SecurityAuditEvent,
  
  // AI Agent entities
  AIAgent,
  LlmProvider,
  AgentCapability,
  AgentConfiguration,
  AgentSession,
  AgentInteraction,
  AgentLearning,
  AIModelProvider,
  AIModelConfiguration,
  
  // Analytics entities
  AnalyticsEvent,
  AnalyticsDashboard,
  AnalyticsWidget,
  BusinessMetrics,
  UserMetrics,
  SystemMetrics,
  
  // Storage entities
  StorageBucket,
  StorageObject,
  StorageOperation,
  
  // Notification entities
  Notification,
} from '../database/entities';

@Injectable()
export class DatabaseConfig implements TypeOrmOptionsFactory {
  constructor(private configService: ConfigService) {}

  createTypeOrmOptions(): TypeOrmModuleOptions {
    return {
      type: 'postgres',
      host: this.configService.get('DB_HOST', 'localhost'),
      port: this.configService.get('DB_PORT', 5442),
      username: this.configService.get('DB_USERNAME', 'postgres'),
      password: this.configService.get('DB_PASSWORD', 'postgres'),
      database: this.configService.get('DB_NAME', 'imagine_creator'), // Single database
      
      // All entities from all former microservices
      entities: [
        // Core user management
        User,
        UserAuth,
        UserSecurity,
        UserCompliance,
        UserSession,
        UserPreferences,
        EmailVerification,
        
        // Content management
        Category,
        PromptTemplate,
        PromptEmbedding,
        GeneratedImage,
        Template,
        TemplateVersion,
        TemplateUsage,
        TemplateTag,
        
        // Image generation
        GenerationTask,
        GenerationQueue,
        ProgressTracking,
        QualityAssessment,
        GenerationCostTracking,
        ImageEnhancement,
        
        // Subscription & billing
        UserMembership,
        UserSubscription,
        PaymentMethod,
        Invoice,
        UsageMetrics,
        
        // Security & audit
        AuditLog,
        SecurityAuditEvent,
        
        // AI Agents
        AIAgent,
        LlmProvider,
        AgentCapability,
        AgentConfiguration,
        AgentSession,
        AgentInteraction,
        AgentLearning,
        AIModelProvider,
        AIModelConfiguration,
        
        // Analytics
        AnalyticsEvent,
        AnalyticsDashboard,
        AnalyticsWidget,
        BusinessMetrics,
        UserMetrics,
        SystemMetrics,
        
        // Storage
        StorageBucket,
        StorageObject,
        StorageOperation,
        
        // Notifications
        Notification,
      ],
      
      // Database configuration
      synchronize: this.configService.get('NODE_ENV') === 'development',
      logging: this.configService.get('DB_LOGGING', 'true') === 'true',
      migrationsRun: false,
      migrations: ['dist/migrations/*.js'],
      migrationsTableName: 'migrations',
      
      // Connection pool settings
      extra: {
        connectionLimit: 50,
        acquireTimeout: 60000,
        timeout: 60000,
        reconnect: true,
        // Enable multiple schema support
        searchPath: [
          DATABASE_SCHEMAS.USER_SERVICE,
          DATABASE_SCHEMAS.TEMPLATE_SERVICE,
          DATABASE_SCHEMAS.GENERATION_SERVICE,
          DATABASE_SCHEMAS.AI_AGENT_SERVICE,
          DATABASE_SCHEMAS.ANALYTICS_SERVICE,
          DATABASE_SCHEMAS.NOTIFICATION_SERVICE,
          'public'
        ].join(','),
      },
      
      // Enable foreign key constraints (now possible with single database)
      dropSchema: false,
      cache: {
        duration: 30000, // 30 seconds
      },
    };
  }
}

/**
 * Database configuration factory for ConfigModule
 */
export interface DatabaseConfigInterface {
  type: 'postgres';
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  ssl: boolean | object;
  logging: boolean;
  synchronize: boolean;
  migrationsRun: boolean;
  retryAttempts: number;
  retryDelay: number;
  autoLoadEntities: boolean;
  keepConnectionAlive: boolean;
  schemas: string[];
  maxQueryExecutionTime: number;
}

export const databaseConfig = registerAs('database', (): DatabaseConfigInterface => ({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 5442,
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'imagine_creator',
  
  ssl: process.env.DB_SSL === 'true' ? {
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
    ca: process.env.DB_SSL_CA,
    cert: process.env.DB_SSL_CERT,
    key: process.env.DB_SSL_KEY,
  } : false,
  
  logging: process.env.DB_LOGGING === 'true',
  synchronize: process.env.NODE_ENV === 'development' && process.env.DB_SYNCHRONIZE !== 'false',
  migrationsRun: process.env.DB_MIGRATIONS_RUN === 'true',
  retryAttempts: parseInt(process.env.DB_RETRY_ATTEMPTS, 10) || 3,
  retryDelay: parseInt(process.env.DB_RETRY_DELAY, 10) || 3000,
  autoLoadEntities: true,
  keepConnectionAlive: process.env.NODE_ENV !== 'test',
  maxQueryExecutionTime: parseInt(process.env.DB_MAX_QUERY_TIME, 10) || 10000, // 10 seconds
  
  // Multiple schemas for service isolation
  schemas: [
    DATABASE_SCHEMAS.USER_SERVICE,
    DATABASE_SCHEMAS.TEMPLATE_SERVICE,
    DATABASE_SCHEMAS.GENERATION_SERVICE,
    DATABASE_SCHEMAS.AI_AGENT_SERVICE,
    DATABASE_SCHEMAS.ANALYTICS_SERVICE,
    DATABASE_SCHEMAS.NOTIFICATION_SERVICE,
    'public',
  ],
}));