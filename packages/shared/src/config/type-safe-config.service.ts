import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { z } from 'zod';

/**
 * Type-safe configuration service with Zod validation
 * 类型安全的配置服务，集成Zod验证
 *
 * This service provides:
 * - Compile-time type safety for all environment variables
 * - Runtime validation with clear error messages
 * - Centralized configuration management
 * - Integration with NestJS ConfigService
 */

export interface TypeSafeConfigOptions {
  /**
   * Whether to throw an error if a variable is missing (default: true)
   * 如果变量缺失是否抛出错误（默认：true）
   */
  throwOnMissing?: boolean;

  /**
   * Whether to log access to configuration values (default: false)
   * 是否记录配置值访问日志（默认：false）
   */
  logAccess?: boolean;
}

@Injectable()
export class TypeSafeConfigService<T extends Record<string, any>> {
  private readonly logger = new Logger(TypeSafeConfigService.name);
  private readonly validatedConfig: T;

  constructor(
    private readonly configService: ConfigService,
    private readonly schema: z.ZodSchema<T>,
    private readonly options: TypeSafeConfigOptions = {}
  ) {
    // Validate configuration at service instantiation
    this.validatedConfig = this.validateConfiguration();
  }

  /**
   * Get a configuration value with full type safety
   * 获取配置值，具有完整的类型安全
   */
  get<K extends keyof T>(key: K): T[K] {
    if (this.options.logAccess) {
      this.logger.debug(`Accessing configuration key: ${String(key)}`);
    }

    const value = this.validatedConfig[key];

    if (value === undefined && this.options.throwOnMissing !== false) {
      throw new Error(`Configuration key '${String(key)}' is not defined`);
    }

    return value;
  }

  /**
   * Get a configuration value with a fallback
   * 获取配置值，带有回退值
   */
  getOrDefault<K extends keyof T>(key: K, defaultValue: T[K]): T[K] {
    const value = this.validatedConfig[key];
    return value !== undefined ? value : defaultValue;
  }

  /**
   * Get multiple configuration values at once
   * 一次获取多个配置值
   */
  getMultiple<K extends keyof T>(...keys: K[]): Pick<T, K> {
    const result = {} as Pick<T, K>;

    keys.forEach(key => {
      result[key] = this.get(key);
    });

    return result;
  }

  /**
   * Check if a configuration key exists
   * 检查配置键是否存在
   */
  has<K extends keyof T>(key: K): boolean {
    return this.validatedConfig[key] !== undefined;
  }

  /**
   * Get all configuration values
   * 获取所有配置值
   */
  getAll(): Readonly<T> {
    return Object.freeze({ ...this.validatedConfig });
  }

  /**
   * Get configuration for a specific section (useful for nested configs)
   * 获取特定部分的配置（用于嵌套配置）
   */
  getSection<K extends keyof T>(sectionKey: K): T[K] {
    return this.get(sectionKey);
  }

  /**
   * Validate current environment against schema
   * 根据模式验证当前环境
   */
  private validateConfiguration(): T {
    try {
      const rawConfig = this.extractConfigFromEnv();
      const parseResult = this.schema.safeParse(rawConfig);

      if (!parseResult.success) {
        this.handleValidationError(parseResult.error);
      }

      this.logger.log('✅ Configuration validation successful');
      return parseResult.data;
    } catch (error) {
      this.logger.error('❌ Configuration validation failed', error);
      throw error;
    }
  }

  /**
   * Extract configuration values from environment
   * 从环境中提取配置值
   */
  private extractConfigFromEnv(): Record<string, any> {
    const config: Record<string, any> = {};

    // Extract all keys from schema to know what to look for
    const schemaShape = this.getSchemaKeys();

    schemaShape.forEach(key => {
      const value = this.configService.get(key);
      if (value !== undefined) {
        config[key] = value;
      }
    });

    return config;
  }

  /**
   * Get all keys from the Zod schema
   * 从Zod模式获取所有键
   */
  private getSchemaKeys(): string[] {
    try {
      // For object schemas, extract keys from shape
      const schemaDef = (this.schema as any)._def;

      if (schemaDef.typeName === 'ZodObject') {
        return Object.keys(schemaDef.shape());
      }

      // For other schema types, try to extract through parsing an empty object
      const parseResult = this.schema.safeParse({});
      if (parseResult.success) {
        return Object.keys(parseResult.data);
      }

      // Fallback: extract from error paths
      if (!parseResult.success) {
        return parseResult.error.issues.map(issue => issue.path[0]).filter(Boolean) as string[];
      }

      return [];
    } catch (error) {
      this.logger.warn('Could not extract schema keys, falling back to process.env', error);
      return Object.keys(process.env);
    }
  }

  /**
   * Handle validation errors with detailed logging
   * 处理验证错误，包含详细日志
   */
  private handleValidationError(error: z.ZodError): never {
    const missingVariables: string[] = [];
    const invalidVariables: Array<{ key: string; error: string }> = [];

    error.issues.forEach(issue => {
      const path = issue.path.join('.');

      if (issue.code === 'invalid_type' && (issue as any).received === 'undefined') {
        missingVariables.push(path);
      } else {
        invalidVariables.push({
          key: path,
          error: issue.message,
        });
      }
    });

    const errorMessages: string[] = ['❌ Configuration validation failed:'];

    if (missingVariables.length > 0) {
      errorMessages.push(`Missing required variables: ${missingVariables.join(', ')}`);
    }

    if (invalidVariables.length > 0) {
      errorMessages.push('Invalid variable values:');
      invalidVariables.forEach(({ key, error }) => {
        errorMessages.push(`  - ${key}: ${error}`);
      });
    }

    errorMessages.push('');
    errorMessages.push('Please check your environment configuration.');

    const fullErrorMessage = errorMessages.join('\n');
    throw new Error(fullErrorMessage);
  }
}

/**
 * Factory function to create a type-safe config service
 * 工厂函数用于创建类型安全的配置服务
 */
export function createTypeSafeConfigService<T extends Record<string, any>>(
  schema: z.ZodSchema<T>,
  options?: TypeSafeConfigOptions
) {
  return class extends TypeSafeConfigService<T> {
    constructor(configService: ConfigService) {
      super(configService, schema, options);
    }
  };
}

/**
 * Decorator for injecting type-safe configuration
 * 用于注入类型安全配置的装饰器
 */
export const InjectTypeSafeConfig = (_token: string) => {
  return function (
    _target: any,
    _propertyKey: string | symbol | undefined,
    _parameterIndex: number
  ) {
    // This would be implemented using NestJS's custom decorators
    // For now, it's a placeholder for future implementation
  };
};
