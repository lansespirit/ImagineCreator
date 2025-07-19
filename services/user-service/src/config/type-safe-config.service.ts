import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { UserServiceEnv } from './env.schema';

/**
 * Type-safe configuration service for user service
 * 用户服务的类型安全配置服务
 */

@Injectable()
export class TypeSafeConfigService {
  constructor(private readonly configService: ConfigService) {}

  /**
   * Get a configuration value with full type safety
   * 获取配置值，具有完整的类型安全
   */
  get<K extends keyof UserServiceEnv>(key: K): UserServiceEnv[K] {
    const value = this.configService.get<UserServiceEnv[K]>(key as string);

    if (value === undefined) {
      throw new Error(`Configuration key '${String(key)}' is not defined`);
    }

    return value;
  }

  /**
   * Get a configuration value with a fallback
   * 获取配置值，带有回退值
   */
  getOrDefault<K extends keyof UserServiceEnv>(
    key: K,
    defaultValue: UserServiceEnv[K]
  ): UserServiceEnv[K] {
    const value = this.configService.get<UserServiceEnv[K]>(key as string);
    return value !== undefined ? value : defaultValue;
  }

  /**
   * Check if a configuration key exists
   * 检查配置键是否存在
   */
  has<K extends keyof UserServiceEnv>(key: K): boolean {
    return this.configService.get(key as string) !== undefined;
  }

  /**
   * Get database configuration
   * 获取数据库配置
   */
  getDatabaseConfig() {
    return {
      host: this.get('DB_HOST'),
      port: this.get('DB_PORT'),
      username: this.get('DB_USERNAME'),
      password: this.get('DB_PASSWORD'),
      database: this.get('DB_NAME'),
    };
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
}
