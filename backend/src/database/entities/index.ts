/**
 * Database Entities Export Index
 * 
 * Centralized export of all database entities organized by service domain
 */

// Core User Management Entities (user_service schema)
export { User } from './core/user.entity';
export { UserAuth } from './core/user-auth.entity';
export { UserSecurity } from './core/user-security.entity';
export { UserCompliance } from './core/user-compliance.entity';
export { UserSession } from './core/user-session.entity';
export { UserPreferences } from './core/user-preferences.entity';
export { EmailVerification } from './core/email-verification.entity';

// Subscription & Billing Entities (user_service schema)
export { UserMembership } from './subscription/user-membership.entity';
export { UserSubscription } from './subscription/user-subscription.entity';
export { PaymentMethod } from './subscription/payment-method.entity';
export { Invoice } from './subscription/invoice.entity';
export { UsageMetrics } from './subscription/usage-metrics.entity';

// Security & Audit Entities (user_service schema)
export { AuditLog } from './security/audit-log.entity';
export { SecurityAuditEvent } from './security/security-audit-event.entity';

// Content Management Entities (template_service schema)
export { Category } from './content/category.entity';
export { Template } from './content/template.entity';
export { TemplateVersion } from './content/template-version.entity';
export { TemplateUsage } from './content/template-usage.entity';
export { TemplateTag } from './content/template-tag.entity';
export { PromptTemplate } from './content/prompt-template.entity';
export { PromptEmbedding } from './content/prompt-embedding.entity';
export { GeneratedImage } from './content/generated-image.entity';

// Generation Service Entities (generation_service schema)
export { GenerationTask } from './generation/generation-task.entity';
export { GenerationQueue } from './generation/generation-queue.entity';
export { ProgressTracking } from './generation/progress-tracking.entity';
export { QualityAssessment } from './generation/quality-assessment.entity';
export { GenerationCostTracking } from './generation/generation-cost-tracking.entity';
export { ImageEnhancement } from './generation/image-enhancement.entity';

// AI Agent Entities (ai_agent_service schema)
export { AIAgent } from './ai-agents/ai-agent.entity';
export { LlmProvider } from './ai-agents/llm-provider.entity';
export { AgentCapability } from './ai-agents/agent-capability.entity';
export { AgentConfiguration } from './ai-agents/agent-configuration.entity';
export { AgentSession } from './ai-agents/agent-session.entity';
export { AgentInteraction } from './ai-agents/agent-interaction.entity';
export { AgentLearning } from './ai-agents/agent-learning.entity';
export { AIModelProvider } from './ai-agents/ai-model-provider.entity';
export { AIModelConfiguration } from './ai-agents/ai-model-configuration.entity';

// Analytics Entities (analytics_service schema)
export { AnalyticsEvent } from './analytics/analytics-event.entity';
export { AnalyticsDashboard } from './analytics/analytics-dashboard.entity';
export { AnalyticsWidget } from './analytics/analytics-widget.entity';
export { BusinessMetrics } from './analytics/business-metrics.entity';
export { UserMetrics } from './analytics/user-metrics.entity';
export { SystemMetrics } from './analytics/system-metrics.entity';

// Storage Entities (public schema)
export { StorageBucket } from './storage/storage-bucket.entity';
export { StorageObject } from './storage/storage-object.entity';
export { StorageOperation } from './storage/storage-operation.entity';

// Notification Entities (notification_service schema)
export { Notification } from './notification/notification.entity';