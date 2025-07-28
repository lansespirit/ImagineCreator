// Application-wide constants organized by category
// This file provides easy access to commonly used constant values

import {
  DefaultPorts,
  InfrastructurePorts,
  TimeoutValues,
  CacheTimeout,
  RateLimitConfig,
  DatabaseConfig,
  MetricsThreshold,
  MetricsInterval,
  DeploymentEnvironment,
  LogLevel,
  HttpStatusCode,
  ServiceHealth,
} from '../enums';

// === Application Configuration ===

export const APP_CONFIG = {
  // Service discovery
  SERVICES: {
    API_GATEWAY: 'api-gateway',
    USER_SERVICE: 'user-service',
    AI_AGENT_SERVICE: 'ai-agent-service',
    TEMPLATE_SERVICE: 'template-service',
    GENERATION_SERVICE: 'generation-service',
    ANALYTICS_SERVICE: 'analytics-service',
  },

  // Default ports (from enum)
  PORTS: {
    ...DefaultPorts,
    ...InfrastructurePorts,
  },

  // Environment settings
  ENV: {
    CURRENT:
      (process.env['NODE_ENV'] as DeploymentEnvironment) || DeploymentEnvironment.DEVELOPMENT,
    IS_PRODUCTION: process.env['NODE_ENV'] === DeploymentEnvironment.PRODUCTION,
    IS_DEVELOPMENT: process.env['NODE_ENV'] === DeploymentEnvironment.DEVELOPMENT,
    IS_TESTING: process.env['NODE_ENV'] === DeploymentEnvironment.TEST,
  },

  // Version and metadata
  VERSION: '1.0.0',
  API_VERSION: 'v1',
  SERVICE_NAME: 'ImagineCreator',
} as const;

// === Network and Communication ===

export const NETWORK_CONFIG = {
  // Timeouts (from enum, in milliseconds)
  TIMEOUTS: TimeoutValues,

  // Cache configuration (from enum, in seconds)
  CACHE: CacheTimeout,

  // Rate limiting (from enum)
  RATE_LIMIT: RateLimitConfig,

  // Headers
  HEADERS: {
    CORRELATION_ID: 'x-correlation-id',
    REQUEST_ID: 'x-request-id',
    API_VERSION: 'x-api-version',
    USER_AGENT: 'x-user-agent',
    FORWARDED_FOR: 'x-forwarded-for',
  },

  // CORS settings
  CORS: {
    ALLOWED_ORIGINS: [
      'http://localhost:3000',
      'http://localhost:3010',
      'https://app.imaginecreator.ai',
    ],
    ALLOWED_METHODS: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    ALLOWED_HEADERS: [
      'Content-Type',
      'Authorization',
      'x-correlation-id',
      'x-request-id',
      'x-api-version',
    ],
  },
} as const;

// === Database Configuration ===

export const DATABASE_CONFIG = {
  // Connection settings (from enum)
  ...DatabaseConfig,

  // Query constants
  QUERY: {
    MAX_IN_CLAUSE_SIZE: 1000,
    DEFAULT_SELECT_LIMIT: 50,
    BULK_INSERT_BATCH_SIZE: 500,
  },

  // Table constraints
  CONSTRAINTS: {
    EMAIL_MAX_LENGTH: 254,
    PASSWORD_MIN_LENGTH: 8,
    USERNAME_MIN_LENGTH: 3,
    USERNAME_MAX_LENGTH: 50,
    TEXT_FIELD_MAX_LENGTH: 65535,
    DESCRIPTION_MAX_LENGTH: 2000,
  },
} as const;

// === Monitoring and Observability ===

export const MONITORING_CONFIG = {
  // Metrics thresholds (from enum)
  THRESHOLDS: MetricsThreshold,

  // Collection intervals (from enum)
  INTERVALS: MetricsInterval,

  // Health check configuration
  HEALTH_CHECK: {
    TIMEOUT: TimeoutValues.HEALTH_CHECK_TIMEOUT,
    ENDPOINTS: {
      LIVENESS: '/health/live',
      READINESS: '/health/ready',
      METRICS: '/metrics',
    },
    EXPECTED_STATUS: ServiceHealth.HEALTHY,
  },

  // Logging configuration
  LOGGING: {
    DEFAULT_LEVEL: LogLevel.INFO,
    PRODUCTION_LEVEL: LogLevel.WARN,
    DEVELOPMENT_LEVEL: LogLevel.DEBUG,
    MAX_LOG_SIZE: '10MB',
    MAX_FILES: 5,
    FORMAT: 'json',
  },
} as const;

// === Security Configuration ===

export const SECURITY_CONFIG = {
  // Authentication
  AUTH: {
    JWT_ALGORITHM: 'HS256',
    TOKEN_EXPIRES_IN: '24h',
    REFRESH_TOKEN_EXPIRES_IN: '7d',
    SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 hours in ms
    MAX_LOGIN_ATTEMPTS: 5,
    LOCKOUT_DURATION: 15 * 60 * 1000, // 15 minutes in ms
  },

  // Encryption
  ENCRYPTION: {
    SALT_ROUNDS: DatabaseConfig.BCRYPT_SALT_ROUNDS,
    KEY_LENGTH: 32,
    IV_LENGTH: 16,
  },

  // File upload limits
  UPLOAD: {
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    MAX_FILES_PER_REQUEST: 5,
    ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
    ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'text/csv', 'application/json'],
  },
} as const;

// === Business Logic Constants ===

export const BUSINESS_CONFIG = {
  // User limits
  USER: {
    MAX_GENERATIONS_PER_DAY: 50,
    MAX_TEMPLATES_PER_USER: 100,
    MAX_SAVED_IMAGES: 500,
    FREE_TIER_GENERATIONS: 10,
  },

  // Image generation
  GENERATION: {
    DEFAULT_WIDTH: 1024,
    DEFAULT_HEIGHT: 1024,
    MAX_PROMPT_LENGTH: 1000,
    MIN_PROMPT_LENGTH: 10,
    MAX_BATCH_SIZE: 4,
    PROCESSING_TIMEOUT: 5 * 60 * 1000, // 5 minutes
  },

  // Template management
  TEMPLATE: {
    MAX_TITLE_LENGTH: 100,
    MAX_DESCRIPTION_LENGTH: 500,
    MAX_TAGS: 10,
    MAX_TAG_LENGTH: 50,
  },

  // Analytics
  ANALYTICS: {
    DATA_RETENTION_DAYS: 365,
    AGGREGATION_DELAY_MINUTES: 5,
    EXPORT_TIMEOUT_MINUTES: 10,
    MAX_EXPORT_RECORDS: 100000,
  },
} as const;

// === API Response Constants ===

export const API_CONSTANTS = {
  // Standard HTTP status codes (from enum)
  STATUS_CODES: HttpStatusCode,

  // Response messages
  MESSAGES: {
    SUCCESS: 'Operation completed successfully',
    CREATED: 'Resource created successfully',
    UPDATED: 'Resource updated successfully',
    DELETED: 'Resource deleted successfully',
    NOT_FOUND: 'Resource not found',
    UNAUTHORIZED: 'Authentication required',
    FORBIDDEN: 'Access denied',
    VALIDATION_ERROR: 'Invalid input data',
    INTERNAL_ERROR: 'Internal server error',
    SERVICE_UNAVAILABLE: 'Service temporarily unavailable',
  },

  // Pagination defaults
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: DatabaseConfig.DEFAULT_PAGE_SIZE,
    MAX_LIMIT: DatabaseConfig.MAX_PAGE_SIZE,
  },
} as const;

// === Development and Testing Constants ===

export const DEV_CONFIG = {
  // Test data
  TEST: {
    USER_EMAIL: 'test@example.com',
    USER_PASSWORD: 'TestPassword123!',
    ADMIN_EMAIL: 'admin@example.com',
    SAMPLE_PROMPT: 'A beautiful sunset over mountains',
  },

  // Mock settings
  MOCK: {
    ENABLED: APP_CONFIG.ENV.IS_DEVELOPMENT || APP_CONFIG.ENV.IS_TESTING,
    DELAY_MS: 100,
    FAILURE_RATE: 0.1, // 10% failure rate for testing
  },

  // Debug settings
  DEBUG: {
    LOG_SQL_QUERIES: APP_CONFIG.ENV.IS_DEVELOPMENT,
    VERBOSE_ERRORS: !APP_CONFIG.ENV.IS_PRODUCTION,
    ENABLE_PROFILING: APP_CONFIG.ENV.IS_DEVELOPMENT,
  },
} as const;

// === Type Guards and Utilities ===

export const TYPE_GUARDS = {
  isValidEnvironment: (env: string): env is DeploymentEnvironment => {
    return Object.values(DeploymentEnvironment).includes(env as DeploymentEnvironment);
  },

  isValidLogLevel: (level: string): level is LogLevel => {
    return Object.values(LogLevel).includes(level as LogLevel);
  },

  isValidServiceHealth: (status: string): status is ServiceHealth => {
    return Object.values(ServiceHealth).includes(status as ServiceHealth);
  },

  isValidHttpStatusCode: (code: number): code is HttpStatusCode => {
    return Object.values(HttpStatusCode).includes(code as HttpStatusCode);
  },
} as const;

// Export all configurations as a single object for easy access
export const CONFIG = {
  APP: APP_CONFIG,
  NETWORK: NETWORK_CONFIG,
  DATABASE: DATABASE_CONFIG,
  MONITORING: MONITORING_CONFIG,
  SECURITY: SECURITY_CONFIG,
  BUSINESS: BUSINESS_CONFIG,
  API: API_CONSTANTS,
  DEV: DEV_CONFIG,
  TYPE_GUARDS,
} as const;

// Export type for the entire config object
export type AppConfig = typeof CONFIG;
