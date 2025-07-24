import { registerAs } from '@nestjs/config';
import { DataSourceOptions } from 'typeorm';
import {
  // Core entities
  User,
  Category,
  PromptTemplate,
  PromptEmbedding,
  GenerationTask,
  GeneratedImage,
  UserSession,
  
  // Enhanced User Service entities
  UserMembership,
  UserSubscription,
  PaymentMethod,
  Invoice,
  UsageMetrics,
  UserMetrics,
  EmailVerification,
  UserPreferences,
  AuditLog,
  SecurityAuditEvent,
  
  // Image Generation Service entities
  GenerationQueue,
  ProgressTracking,
  QualityAssessment,
  GenerationCostTracking,
  AIModelProvider,
  AIModelConfiguration,
  ImageEnhancement,
  
  // Template Management Service entities
  Template,
  TemplateVersion,
  TemplateUsage,
  TemplateTag,
  
  // AI Agent Service entities
  AIAgent,
  AgentCapability,
  AgentConfiguration,
  AgentSession,
  AgentInteraction,
  AgentLearning,
  
  // Analytics Service entities
  AnalyticsEvent,
  AnalyticsDashboard,
  AnalyticsWidget,
  BusinessMetrics,
  
  // Storage Service entities
  StorageBucket,
  StorageObject,
  StorageOperation,
  
  // Shared cross-service entities
  Notification,
  SystemMetrics,
} from '@imagine-creator/database';

export default registerAs(
  'database',
  (): DataSourceOptions => ({
    type: 'postgres',
    host: process.env['DB_HOST'] || 'localhost',
    port: parseInt(process.env['DB_PORT'] || '5442', 10),
    username: process.env['DB_USERNAME'] || 'imagine_user',
    password: process.env['DB_PASSWORD'] || 'imagine_pass',
    database: process.env['DB_NAME'] || 'imagine_creator',
    entities: [
      // Core entities
      User,
      Category,
      PromptTemplate,
      PromptEmbedding,
      GenerationTask,
      GeneratedImage,
      UserSession,
      
      // Enhanced User Service entities
      UserMembership,
      UserSubscription,
      PaymentMethod,
      Invoice,
      UsageMetrics,
      UserMetrics,
      EmailVerification,
      UserPreferences,
      AuditLog,
      SecurityAuditEvent,
      
      // Image Generation Service entities
      GenerationQueue,
      ProgressTracking,
      QualityAssessment,
      GenerationCostTracking,
      AIModelProvider,
      AIModelConfiguration,
      ImageEnhancement,
      
      // Template Management Service entities
      Template,
      TemplateVersion,
      TemplateUsage,
      TemplateTag,
      
      // AI Agent Service entities
      AIAgent,
      AgentCapability,
      AgentConfiguration,
      AgentSession,
      AgentInteraction,
      AgentLearning,
      
      // Analytics Service entities
      AnalyticsEvent,
      AnalyticsDashboard,
      AnalyticsWidget,
      BusinessMetrics,
      
      // Storage Service entities
      StorageBucket,
      StorageObject,
      StorageOperation,
      
      // Shared cross-service entities
      Notification,
      SystemMetrics,
    ],
    migrations: ['src/migrations/*.ts'],
    synchronize: process.env['NODE_ENV'] === 'development',
    logging: process.env['NODE_ENV'] === 'development',
    ssl: process.env['NODE_ENV'] === 'production' ? { rejectUnauthorized: false } : false,
  })
);
