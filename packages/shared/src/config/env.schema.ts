import { z } from 'zod';

/**
 * Environment variable schema with validation and type inference
 * 环境变量模式定义，包含验证和类型推断
 *
 * Benefits:
 * - Type safety at compile time
 * - Runtime validation at startup
 * - Single source of truth for all environment variables
 * - Clear error messages when validation fails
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
  JWT_REFRESH_SECRET: z.string().min(32, 'JWT refresh secret must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d'),
});

// Service configuration schema
export const ServiceConfigSchema = z.object({
  NODE_ENV: z.enum(['development', 'testing', 'production', 'staging']).default('development'),
  PORT: z.coerce.number().int().min(1000).max(65535).default(3000),
  SERVICE_NAME: z.string().min(1, 'Service name is required'),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug', 'verbose']).default('info'),
});

// External services schema
export const ExternalServicesSchema = z.object({
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.coerce.number().int().min(1).max(65535).default(6389),
  REDIS_PASSWORD: z.string().optional(),

  KAFKA_BROKERS: z.string().default('localhost:9102'),
  KAFKA_CLIENT_ID: z.string().optional(),

  MINIO_ENDPOINT: z.string().default('localhost'),
  MINIO_PORT: z.coerce.number().int().min(1).max(65535).default(9010),
  MINIO_ACCESS_KEY: z.string().min(1, 'MinIO access key is required'),
  MINIO_SECRET_KEY: z.string().min(1, 'MinIO secret key is required'),
});

// Complete environment schema combining all sections
export const EnvironmentSchema = DatabaseConfigSchema.merge(JwtConfigSchema)
  .merge(ServiceConfigSchema)
  .merge(ExternalServicesSchema);

// Export type for TypeScript usage
export type EnvironmentVariables = z.infer<typeof EnvironmentSchema>;

/**
 * Service-specific schema subsets for better organization
 * 服务特定的模式子集，更好的组织结构
 */

// User service specific variables
export const UserServiceEnvSchema = EnvironmentSchema.pick({
  NODE_ENV: true,
  PORT: true,
  SERVICE_NAME: true,
  LOG_LEVEL: true,
  DB_HOST: true,
  DB_PORT: true,
  DB_USERNAME: true,
  DB_PASSWORD: true,
  DB_NAME: true,
  JWT_SECRET: true,
  JWT_EXPIRES_IN: true,
  REDIS_HOST: true,
  REDIS_PORT: true,
  REDIS_PASSWORD: true,
}).extend({
  // Make JWT_REFRESH_SECRET optional for user-service
  JWT_REFRESH_SECRET: z
    .string()
    .min(32, 'JWT refresh secret must be at least 32 characters')
    .optional(),
  JWT_REFRESH_EXPIRES_IN: z.string().default('7d').optional(),
});

// Analytics service specific variables
export const AnalyticsServiceEnvSchema = EnvironmentSchema.pick({
  NODE_ENV: true,
  PORT: true,
  SERVICE_NAME: true,
  LOG_LEVEL: true,
  DB_HOST: true,
  DB_PORT: true,
  DB_USERNAME: true,
  DB_PASSWORD: true,
  DB_NAME: true,
  JWT_SECRET: true,
  KAFKA_BROKERS: true,
  KAFKA_CLIENT_ID: true,
});

// API Gateway specific variables
export const ApiGatewayEnvSchema = EnvironmentSchema.pick({
  NODE_ENV: true,
  PORT: true,
  SERVICE_NAME: true,
  LOG_LEVEL: true,
  JWT_SECRET: true,
  JWT_REFRESH_SECRET: true,
  REDIS_HOST: true,
  REDIS_PORT: true,
  REDIS_PASSWORD: true,
});

// Web app specific variables
export const WebAppEnvSchema = EnvironmentSchema.pick({
  NODE_ENV: true,
  PORT: true,
  LOG_LEVEL: true,
});

export type UserServiceEnv = z.infer<typeof UserServiceEnvSchema>;
export type AnalyticsServiceEnv = z.infer<typeof AnalyticsServiceEnvSchema>;
export type ApiGatewayEnv = z.infer<typeof ApiGatewayEnvSchema>;
export type WebAppEnv = z.infer<typeof WebAppEnvSchema>;
