import * as Joi from 'joi';

/**
 * Environment variables validation schema
 */
export const envValidator = Joi.object({
  // Application settings
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test', 'staging')
    .default('development'),
  PORT: Joi.number().port().default(8090),
  HOST: Joi.string().hostname().default('0.0.0.0'),
  
  // Database settings (required)
  DB_HOST: Joi.string().required(),
  DB_PORT: Joi.number().port().default(5442),
  DB_USERNAME: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),
  DB_NAME: Joi.string().required(),
  DB_LOGGING: Joi.string().valid('true', 'false').default('false'),
  DB_SSL: Joi.string().valid('true', 'false').default('false'),
  DB_SSL_REJECT_UNAUTHORIZED: Joi.string().valid('true', 'false').default('true'),
  DB_SYNCHRONIZE: Joi.string().valid('true', 'false').default('false'),
  DB_MIGRATIONS_RUN: Joi.string().valid('true', 'false').default('false'),
  DB_RETRY_ATTEMPTS: Joi.number().positive().default(3),
  DB_RETRY_DELAY: Joi.number().positive().default(3000),
  DB_MAX_QUERY_TIME: Joi.number().positive().default(10000),
  
  // JWT settings (required in production)
  JWT_SECRET: Joi.string().min(32).when('NODE_ENV', {
    is: 'production',
    then: Joi.required(),
    otherwise: Joi.optional().default('development-jwt-secret-change-in-production'),
  }),
  JWT_EXPIRES_IN: Joi.string().default('24h'),
  JWT_REFRESH_SECRET: Joi.string().min(32).when('NODE_ENV', {
    is: 'production', 
    then: Joi.required(),
    otherwise: Joi.optional().default('development-refresh-secret-change-in-production'),
  }),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),
  JWT_ISSUER: Joi.string().default('ImagineCreator'),
  JWT_AUDIENCE: Joi.string().default('ImagineCreator-Users'),
  JWT_ALGORITHM: Joi.string().default('HS256'),
  
  // API settings
  API_PREFIX: Joi.string().default('api/v1'),
  SWAGGER_PATH: Joi.string().default('api/docs'),
  SWAGGER_ENABLED: Joi.string().valid('true', 'false').default('false'),
  HEALTH_CHECK_PATH: Joi.string().default('health'),
  
  // CORS settings
  CORS_ENABLED: Joi.string().valid('true', 'false').default('true'),
  CORS_ORIGINS: Joi.string().default('http://localhost:3010,http://localhost:3011'),
  CORS_METHODS: Joi.string().default('GET,POST,PUT,DELETE,PATCH,OPTIONS'),
  CORS_ALLOWED_HEADERS: Joi.string().default('Content-Type,Authorization'),
  CORS_CREDENTIALS: Joi.string().valid('true', 'false').default('false'),
  CORS_MAX_AGE: Joi.number().positive().default(86400),
  
  // Rate limiting
  RATE_LIMIT_ENABLED: Joi.string().valid('true', 'false').default('true'),
  RATE_LIMIT_WINDOW: Joi.number().positive().default(60000),
  RATE_LIMIT_MAX: Joi.number().positive().default(100),
  
  // File upload
  MAX_FILE_SIZE: Joi.number().positive().default(10 * 1024 * 1024),
  ALLOWED_IMAGE_TYPES: Joi.string().default('image/jpeg,image/png,image/webp,image/gif'),
  ALLOWED_VIDEO_TYPES: Joi.string().default('video/mp4,video/webm,video/avi'),
  ALLOWED_DOCUMENT_TYPES: Joi.string().default('application/pdf'),
  UPLOAD_TEMP_DIR: Joi.string().default('./tmp/uploads'),
  
  // Cache settings
  CACHE_ENABLED: Joi.string().valid('true', 'false').default('true'),
  CACHE_TTL: Joi.number().positive().default(300),
  CACHE_MAX_ITEMS: Joi.number().positive().default(1000),
  CACHE_COMPRESS: Joi.string().valid('true', 'false').default('false'),
  
  // Redis settings (optional)
  REDIS_ENABLED: Joi.string().valid('true', 'false').default('false'),
  REDIS_HOST: Joi.string().when('REDIS_ENABLED', {
    is: 'true',
    then: Joi.string().default('localhost'),
    otherwise: Joi.optional(),
  }),
  REDIS_PORT: Joi.number().port().when('REDIS_ENABLED', {
    is: 'true',
    then: Joi.number().port().default(6379),
    otherwise: Joi.optional(),
  }),
  REDIS_PASSWORD: Joi.string().optional(),
  REDIS_DB: Joi.number().min(0).max(15).default(0),
  REDIS_MAX_RETRIES: Joi.number().positive().default(3),
  REDIS_RETRY_DELAY: Joi.number().positive().default(100),
  
  // Logging settings
  LOG_LEVEL: Joi.string()
    .valid('error', 'warn', 'info', 'debug', 'verbose')
    .default('info'),
  LOG_FORMAT: Joi.string()
    .valid('combined', 'common', 'dev', 'short', 'tiny')
    .default('combined'),
  LOG_FILE_ENABLED: Joi.string().valid('true', 'false').default('false'),
  LOG_DIR: Joi.string().default('./logs'),
  LOG_MAX_FILES: Joi.string().default('30d'),
  LOG_MAX_SIZE: Joi.string().default('100m'),
  LOG_DATABASE_ENABLED: Joi.string().valid('true', 'false').default('false'),
  LOG_SLOW_QUERIES: Joi.string().valid('true', 'false').default('false'),
  SLOW_QUERY_THRESHOLD: Joi.number().positive().default(1000),
  
  // Security settings
  BCRYPT_ROUNDS: Joi.number().min(10).max(15).default(12),
  SESSION_TIMEOUT: Joi.number().positive().default(24 * 60 * 60 * 1000),
  MAX_LOGIN_ATTEMPTS: Joi.number().positive().default(5),
  LOCKOUT_DURATION: Joi.number().positive().default(15 * 60 * 1000),
  PASSWORD_RESET_TIMEOUT: Joi.number().positive().default(60 * 60 * 1000),
  EMAIL_VERIFICATION_TIMEOUT: Joi.number().positive().default(24 * 60 * 60 * 1000),
  ENABLE_MFA: Joi.string().valid('true', 'false').default('false'),
  MFA_ISSUER: Joi.string().default('ImagineCreator'),
  
  // External services (optional)
  OPENAI_API_KEY: Joi.string().optional(),
  OPENAI_MODEL: Joi.string().default('gpt-4'),
  OPENAI_MAX_TOKENS: Joi.number().positive().default(4000),
  OPENAI_TIMEOUT: Joi.number().positive().default(30000),
  
  STABILITY_API_KEY: Joi.string().optional(),
  STABILITY_BASE_URL: Joi.string().uri().default('https://api.stability.ai'),
  STABILITY_TIMEOUT: Joi.number().positive().default(60000),
  
  MIDJOURNEY_API_KEY: Joi.string().optional(),
  MIDJOURNEY_WEBHOOK_URL: Joi.string().uri().optional(),
  MIDJOURNEY_TIMEOUT: Joi.number().positive().default(300000),
  
  // Stripe settings (optional)
  STRIPE_SECRET_KEY: Joi.string().optional(),
  STRIPE_PUBLISHABLE_KEY: Joi.string().optional(),
  STRIPE_WEBHOOK_SECRET: Joi.string().optional(),
  STRIPE_CURRENCY: Joi.string().default('usd'),
  
  // Email settings (optional)
  EMAIL_PROVIDER: Joi.string().valid('smtp', 'sendgrid', 'ses', 'mailgun').default('smtp'),
  EMAIL_FROM_NAME: Joi.string().default('ImagineCreator'),
  EMAIL_FROM_ADDRESS: Joi.string().email().default('noreply@imaginecreator.com'),
  EMAIL_ENABLE_RETRIES: Joi.string().valid('true', 'false').default('true'),
  EMAIL_MAX_RETRIES: Joi.number().positive().default(3),
  EMAIL_RETRY_DELAY: Joi.number().positive().default(1000),
  EMAIL_TIMEOUT: Joi.number().positive().default(30000),
  EMAIL_ENABLE_QUEUE: Joi.string().valid('true', 'false').default('false'),
  EMAIL_QUEUE_CONCURRENCY: Joi.number().positive().default(5),
  
  // SMTP settings
  SMTP_HOST: Joi.string().when('EMAIL_PROVIDER', {
    is: 'smtp',
    then: Joi.optional(),
    otherwise: Joi.forbidden(),
  }),
  SMTP_PORT: Joi.number().port().when('EMAIL_PROVIDER', {
    is: 'smtp',
    then: Joi.number().port().default(587),
    otherwise: Joi.forbidden(),
  }),
  SMTP_SECURE: Joi.string().valid('true', 'false').when('EMAIL_PROVIDER', {
    is: 'smtp',
    then: Joi.string().default('false'),
    otherwise: Joi.forbidden(),
  }),
  SMTP_USER: Joi.string().when('EMAIL_PROVIDER', {
    is: 'smtp',
    then: Joi.optional(),
    otherwise: Joi.forbidden(),
  }),
  SMTP_PASS: Joi.string().when('EMAIL_PROVIDER', {
    is: 'smtp',
    then: Joi.optional(),
    otherwise: Joi.forbidden(),
  }),
  
  // Storage settings
  STORAGE_PROVIDER: Joi.string().valid('local', 's3', 'gcs', 'azure').default('local'),
  LOCAL_UPLOAD_PATH: Joi.string().default('./uploads'),
  LOCAL_PUBLIC_PATH: Joi.string().default('/files'),
  
  // S3 settings
  S3_REGION: Joi.string().when('STORAGE_PROVIDER', {
    is: 's3',
    then: Joi.string().default('us-east-1'),
    otherwise: Joi.optional(),
  }),
  S3_BUCKET: Joi.string().when('STORAGE_PROVIDER', {
    is: 's3',
    then: Joi.required(),
    otherwise: Joi.optional(),
  }),
  S3_ACCESS_KEY_ID: Joi.string().when('STORAGE_PROVIDER', {
    is: 's3',
    then: Joi.required(),
    otherwise: Joi.optional(),
  }),
  S3_SECRET_ACCESS_KEY: Joi.string().when('STORAGE_PROVIDER', {
    is: 's3',
    then: Joi.required(),
    otherwise: Joi.optional(),
  }),
  
  // Analytics settings
  ANALYTICS_ENABLED: Joi.string().valid('true', 'false').default('true'),
  ANALYTICS_RETENTION_DAYS: Joi.number().positive().default(90),
  ANALYTICS_BATCH_SIZE: Joi.number().positive().default(1000),
  ANALYTICS_FLUSH_INTERVAL: Joi.number().positive().default(60000),
  ANALYTICS_REALTIME: Joi.string().valid('true', 'false').default('false'),
  
  // Webhook settings
  WEBHOOKS_ENABLED: Joi.string().valid('true', 'false').default('true'),
  WEBHOOK_TIMEOUT: Joi.number().positive().default(30000),
  WEBHOOK_MAX_RETRIES: Joi.number().positive().default(3),
  WEBHOOK_RETRY_DELAY: Joi.number().positive().default(1000),
  WEBHOOK_VERIFY_SIGNATURE: Joi.string().valid('true', 'false').default('true'),
  
  // Monitoring settings
  MONITORING_ENABLED: Joi.string().valid('true', 'false').default('true'),
  METRICS_PATH: Joi.string().default('/metrics'),
  HEALTH_CHECK_INTERVAL: Joi.number().positive().default(30000),
  PROMETHEUS_ENABLED: Joi.string().valid('true', 'false').default('false'),
  JAEGER_ENABLED: Joi.string().valid('true', 'false').default('false'),
  JAEGER_ENDPOINT: Joi.string().uri().optional(),
  
  // Feature flags
  FEATURE_USER_REGISTRATION: Joi.string().valid('true', 'false').default('true'),
  FEATURE_EMAIL_VERIFICATION: Joi.string().valid('true', 'false').default('true'),
  FEATURE_PASSWORD_RESET: Joi.string().valid('true', 'false').default('true'),
  FEATURE_MFA_ENROLLMENT: Joi.string().valid('true', 'false').default('false'),
  FEATURE_FILE_UPLOAD: Joi.string().valid('true', 'false').default('true'),
  FEATURE_IMAGE_GENERATION: Joi.string().valid('true', 'false').default('true'),
  FEATURE_ANALYTICS: Joi.string().valid('true', 'false').default('true'),
  FEATURE_WEBHOOKS: Joi.string().valid('true', 'false').default('false'),
  FEATURE_RATE_LIMITING: Joi.string().valid('true', 'false').default('true'),
  FEATURE_CACHING: Joi.string().valid('true', 'false').default('true'),
  FEATURE_AUDIT_LOGGING: Joi.string().valid('true', 'false').default('true'),
  
  // Development settings
  ENABLE_SEED_DATA: Joi.string().valid('true', 'false').default('false'),
  DEBUG_LOGGING: Joi.string().valid('true', 'false').default('false'),
  MOCK_EXTERNAL_SERVICES: Joi.string().valid('true', 'false').default('false'),
  BYPASS_AUTH: Joi.string().valid('true', 'false').default('false'),
});
