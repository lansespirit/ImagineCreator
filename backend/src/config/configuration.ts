import { registerAs } from '@nestjs/config';
import { DatabaseConfig } from './database.config';
import { JwtConfig } from './jwt.config';
import { EmailConfig } from './email.config';
import { StorageConfig } from './storage.config';
import { SwaggerConfig } from './swagger.config';

/**
 * Main configuration factory that combines all configuration modules
 */
export const configuration = registerAs('app', () => ({
  // Application metadata
  name: process.env.APP_NAME || 'ImagineCreator Backend',
  version: process.env.APP_VERSION || '1.0.0',
  environment: process.env.NODE_ENV || 'development',
  
  // Server configuration
  server: {
    port: parseInt(process.env.PORT, 10) || 8090,
    host: process.env.HOST || '0.0.0.0',
    apiPrefix: process.env.API_PREFIX || 'api/v1',
    swaggerPath: process.env.SWAGGER_PATH || 'api/docs',
    healthCheckPath: process.env.HEALTH_CHECK_PATH || 'health',
  },

  // CORS configuration
  cors: {
    enabled: process.env.CORS_ENABLED !== 'false',
    origins: process.env.CORS_ORIGINS?.split(',') || [
      'http://localhost:3010', // Web app
      'http://localhost:3011', // Admin app
    ],
    methods: process.env.CORS_METHODS?.split(',') || ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: process.env.CORS_ALLOWED_HEADERS?.split(',') || ['Content-Type', 'Authorization'],
    credentials: process.env.CORS_CREDENTIALS === 'true',
    maxAge: parseInt(process.env.CORS_MAX_AGE, 10) || 86400, // 24 hours
  },

  // Rate limiting configuration
  rateLimit: {
    enabled: process.env.RATE_LIMIT_ENABLED !== 'false',
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW, 10) || 60 * 1000, // 1 minute
    max: parseInt(process.env.RATE_LIMIT_MAX, 10) || 100, // requests per window
    standardHeaders: process.env.RATE_LIMIT_STANDARD_HEADERS !== 'false',
    legacyHeaders: process.env.RATE_LIMIT_LEGACY_HEADERS === 'true',
    skipSuccessfulRequests: process.env.RATE_LIMIT_SKIP_SUCCESS === 'true',
    skipFailedRequests: process.env.RATE_LIMIT_SKIP_FAILED === 'true',
  },

  // File upload configuration
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE, 10) || 10 * 1024 * 1024, // 10MB
    allowedImageTypes: process.env.ALLOWED_IMAGE_TYPES?.split(',') || [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
      'image/gif',
    ],
    allowedVideoTypes: process.env.ALLOWED_VIDEO_TYPES?.split(',') || [
      'video/mp4',
      'video/webm',
      'video/avi',
    ],
    allowedDocumentTypes: process.env.ALLOWED_DOCUMENT_TYPES?.split(',') || [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
    tempDir: process.env.UPLOAD_TEMP_DIR || './tmp/uploads',
  },

  // Cache configuration
  cache: {
    enabled: process.env.CACHE_ENABLED !== 'false',
    ttl: parseInt(process.env.CACHE_TTL, 10) || 300, // 5 minutes
    max: parseInt(process.env.CACHE_MAX_ITEMS, 10) || 1000,
    compress: process.env.CACHE_COMPRESS === 'true',
    redis: {
      enabled: process.env.REDIS_ENABLED === 'true',
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT, 10) || 6379,
      password: process.env.REDIS_PASSWORD,
      db: parseInt(process.env.REDIS_DB, 10) || 0,
      maxRetriesPerRequest: parseInt(process.env.REDIS_MAX_RETRIES, 10) || 3,
      retryDelayOnFailover: parseInt(process.env.REDIS_RETRY_DELAY, 10) || 100,
    },
  },

  // Logging configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: process.env.LOG_FORMAT || 'combined',
    enableFileLogging: process.env.LOG_FILE_ENABLED === 'true',
    logDir: process.env.LOG_DIR || './logs',
    maxFiles: process.env.LOG_MAX_FILES || '30d',
    maxSize: process.env.LOG_MAX_SIZE || '100m',
    enableDatabaseLogging: process.env.LOG_DATABASE_ENABLED === 'true',
    enableSlowQueryLogging: process.env.LOG_SLOW_QUERIES === 'true',
    slowQueryThreshold: parseInt(process.env.SLOW_QUERY_THRESHOLD, 10) || 1000, // 1 second
  },

  // Security configuration
  security: {
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS, 10) || 12,
    sessionTimeout: parseInt(process.env.SESSION_TIMEOUT, 10) || 24 * 60 * 60 * 1000, // 24 hours
    maxLoginAttempts: parseInt(process.env.MAX_LOGIN_ATTEMPTS, 10) || 5,
    lockoutDuration: parseInt(process.env.LOCKOUT_DURATION, 10) || 15 * 60 * 1000, // 15 minutes
    passwordResetTimeout: parseInt(process.env.PASSWORD_RESET_TIMEOUT, 10) || 60 * 60 * 1000, // 1 hour
    emailVerificationTimeout: parseInt(process.env.EMAIL_VERIFICATION_TIMEOUT, 10) || 24 * 60 * 60 * 1000, // 24 hours
    enableMfa: process.env.ENABLE_MFA === 'true',
    mfaIssuer: process.env.MFA_ISSUER || 'ImagineCreator',
  },

  // External services configuration
  externalServices: {
    openai: {
      apiKey: process.env.OPENAI_API_KEY,
      model: process.env.OPENAI_MODEL || 'gpt-4',
      maxTokens: parseInt(process.env.OPENAI_MAX_TOKENS, 10) || 4000,
      timeout: parseInt(process.env.OPENAI_TIMEOUT, 10) || 30000, // 30 seconds
    },
    stability: {
      apiKey: process.env.STABILITY_API_KEY,
      baseUrl: process.env.STABILITY_BASE_URL || 'https://api.stability.ai',
      timeout: parseInt(process.env.STABILITY_TIMEOUT, 10) || 60000, // 1 minute
    },
    midjourney: {
      apiKey: process.env.MIDJOURNEY_API_KEY,
      webhookUrl: process.env.MIDJOURNEY_WEBHOOK_URL,
      timeout: parseInt(process.env.MIDJOURNEY_TIMEOUT, 10) || 300000, // 5 minutes
    },
    stripe: {
      secretKey: process.env.STRIPE_SECRET_KEY,
      publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET,
      currency: process.env.STRIPE_CURRENCY || 'usd',
    },
  },

  // Analytics configuration
  analytics: {
    enabled: process.env.ANALYTICS_ENABLED !== 'false',
    retentionDays: parseInt(process.env.ANALYTICS_RETENTION_DAYS, 10) || 90,
    batchSize: parseInt(process.env.ANALYTICS_BATCH_SIZE, 10) || 1000,
    flushInterval: parseInt(process.env.ANALYTICS_FLUSH_INTERVAL, 10) || 60000, // 1 minute
    enableRealTime: process.env.ANALYTICS_REALTIME === 'true',
  },

  // Webhook configuration
  webhooks: {
    enabled: process.env.WEBHOOKS_ENABLED !== 'false',
    timeout: parseInt(process.env.WEBHOOK_TIMEOUT, 10) || 30000, // 30 seconds
    maxRetries: parseInt(process.env.WEBHOOK_MAX_RETRIES, 10) || 3,
    retryDelay: parseInt(process.env.WEBHOOK_RETRY_DELAY, 10) || 1000, // 1 second
    verifySignature: process.env.WEBHOOK_VERIFY_SIGNATURE !== 'false',
  },

  // Monitoring configuration
  monitoring: {
    enabled: process.env.MONITORING_ENABLED !== 'false',
    metricsPath: process.env.METRICS_PATH || '/metrics',
    healthCheckInterval: parseInt(process.env.HEALTH_CHECK_INTERVAL, 10) || 30000, // 30 seconds
    enablePrometheus: process.env.PROMETHEUS_ENABLED === 'true',
    enableJaeger: process.env.JAEGER_ENABLED === 'true',
    jaegerEndpoint: process.env.JAEGER_ENDPOINT,
  },

  // Feature flags
  features: {
    enableUserRegistration: process.env.FEATURE_USER_REGISTRATION !== 'false',
    enableEmailVerification: process.env.FEATURE_EMAIL_VERIFICATION !== 'false',
    enablePasswordReset: process.env.FEATURE_PASSWORD_RESET !== 'false',
    enableMfaEnrollment: process.env.FEATURE_MFA_ENROLLMENT === 'true',
    enableFileUpload: process.env.FEATURE_FILE_UPLOAD !== 'false',
    enableImageGeneration: process.env.FEATURE_IMAGE_GENERATION !== 'false',
    enableAnalytics: process.env.FEATURE_ANALYTICS !== 'false',
    enableWebhooks: process.env.FEATURE_WEBHOOKS === 'true',
    enableRateLimiting: process.env.FEATURE_RATE_LIMITING !== 'false',
    enableCaching: process.env.FEATURE_CACHING !== 'false',
    enableAuditLogging: process.env.FEATURE_AUDIT_LOGGING !== 'false',
  },

  // Development configuration
  development: {
    enableSwagger: process.env.NODE_ENV === 'development' || process.env.ENABLE_SWAGGER === 'true',
    enableSeedData: process.env.ENABLE_SEED_DATA === 'true',
    enableDebugLogging: process.env.DEBUG_LOGGING === 'true',
    mockExternalServices: process.env.MOCK_EXTERNAL_SERVICES === 'true',
    bypassAuthentication: process.env.BYPASS_AUTH === 'true',
  },
}));