/**
 * Application-wide constants
 */
export const APP_CONSTANTS = {
  // Application metadata
  NAME: 'ImagineCreator Backend',
  VERSION: '1.0.0',
  DESCRIPTION: 'AI-powered intelligent image creation platform',
  
  // API configuration
  API_PREFIX: 'api/v1',
  SWAGGER_PATH: 'api/docs',
  HEALTH_CHECK_PATH: 'health',
  
  // Pagination defaults
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  MIN_PAGE_SIZE: 1,
  
  // File upload limits
  MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  
  // Cache settings
  DEFAULT_CACHE_TTL: 300, // 5 minutes
  LONG_CACHE_TTL: 3600, // 1 hour
  SHORT_CACHE_TTL: 60, // 1 minute
  
  // Rate limiting
  DEFAULT_RATE_LIMIT: {
    TTL: 60, // seconds
    LIMIT: 100, // requests per TTL
  },
  
  // Authentication
  JWT_EXPIRES_IN: '24h',
  REFRESH_TOKEN_EXPIRES_IN: '7d',
  PASSWORD_RESET_EXPIRES_IN: '1h',
  EMAIL_VERIFICATION_EXPIRES_IN: '24h',
  
  // Session management
  MAX_ACTIVE_SESSIONS: 5,
  SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
  
  // Database
  CONNECTION_TIMEOUT: 60000, // 60 seconds
  QUERY_TIMEOUT: 30000, // 30 seconds
  
  // External services
  AI_GENERATION_TIMEOUT: 300000, // 5 minutes
  
  // Validation
  MIN_PASSWORD_LENGTH: 8,
  MAX_PASSWORD_LENGTH: 128,
  MAX_NAME_LENGTH: 100,
  MAX_DESCRIPTION_LENGTH: 1000,
  
  // Business rules
  MAX_GENERATIONS_PER_DAY: {
    FREE: 10,
    BASIC: 100,
    PRO: 1000,
    ENTERPRISE: -1, // Unlimited
  },
  
  // Webhooks
  WEBHOOK_TIMEOUT: 30000, // 30 seconds
  WEBHOOK_RETRY_ATTEMPTS: 3,
} as const;