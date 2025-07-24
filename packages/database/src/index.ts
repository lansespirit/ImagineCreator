// Import reflect-metadata for TypeORM decorators support
import 'reflect-metadata';

// =====================================================
// CORE DATABASE ENTITIES (Authoritative source)
// =====================================================

// Core user and authentication entities
export * from './entities/user.entity';
export * from './entities/user-session.entity';

// Content and generation entities
export * from './entities/category.entity';
export * from './entities/prompt-template.entity';
export * from './entities/prompt-embedding.entity';
export * from './entities/generation-task.entity';
export * from './entities/generated-image.entity';

// =====================================================
// ENHANCED USER SERVICE ENTITIES
// =====================================================

// Subscription and membership management
export * from './entities/user-membership.entity';
export * from './entities/user-subscription.entity';
export * from './entities/payment-method.entity';
export * from './entities/invoice.entity';
export * from './entities/usage-metrics.entity';
export * from './entities/user-metrics.entity';

// Email verification and communication
export * from './entities/email-verification.entity';

// User personalization and preferences
export * from './entities/user-preferences.entity';

// Security, compliance and audit logging
export * from './entities/audit-log.entity';
export * from './entities/security-audit-event.entity';

// =====================================================
// IMAGE GENERATION SERVICE ENTITIES
// =====================================================

// Core generation workflow
export * from './entities/generation-queue.entity';
export * from './entities/progress-tracking.entity';
export * from './entities/quality-assessment.entity';
export * from './entities/generation-cost-tracking.entity';

// AI model management
export * from './entities/ai-model-provider.entity';
export * from './entities/ai-model-configuration.entity';

// Image processing and enhancement
export * from './entities/image-enhancement.entity';

// =====================================================
// TEMPLATE MANAGEMENT SERVICE ENTITIES
// =====================================================

// Template system
export * from './entities/template.entity';
export * from './entities/template-version.entity';
export * from './entities/template-usage.entity';
export * from './entities/template-tag.entity';

// =====================================================
// AI AGENT SERVICE ENTITIES
// =====================================================

// Core AI agent system
export * from './entities/ai-agent.entity';
export * from './entities/agent-capability.entity';
export * from './entities/agent-configuration.entity';
export * from './entities/agent-session.entity';
export * from './entities/agent-interaction.entity';
export * from './entities/agent-learning.entity';

// =====================================================
// ANALYTICS SERVICE ENTITIES
// =====================================================

// Analytics and reporting
export * from './entities/analytics-event.entity';
export * from './entities/analytics-dashboard.entity';
export * from './entities/analytics-widget.entity';
export * from './entities/business-metrics.entity';

// =====================================================
// STORAGE SERVICE ENTITIES
// =====================================================

// Cloud storage management
export * from './entities/storage-bucket.entity';
export * from './entities/storage-object.entity';
export * from './entities/storage-operation.entity';

// =====================================================
// SHARED CROSS-SERVICE ENTITIES
// =====================================================

// Communications and notifications
export * from './entities/notification.entity';

// System monitoring and metrics
export * from './entities/system-metrics.entity';

// =====================================================
// DATABASE CONFIGURATION AND UTILITIES
// =====================================================

// Note: Database configuration, connection management, and utilities
// are managed separately in the database configuration layer
