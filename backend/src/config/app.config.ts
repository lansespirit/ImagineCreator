import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  // Application settings
  name: 'ImagineCreator Backend',
  version: '1.0.0',
  port: parseInt(process.env.PORT || '8090', 10),
  environment: process.env.NODE_ENV || 'development',
  
  // API settings
  apiPrefix: process.env.API_PREFIX || 'api/v1',
  swaggerPath: process.env.SWAGGER_PATH || 'api/docs',
  
  // CORS settings
  corsOrigins: process.env.CORS_ORIGINS?.split(',') || [
    'http://localhost:3010', // Web app
    'http://localhost:3011', // Admin app
  ],
  
  // Rate limiting (from API Gateway)
  rateLimit: {
    ttl: parseInt(process.env.RATE_LIMIT_TTL || '60', 10),
    limit: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  },
  
  // JWT settings
  jwt: {
    secret: process.env.JWT_SECRET || 'your-jwt-secret-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'your-refresh-secret',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },
  
  // File upload settings
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760', 10), // 10MB
    allowedImageTypes: ['image/jpeg', 'image/png', 'image/webp'],
  },
  
  // External service URLs (for AI services)
  services: {
    openaiApiKey: process.env.OPENAI_API_KEY,
    stabilityApiKey: process.env.STABILITY_API_KEY,
    midjourney: {
      apiKey: process.env.MIDJOURNEY_API_KEY,
      webhookUrl: process.env.MIDJOURNEY_WEBHOOK_URL,
    },
  },
  
  // Storage settings
  storage: {
    provider: process.env.STORAGE_PROVIDER || 'local',
    local: {
      uploadPath: process.env.LOCAL_UPLOAD_PATH || './uploads',
    },
    s3: {
      bucket: process.env.S3_BUCKET,
      region: process.env.S3_REGION || 'us-east-1',
      accessKeyId: process.env.S3_ACCESS_KEY_ID,
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
    },
  },
  
  // Email settings (for notifications)
  email: {
    provider: process.env.EMAIL_PROVIDER || 'smtp',
    smtp: {
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    },
    from: {
      name: process.env.EMAIL_FROM_NAME || 'ImagineCreator',
      address: process.env.EMAIL_FROM_ADDRESS || 'noreply@imaginecreator.com',
    },
  },
  
  // Analytics settings
  analytics: {
    trackingEnabled: process.env.ANALYTICS_ENABLED !== 'false',
    retentionDays: parseInt(process.env.ANALYTICS_RETENTION_DAYS || '90', 10),
  },
}));