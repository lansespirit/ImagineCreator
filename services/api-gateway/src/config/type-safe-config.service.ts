import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiGatewayEnv } from './env.schema';

/**
 * Type-safe configuration service for API Gateway
 * API网关的类型安全配置服务
 */

@Injectable()
export class TypeSafeConfigService {
  constructor(private readonly configService: ConfigService) {}

  /**
   * Get a configuration value with full type safety
   * 获取配置值，具有完整的类型安全
   */
  get<K extends keyof ApiGatewayEnv>(key: K): ApiGatewayEnv[K] {
    const value = this.configService.get<ApiGatewayEnv[K]>(key as string);

    if (value === undefined) {
      throw new Error(`Configuration key '${String(key)}' is not defined`);
    }

    return value;
  }

  /**
   * Get a configuration value with a fallback
   * 获取配置值，带有回退值
   */
  getOrDefault<K extends keyof ApiGatewayEnv>(
    key: K,
    defaultValue: ApiGatewayEnv[K]
  ): ApiGatewayEnv[K] {
    const value = this.configService.get<ApiGatewayEnv[K]>(key as string);
    return value !== undefined ? value : defaultValue;
  }

  /**
   * Check if a configuration key exists
   * 检查配置键是否存在
   */
  has<K extends keyof ApiGatewayEnv>(key: K): boolean {
    return this.configService.get(key as string) !== undefined;
  }

  /**
   * Get JWT configuration
   * 获取JWT配置
   */
  getJwtConfig() {
    return {
      secret: this.get('JWT_SECRET'),
      expiresIn: this.get('JWT_EXPIRES_IN'),
    };
  }

  /**
   * Get Redis configuration
   * 获取Redis配置
   */
  getRedisConfig() {
    return {
      host: this.get('REDIS_HOST'),
      port: this.get('REDIS_PORT'),
      password: this.getOrDefault('REDIS_PASSWORD', undefined),
    };
  }

  /**
   * Get all service URLs
   * 获取所有服务URL
   */
  getServiceUrls() {
    return {
      userService: this.get('USER_SERVICE_URL'),
      aiAgentService: this.get('AI_AGENT_SERVICE_URL'),
      templateService: this.get('TEMPLATE_SERVICE_URL'),
      generationService: this.get('GENERATION_SERVICE_URL'),
    };
  }

  /**
   * Get service configuration
   * 获取服务配置
   */
  getServiceConfig() {
    return {
      name: this.get('SERVICE_NAME'),
      port: this.get('PORT'),
      environment: this.get('NODE_ENV'),
      logLevel: this.get('LOG_LEVEL'),
    };
  }
}
