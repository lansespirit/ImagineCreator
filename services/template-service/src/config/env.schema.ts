import { z } from 'zod';

// Base service configuration
const ServiceConfigSchema = z.object({
  NODE_ENV: z.enum(['development', 'testing', 'production', 'staging']).default('development'),
  PORT: z.coerce.number().min(1000).max(65535).default(8093),
  SERVICE_NAME: z.literal('template-service'),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug', 'verbose']).default('info'),
});

// Database configuration
const DatabaseConfigSchema = z.object({
  DB_HOST: z.string().default('localhost'),
  DB_PORT: z.coerce.number().min(1).max(65535).default(5442),
  DB_USERNAME: z.string().min(1),
  DB_PASSWORD: z.string().min(1),
  DB_NAME: z.string().min(1).default('imagine_creator'),
});

// JWT configuration
const JwtConfigSchema = z.object({
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
});

// Template-specific configuration
const TemplateConfigSchema = z.object({
  TEMPLATE_CACHE_TTL: z.coerce.number().min(60).max(86400).default(3600), // 1 hour default
  MAX_TEMPLATE_SIZE: z.coerce.number().min(1024).max(104857600).default(10485760), // 10MB default
  ENABLE_TEMPLATE_VERSIONING: z.coerce.boolean().default(true),
  TEMPLATE_STORAGE_PATH: z.string().default('./templates'),
  MAX_TEMPLATES_PER_USER: z.coerce.number().min(1).max(1000).default(100),
});

// File storage configuration
const StorageConfigSchema = z.object({
  MINIO_ENDPOINT: z.string().default('localhost'),
  MINIO_PORT: z.coerce.number().min(1).max(65535).default(9010),
  MINIO_ACCESS_KEY: z.string().min(1),
  MINIO_SECRET_KEY: z.string().min(1),
  MINIO_USE_SSL: z.coerce.boolean().default(false),
  MINIO_BUCKET_NAME: z.string().default('imagine-creator-templates'),
});

// Main template service environment schema
export const TemplateServiceEnvSchema = ServiceConfigSchema.merge(DatabaseConfigSchema)
  .merge(JwtConfigSchema)
  .merge(TemplateConfigSchema)
  .merge(StorageConfigSchema);

export type TemplateServiceEnv = z.infer<typeof TemplateServiceEnvSchema>;
