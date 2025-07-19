import { z } from 'zod';

/**
 * User service environment schema with validation
 * 用户服务环境变量模式定义和验证
 */

// Database configuration schema
export const DatabaseConfigSchema = z.object({
  DB_HOST: z.string().min(1, 'Database host is required'),
  DB_PORT: z.coerce.number().int().min(1).max(65535).default(5442),
  DB_USERNAME: z.string().min(1, 'Database username is required'),
  DB_PASSWORD: z.string().min(1, 'Database password is required'),
  DB_NAME: z.string().min(1, 'Database name is required'),
});

// JWT configuration schema
export const JwtConfigSchema = z.object({
  JWT_SECRET: z.string().min(32, 'JWT secret must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('15m'),
});

// Service configuration schema
export const ServiceConfigSchema = z.object({
  NODE_ENV: z.enum(['development', 'testing', 'production', 'staging']).default('development'),
  PORT: z.coerce.number().int().min(1000).max(65535).default(8091),
  SERVICE_NAME: z.string().min(1, 'Service name is required'),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug', 'verbose']).default('info'),
});

// Redis configuration schema
export const RedisConfigSchema = z.object({
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.coerce.number().int().min(1).max(65535).default(6389),
  REDIS_PASSWORD: z.string().optional(),
});

// Complete user service environment schema
export const UserServiceEnvSchema = DatabaseConfigSchema.merge(JwtConfigSchema)
  .merge(ServiceConfigSchema)
  .merge(RedisConfigSchema);

export type UserServiceEnv = z.infer<typeof UserServiceEnvSchema>;
