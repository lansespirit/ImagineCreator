import { z } from 'zod';

/**
 * API Gateway environment schema with validation
 * API网关环境变量模式定义和验证
 */

// JWT configuration schema
export const JwtConfigSchema = z.object({
  JWT_SECRET: z.string().min(32, 'JWT secret must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().default('1h'),
});

// Service configuration schema
export const ServiceConfigSchema = z.object({
  NODE_ENV: z.enum(['development', 'testing', 'production', 'staging']).default('development'),
  PORT: z.coerce.number().int().min(1000).max(65535).default(8090),
  SERVICE_NAME: z.string().min(1, 'Service name is required'),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug', 'verbose']).default('info'),
});

// Redis configuration schema
export const RedisConfigSchema = z.object({
  REDIS_HOST: z.string().default('localhost'),
  REDIS_PORT: z.coerce.number().int().min(1).max(65535).default(6389),
  REDIS_PASSWORD: z.string().optional(),
});

// External service URLs schema
export const ExternalServicesSchema = z.object({
  USER_SERVICE_URL: z.string().url().default('http://localhost:8091'),
  AI_AGENT_SERVICE_URL: z.string().url().default('http://localhost:8092'),
  TEMPLATE_SERVICE_URL: z.string().url().default('http://localhost:8093'),
  GENERATION_SERVICE_URL: z.string().url().default('http://localhost:8094'),
});

// Complete API Gateway environment schema
export const ApiGatewayEnvSchema = ServiceConfigSchema.merge(JwtConfigSchema)
  .merge(RedisConfigSchema)
  .merge(ExternalServicesSchema);

export type ApiGatewayEnv = z.infer<typeof ApiGatewayEnvSchema>;
