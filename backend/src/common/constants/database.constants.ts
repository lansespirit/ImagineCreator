/**
 * Database schemas for different services
 */
export const DATABASE_SCHEMAS = {
  USER_SERVICE: 'user_service',
  TEMPLATE_SERVICE: 'template_service', 
  GENERATION_SERVICE: 'generation_service',
  AI_AGENT_SERVICE: 'ai_agent_service',
  ANALYTICS_SERVICE: 'analytics_service',
  NOTIFICATION_SERVICE: 'notification_service',
} as const;

/**
 * Database table names organized by schema
 */
export const DATABASE_TABLES = {
  // User Service Tables
  USERS: 'users',
  USER_AUTH: 'user_auth',
  USER_SECURITY: 'user_security',
  USER_COMPLIANCE: 'user_compliance',
  USER_SESSIONS: 'user_sessions',
  USER_PREFERENCES: 'user_preferences',
  EMAIL_VERIFICATIONS: 'email_verifications',
  USER_MEMBERSHIPS: 'user_memberships',
  USER_SUBSCRIPTIONS: 'user_subscriptions',
  PAYMENT_METHODS: 'payment_methods',
  INVOICES: 'invoices',
  USAGE_METRICS: 'usage_metrics',
  
  // Template Service Tables
  CATEGORIES: 'categories',
  TEMPLATES: 'templates',
  TEMPLATE_VERSIONS: 'template_versions',
  TEMPLATE_TAGS: 'template_tags',
  TEMPLATE_USAGE: 'template_usage',
  PROMPT_TEMPLATES: 'prompt_templates',
  PROMPT_EMBEDDINGS: 'prompt_embeddings',
  
  // Generation Service Tables
  GENERATION_TASKS: 'generation_tasks',
  GENERATION_QUEUE: 'generation_queue',
  GENERATED_IMAGES: 'generated_images',
  PROGRESS_TRACKING: 'progress_tracking',
  QUALITY_ASSESSMENTS: 'quality_assessments',
  GENERATION_COST_TRACKING: 'generation_cost_tracking',
  IMAGE_ENHANCEMENTS: 'image_enhancements',
  
  // AI Agent Service Tables
  AI_AGENTS: 'ai_agents',
  AI_MODEL_PROVIDERS: 'ai_model_providers',
  AI_MODEL_CONFIGURATIONS: 'ai_model_configurations',
  LLM_PROVIDERS: 'llm_providers',
  AGENT_CAPABILITIES: 'agent_capabilities',
  AGENT_CONFIGURATIONS: 'agent_configurations',
  AGENT_SESSIONS: 'agent_sessions',
  AGENT_INTERACTIONS: 'agent_interactions',
  AGENT_LEARNING: 'agent_learning',
  
  // Analytics Service Tables
  ANALYTICS_EVENTS: 'analytics_events',
  ANALYTICS_DASHBOARDS: 'analytics_dashboards',
  ANALYTICS_WIDGETS: 'analytics_widgets',
  BUSINESS_METRICS: 'business_metrics',
  USER_METRICS: 'user_metrics',
  SYSTEM_METRICS: 'system_metrics',
  
  // Notification Service Tables
  NOTIFICATIONS: 'notifications',
  
  // Security & Audit Tables
  AUDIT_LOGS: 'audit_logs',
  SECURITY_AUDIT_EVENTS: 'security_audit_events',
  
  // Storage Service Tables
  STORAGE_BUCKETS: 'storage_buckets',
  STORAGE_OBJECTS: 'storage_objects',
  STORAGE_OPERATIONS: 'storage_operations',
} as const;

/**
 * Database connection configuration
 */
export const DATABASE_CONFIG = {
  // Connection settings
  CONNECTION_TIMEOUT: 60000, // 60 seconds
  QUERY_TIMEOUT: 30000, // 30 seconds
  IDLE_TIMEOUT: 300000, // 5 minutes
  
  // Pool settings
  POOL_MIN: 5,
  POOL_MAX: 50,
  POOL_ACQUIRE_TIMEOUT: 60000,
  POOL_IDLE_TIMEOUT: 300000,
  
  // Retry settings
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000, // 1 second
  
  // Migration settings
  MIGRATIONS_TABLE: 'migrations',
  MIGRATIONS_SCHEMA: 'public',
  
  // Logging
  SLOW_QUERY_THRESHOLD: 1000, // 1 second
} as const;

/**
 * Database indexes for optimization
 */
export const DATABASE_INDEXES = {
  // User indexes
  USER_EMAIL_UNIQUE: 'idx_users_email_unique',
  USER_STATUS_ACTIVE: 'idx_users_status_active',
  USER_CREATED_AT: 'idx_users_created_at',
  USER_AUTH_USER_ID: 'idx_user_auth_user_id',
  USER_SESSIONS_USER_ID_STATUS: 'idx_user_sessions_user_id_status',
  
  // Template indexes
  TEMPLATE_CATEGORY_STATUS: 'idx_templates_category_status',
  TEMPLATE_USER_CREATED: 'idx_templates_user_created',
  TEMPLATE_TAGS_TEMPLATE_ID: 'idx_template_tags_template_id',
  
  // Generation indexes
  GENERATION_USER_STATUS: 'idx_generation_user_status',
  GENERATION_CREATED_AT: 'idx_generation_created_at',
  GENERATION_QUEUE_STATUS_PRIORITY: 'idx_generation_queue_status_priority',
  
  // Analytics indexes
  ANALYTICS_EVENTS_USER_DATE: 'idx_analytics_events_user_date',
  ANALYTICS_EVENTS_TYPE_DATE: 'idx_analytics_events_type_date',
  
  // Audit indexes
  AUDIT_LOGS_USER_ACTION: 'idx_audit_logs_user_action',
  AUDIT_LOGS_CREATED_AT: 'idx_audit_logs_created_at',
} as const;

/**
 * Database migration categories
 */
export const MIGRATION_CATEGORIES = {
  SCHEMA_CREATION: 'schema_creation',
  TABLE_CREATION: 'table_creation',
  INDEX_CREATION: 'index_creation',
  DATA_MIGRATION: 'data_migration',
  CONSTRAINT_UPDATES: 'constraint_updates',
  PERFORMANCE_OPTIMIZATION: 'performance_optimization',
} as const;