import { DynamicModule, Global, Module, Provider } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { z } from 'zod';
import { TypeSafeConfigService, TypeSafeConfigOptions } from './type-safe-config.service';
import { EnvironmentValidator } from './env.validator';

/**
 * Configuration module for type-safe environment variable management
 * 类型安全环境变量管理的配置模块
 */

export interface TypeSafeConfigModuleOptions<T = any> {
  /**
   * Zod schema for validation
   * 用于验证的Zod模式
   */
  schema: z.ZodSchema<T>;

  /**
   * Service name for logging purposes
   * 用于日志记录的服务名称
   */
  serviceName?: string;

  /**
   * Configuration options
   * 配置选项
   */
  options?: TypeSafeConfigOptions;

  /**
   * Custom token for the configuration service
   * 配置服务的自定义令牌
   */
  token?: string;

  /**
   * Whether to validate environment variables at module initialization
   * 是否在模块初始化时验证环境变量
   */
  validateOnInit?: boolean;

  /**
   * Path to .env file (optional)
   * .env文件路径（可选）
   */
  envFilePath?: string | string[];

  /**
   * Whether the configuration module should be global
   * 配置模块是否应该是全局的
   */
  isGlobal?: boolean;
}

@Global()
@Module({})
export class TypeSafeConfigModule {
  /**
   * Register the configuration module with a specific schema
   * 使用特定模式注册配置模块
   */
  static register<T extends Record<string, any>>(
    options: TypeSafeConfigModuleOptions<T>
  ): DynamicModule {
    const {
      schema,
      serviceName,
      options: configOptions = {},
      token = 'TYPE_SAFE_CONFIG_SERVICE',
      validateOnInit = true,
      envFilePath = ['.env.local', '.env'],
      isGlobal = true,
    } = options;

    // Validate environment variables if requested
    if (validateOnInit) {
      EnvironmentValidator.validate(schema, process.env, serviceName);
    }

    // Create the type-safe config service provider
    const typeSafeConfigProvider: Provider = {
      provide: token,
      useFactory: (configService: ConfigService) => {
        return new TypeSafeConfigService(configService, schema, configOptions);
      },
      inject: [ConfigService],
    };

    return {
      module: TypeSafeConfigModule,
      global: isGlobal,
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath,
          cache: true,
          expandVariables: true,
        }),
      ],
      providers: [typeSafeConfigProvider],
      exports: [token],
    };
  }

  /**
   * Register the configuration module asynchronously
   * 异步注册配置模块
   */
  static registerAsync<T extends Record<string, any>>(options: {
    useFactory: (
      ...args: any[]
    ) => TypeSafeConfigModuleOptions<T> | Promise<TypeSafeConfigModuleOptions<T>>;
    inject?: any[];
    imports?: any[];
  }): DynamicModule {
    return {
      module: TypeSafeConfigModule,
      global: true,
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          envFilePath: ['.env.local', '.env'],
          cache: true,
          expandVariables: true,
        }),
        ...(options.imports || []),
      ],
      providers: [
        {
          provide: 'TYPE_SAFE_CONFIG_OPTIONS',
          useFactory: options.useFactory,
          inject: options.inject || [],
        },
        {
          provide: 'TYPE_SAFE_CONFIG_SERVICE',
          useFactory: (
            configOptions: TypeSafeConfigModuleOptions<T>,
            configService: ConfigService
          ) => {
            const {
              schema,
              serviceName,
              options: configServiceOptions = {},
              validateOnInit = true,
            } = configOptions;

            if (validateOnInit) {
              EnvironmentValidator.validate(schema, process.env, serviceName);
            }

            return new TypeSafeConfigService(configService, schema, configServiceOptions);
          },
          inject: ['TYPE_SAFE_CONFIG_OPTIONS', ConfigService],
        },
      ],
      exports: ['TYPE_SAFE_CONFIG_SERVICE'],
    };
  }

  /**
   * Create a service-specific configuration module
   * 创建服务特定的配置模块
   */
  static forService<T extends Record<string, any>>(
    serviceName: string,
    schema: z.ZodSchema<T>,
    options?: Partial<TypeSafeConfigModuleOptions<T>>
  ): DynamicModule {
    return this.register({
      schema,
      serviceName,
      token: `${serviceName.toUpperCase()}_CONFIG_SERVICE`,
      ...options,
    });
  }
}

/**
 * Decorator for injecting the type-safe configuration service
 * 用于注入类型安全配置服务的装饰器
 */
export const InjectConfig = (token: string = 'TYPE_SAFE_CONFIG_SERVICE') => {
  return function (
    _target: any,
    _propertyKey: string | symbol | undefined,
    _parameterIndex: number
  ) {
    // This decorator is used for dependency injection token marking
    // Implementation is handled by NestJS dependency injection system
    return token;
  };
};

/**
 * Type-safe configuration service tokens for each service
 * 每个服务的类型安全配置服务令牌
 */
export const CONFIG_TOKENS = {
  USER_SERVICE: 'USER_SERVICE_CONFIG',
  ANALYTICS_SERVICE: 'ANALYTICS_SERVICE_CONFIG',
  API_GATEWAY: 'API_GATEWAY_CONFIG',
  TEMPLATE_SERVICE: 'TEMPLATE_SERVICE_CONFIG',
  GENERATION_SERVICE: 'GENERATION_SERVICE_CONFIG',
  AI_AGENT_SERVICE: 'AI_AGENT_SERVICE_CONFIG',
  WEB_APP: 'WEB_APP_CONFIG',
} as const;
