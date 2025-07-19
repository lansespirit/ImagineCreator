import { z } from 'zod';

// Base configuration schema
const ServiceConfigSchema = z.object({
  NODE_ENV: z.enum(['development', 'testing', 'production', 'staging']).default('development'),
  PORT: z.coerce.number().min(1000).max(65535).default(8095),
  SERVICE_NAME: z.literal('analytics-service'),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug', 'verbose']).default('info'),
});

// Database configuration schema
const DatabaseConfigSchema = z.object({
  DB_HOST: z.string().default('localhost'),
  DB_PORT: z.coerce.number().min(1).max(65535).default(5442),
  DB_USERNAME: z.string().min(1),
  DB_PASSWORD: z.string().min(1),
  DB_NAME: z.string().min(1).default('imagine_creator'),
});

// JWT configuration schema
const JwtConfigSchema = z.object({
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_SECRET: z.string().min(32),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
});

// Redis configuration schema
const RedisConfigSchema = z.object({
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.coerce.number().min(1).max(65535).default(6389),
  REDIS_PASSWORD: z.string().optional(),
  REDIS_DB: z.coerce.number().min(0).max(15).default(0),
  REDIS_URL: z.string().url().optional(),
});

// Analytics-specific configuration
const AnalyticsConfigSchema = z.object({
  METRICS_RETENTION_DAYS: z.coerce.number().min(1).max(365).default(90),
  BATCH_SIZE: z.coerce.number().min(1).max(10000).default(1000),
  AGGREGATION_INTERVAL_MINUTES: z.coerce.number().min(1).max(1440).default(60),
  ENABLE_REAL_TIME_METRICS: z.boolean().default(true),
});

// Main analytics service environment schema
export const AnalyticsServiceEnvSchema = ServiceConfigSchema.merge(DatabaseConfigSchema)
  .merge(JwtConfigSchema)
  .merge(RedisConfigSchema)
  .merge(AnalyticsConfigSchema);

export type AnalyticsServiceEnv = z.infer<typeof AnalyticsServiceEnvSchema>;
