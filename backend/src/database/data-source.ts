import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { config } from 'dotenv';
import { DATABASE_SCHEMAS } from '../common/constants/database.constants';
// Import all entities from local backend database entities
import {
  // Core entities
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
} from './entities';

// Load environment variables
config();

const configService = new ConfigService();

/**
 * TypeORM data source configuration for migrations
 */
export const AppDataSource = new DataSource({
  type: 'postgres',
  host: configService.get('DB_HOST', 'localhost'),
  port: configService.get('DB_PORT', 5442),
  username: configService.get('DB_USERNAME', 'postgres'),
  password: configService.get('DB_PASSWORD', 'postgres'),
  database: configService.get('DB_NAME', 'imagine_creator'),
  
  // All entities from consolidated monolith
  entities: [
    // Core user management (user_service schema)
    User,
    UserAuth,
    UserSecurity,
    UserCompliance,
    UserSession,
    UserPreferences,
    EmailVerification,
    
    // Subscription & billing (user_service schema)
    UserMembership,
    UserSubscription,
    PaymentMethod,
    Invoice,
    UsageMetrics,
    
    // Security & audit (user_service schema)
    AuditLog,
    SecurityAuditEvent,
    
    // Content management (template_service schema)
    Category,
    PromptTemplate,
    PromptEmbedding,
    GeneratedImage,
    Template,
    TemplateVersion,
    TemplateUsage,
    TemplateTag,
    
    // Image generation (generation_service schema)
    GenerationTask,
    GenerationQueue,
    ProgressTracking,
    QualityAssessment,
    GenerationCostTracking,
    ImageEnhancement,
    
    // AI Agents (ai_agent_service schema)
    AIAgent,
    LlmProvider,
    AgentCapability,
    AgentConfiguration,
    AgentSession,
    AgentInteraction,
    AgentLearning,
    AIModelProvider,
    AIModelConfiguration,
    
    // Analytics (analytics_service schema)
    AnalyticsEvent,
    AnalyticsDashboard,
    AnalyticsWidget,
    BusinessMetrics,
    UserMetrics,
    SystemMetrics,
    
    // Storage (public schema)
    StorageBucket,
    StorageObject,
    StorageOperation,
    
    // Notifications (notification_service schema)
    Notification,
  ],
  
  // Migration configuration
  migrations: ['src/database/migrations/*.ts'],
  migrationsTableName: 'migrations',
  migrationsRun: false,
  
  // Schema configuration - support multiple schemas
  schema: 'public', // Default schema
  extra: {
    // Enable multiple schema support with search path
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
  
  // Development settings
  synchronize: false, // Always use migrations in production
  logging: configService.get('NODE_ENV') === 'development' ? ['query', 'error'] : ['error'],
  
  // Connection settings
  ssl: configService.get('DB_SSL') === 'true' ? {
    rejectUnauthorized: configService.get('DB_SSL_REJECT_UNAUTHORIZED') !== 'false',
    ca: configService.get('DB_SSL_CA'),
    cert: configService.get('DB_SSL_CERT'),
    key: configService.get('DB_SSL_KEY'),
  } : false,
});