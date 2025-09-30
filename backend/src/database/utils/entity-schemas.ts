import { DATABASE_SCHEMAS } from '../../common/constants/database.constants';

/**
 * Central mapping between entity class names and Postgres schema names.
 * This allows us to keep entity files schema-agnostic while ensuring
 * runtime queries target the correct schema created by migrations.
 */
export const ENTITY_SCHEMA_MAP: Record<string, string> = {
  // user_service
  User: DATABASE_SCHEMAS.USER_SERVICE,
  UserAuth: DATABASE_SCHEMAS.USER_SERVICE,
  UserSecurity: DATABASE_SCHEMAS.USER_SERVICE,
  UserCompliance: DATABASE_SCHEMAS.USER_SERVICE,
  UserSession: DATABASE_SCHEMAS.USER_SERVICE,
  UserPreferences: DATABASE_SCHEMAS.USER_SERVICE,
  EmailVerification: DATABASE_SCHEMAS.USER_SERVICE,
  UserMembership: DATABASE_SCHEMAS.USER_SERVICE,
  UserSubscription: DATABASE_SCHEMAS.USER_SERVICE,
  PaymentMethod: DATABASE_SCHEMAS.USER_SERVICE,
  Invoice: DATABASE_SCHEMAS.USER_SERVICE,
  UsageMetrics: DATABASE_SCHEMAS.USER_SERVICE,
  AuditLog: DATABASE_SCHEMAS.USER_SERVICE,
  SecurityAuditEvent: DATABASE_SCHEMAS.USER_SERVICE,

  // template_service (content)
  Category: DATABASE_SCHEMAS.TEMPLATE_SERVICE,
  PromptTemplate: DATABASE_SCHEMAS.TEMPLATE_SERVICE,
  PromptEmbedding: DATABASE_SCHEMAS.TEMPLATE_SERVICE,
  GeneratedImage: DATABASE_SCHEMAS.TEMPLATE_SERVICE,
  Template: DATABASE_SCHEMAS.TEMPLATE_SERVICE,
  TemplateVersion: DATABASE_SCHEMAS.TEMPLATE_SERVICE,
  TemplateUsage: DATABASE_SCHEMAS.TEMPLATE_SERVICE,
  TemplateTag: DATABASE_SCHEMAS.TEMPLATE_SERVICE,

  // generation_service
  GenerationTask: DATABASE_SCHEMAS.GENERATION_SERVICE,
  GenerationQueue: DATABASE_SCHEMAS.GENERATION_SERVICE,
  ProgressTracking: DATABASE_SCHEMAS.GENERATION_SERVICE,
  QualityAssessment: DATABASE_SCHEMAS.GENERATION_SERVICE,
  GenerationCostTracking: DATABASE_SCHEMAS.GENERATION_SERVICE,
  ImageEnhancement: DATABASE_SCHEMAS.GENERATION_SERVICE,

  // ai_agent_service
  AIAgent: DATABASE_SCHEMAS.AI_AGENT_SERVICE,
  LLMProvider: DATABASE_SCHEMAS.AI_AGENT_SERVICE,
  AgentCapability: DATABASE_SCHEMAS.AI_AGENT_SERVICE,
  AgentConfiguration: DATABASE_SCHEMAS.AI_AGENT_SERVICE,
  AgentSession: DATABASE_SCHEMAS.AI_AGENT_SERVICE,
  AgentInteraction: DATABASE_SCHEMAS.AI_AGENT_SERVICE,
  AgentLearning: DATABASE_SCHEMAS.AI_AGENT_SERVICE,
  AIModelProviderEntity: DATABASE_SCHEMAS.AI_AGENT_SERVICE,
  AIModelConfiguration: DATABASE_SCHEMAS.AI_AGENT_SERVICE,

  // analytics_service
  AnalyticsEvent: DATABASE_SCHEMAS.ANALYTICS_SERVICE,
  AnalyticsDashboard: DATABASE_SCHEMAS.ANALYTICS_SERVICE,
  AnalyticsWidget: DATABASE_SCHEMAS.ANALYTICS_SERVICE,
  BusinessMetrics: DATABASE_SCHEMAS.ANALYTICS_SERVICE,
  UserMetrics: DATABASE_SCHEMAS.ANALYTICS_SERVICE,
  SystemMetrics: DATABASE_SCHEMAS.ANALYTICS_SERVICE,

  // public (shared storage)
  StorageBucket: 'public',
  StorageObject: 'public',
  StorageOperation: 'public',

  // notification_service
  Notification: DATABASE_SCHEMAS.NOTIFICATION_SERVICE,
};

