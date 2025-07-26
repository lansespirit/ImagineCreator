// Import reflect-metadata for TypeORM decorators support
import 'reflect-metadata';

// =====================================================
// CORE DATABASE ENTITIES (Authoritative source)
// =====================================================

// Core user and authentication entities (Normalized design)
export * from './entities/core/user.entity';
export * from './entities/core/user-auth.entity';
export * from './entities/core/user-security.entity';
export * from './entities/core/user-compliance.entity';
export * from './entities/core/user-session.entity';
export * from './entities/core/user-preferences.entity';
export * from './entities/core/email-verification.entity';

// Content and generation entities
export * from './entities/content/category.entity';
export * from './entities/content/prompt-template.entity';
export * from './entities/content/prompt-embedding.entity';
export * from './entities/content/generated-image.entity';
export * from './entities/content/template.entity';
export * from './entities/content/template-version.entity';
export * from './entities/content/template-usage.entity';
export * from './entities/content/template-tag.entity';

// Generation and image processing
export * from './entities/generation/generation-task.entity';
export * from './entities/generation/generation-queue.entity';
export * from './entities/generation/progress-tracking.entity';
export * from './entities/generation/quality-assessment.entity';
export * from './entities/generation/generation-cost-tracking.entity';
export * from './entities/generation/image-enhancement.entity';

// =====================================================
// ENHANCED USER SERVICE ENTITIES
// =====================================================

// Subscription and membership management
export * from './entities/subscription/user-membership.entity';
export * from './entities/subscription/user-subscription.entity';
export * from './entities/subscription/payment-method.entity';
export * from './entities/subscription/invoice.entity';
export * from './entities/subscription/usage-metrics.entity';

// Security, compliance and audit logging
export * from './entities/security/audit-log.entity';
export * from './entities/security/security-audit-event.entity';

// =====================================================
// IMAGE GENERATION SERVICE ENTITIES
// =====================================================

// AI model management
export * from './entities/ai-agents/ai-model-provider.entity';
export * from './entities/ai-agents/ai-model-configuration.entity';

// =====================================================
// AI AGENT SERVICE ENTITIES
// =====================================================

// Core AI agent system
export * from './entities/ai-agents/ai-agent.entity';
export * from './entities/ai-agents/llm-provider.entity';
export * from './entities/ai-agents/agent-capability.entity';
export * from './entities/ai-agents/agent-configuration.entity';
export * from './entities/ai-agents/agent-session.entity';
export * from './entities/ai-agents/agent-interaction.entity';
export * from './entities/ai-agents/agent-learning.entity';

// =====================================================
// ANALYTICS SERVICE ENTITIES
// =====================================================

// Analytics and reporting
export * from './entities/analytics/analytics-event.entity';
export * from './entities/analytics/analytics-dashboard.entity';
export * from './entities/analytics/analytics-widget.entity';
export * from './entities/analytics/business-metrics.entity';
export * from './entities/analytics/user-metrics.entity';
export * from './entities/analytics/system-metrics.entity';

// =====================================================
// STORAGE SERVICE ENTITIES
// =====================================================

// Cloud storage management
export * from './entities/shared/storage-bucket.entity';
export * from './entities/shared/storage-object.entity';
export * from './entities/shared/storage-operation.entity';

// =====================================================
// SHARED CROSS-SERVICE ENTITIES
// =====================================================

// Communications and notifications
export * from './entities/shared/notification.entity';

// =====================================================
// DATABASE CONFIGURATION AND UTILITIES
// =====================================================

// Note: Database configuration, connection management, and utilities
// are managed separately in the database configuration layer
