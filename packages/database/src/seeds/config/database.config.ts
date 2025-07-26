/**
 * @fileoverview 统一数据库配置管理系统
 * 
 * 集中管理所有数据库连接配置，避免配置分散和重复
 */

import { IDatabaseConfig } from '../base/interfaces';

/**
 * 默认数据库配置
 */
export const DEFAULT_DATABASE_CONFIG: IDatabaseConfig = {
  host: 'localhost',
  port: 5442,
  username: 'imagine_user',
  password: 'imagine_pass',
  database: 'imagine_creator',
  synchronize: false,
  dropSchema: false,
  logging: false,
  maxConnections: 10,
  connectionTimeout: 10000,
  acquireTimeout: 60000,
  idleTimeout: 30000
};

/**
 * 环境特定的数据库配置覆盖
 */
export const DATABASE_ENV_CONFIGS: Record<string, Partial<IDatabaseConfig>> = {
  development: {
    synchronize: true,
    logging: true,
    dropSchema: false
  },
  test: {
    synchronize: true,
    logging: false,
    dropSchema: true,
    database: 'imagine_creator_test'
  },
  staging: {
    synchronize: false,
    logging: false,
    dropSchema: false
  },
  production: {
    synchronize: false,
    logging: false,
    dropSchema: false,
    maxConnections: 20,
    connectionTimeout: 5000
  }
};

/**
 * 数据库配置管理器
 */
export class DatabaseConfigManager {
  private static instance: DatabaseConfigManager;
  private config: IDatabaseConfig;

  private constructor() {
    this.config = this.loadDatabaseConfig();
  }

  /**
   * 获取单例实例
   */
  static getInstance(): DatabaseConfigManager {
    if (!DatabaseConfigManager.instance) {
      DatabaseConfigManager.instance = new DatabaseConfigManager();
    }
    return DatabaseConfigManager.instance;
  }

  /**
   * 获取数据库配置
   */
  getDatabaseConfig(): IDatabaseConfig {
    return { ...this.config };
  }

  /**
   * 更新数据库配置
   */
  updateDatabaseConfig(updates: Partial<IDatabaseConfig>): void {
    this.config = { ...this.config, ...updates };
    this.validateDatabaseConfig();
  }

  /**
   * 获取TypeORM连接配置
   */
  getTypeORMConfig(): any {
    return {
      type: 'postgres' as const,
      host: this.config.host,
      port: this.config.port,
      username: this.config.username,
      password: this.config.password,
      database: this.config.database,
      synchronize: this.config.synchronize,
      dropSchema: this.config.dropSchema,
      logging: this.config.logging,
      entities: this.getEntityClasses(),
      extra: {
        max: this.config.maxConnections,
        idleTimeoutMillis: this.config.idleTimeout,
        connectionTimeoutMillis: this.config.connectionTimeout,
        acquireTimeoutMillis: this.config.acquireTimeout,
        createTimeoutMillis: 30000,
      },
    };
  }

  /**
   * 重置为默认配置
   */
  resetToDefault(): void {
    this.config = { ...DEFAULT_DATABASE_CONFIG };
  }

  /**
   * 获取配置摘要
   */
  getConfigSummary(): string {
    return `
🗄️  Database Configuration Summary:
   Host: ${this.config.host}:${this.config.port}
   Database: ${this.config.database}
   Username: ${this.config.username}
   Password: ${this.config.password ? '[SET]' : '[NOT SET]'}
   Synchronize: ${this.config.synchronize ? 'Yes' : 'No'}
   Drop Schema: ${this.config.dropSchema ? 'Yes' : 'No'}
   Logging: ${this.config.logging ? 'Yes' : 'No'}
   Max Connections: ${this.config.maxConnections}
   Connection Timeout: ${this.config.connectionTimeout}ms
    `.trim();
  }

  /**
   * 加载数据库配置
   */
  private loadDatabaseConfig(): IDatabaseConfig {
    const environment = (process.env.NODE_ENV || 'development') as keyof typeof DATABASE_ENV_CONFIGS;
    const envOverrides = DATABASE_ENV_CONFIGS[environment] || {};
    
    const config: IDatabaseConfig = {
      ...DEFAULT_DATABASE_CONFIG,
      ...envOverrides,
      // 环境变量覆盖
      host: process.env.DB_HOST || envOverrides.host || DEFAULT_DATABASE_CONFIG.host,
      port: parseInt(process.env.DB_PORT || '') || envOverrides.port || DEFAULT_DATABASE_CONFIG.port,
      username: process.env.DB_USERNAME || envOverrides.username || DEFAULT_DATABASE_CONFIG.username,
      password: process.env.DB_PASSWORD || envOverrides.password || DEFAULT_DATABASE_CONFIG.password,
      database: process.env.DB_NAME || envOverrides.database || DEFAULT_DATABASE_CONFIG.database,
      synchronize: process.env.DB_SYNCHRONIZE ? 
        process.env.DB_SYNCHRONIZE === 'true' : 
        (envOverrides.synchronize ?? DEFAULT_DATABASE_CONFIG.synchronize),
      dropSchema: process.env.DB_DROP_SCHEMA ? 
        process.env.DB_DROP_SCHEMA === 'true' : 
        (envOverrides.dropSchema ?? DEFAULT_DATABASE_CONFIG.dropSchema),
      logging: process.env.DB_LOGGING ? 
        process.env.DB_LOGGING === 'true' : 
        (envOverrides.logging ?? DEFAULT_DATABASE_CONFIG.logging),
    };

    this.validateDatabaseConfig(config);
    return config;
  }

  /**
   * 验证数据库配置
   */
  private validateDatabaseConfig(config: IDatabaseConfig = this.config): void {
    const errors: string[] = [];

    if (!config.host) {
      errors.push('Database host is required');
    }

    if (!config.port || config.port <= 0 || config.port > 65535) {
      errors.push('Database port must be between 1 and 65535');
    }

    if (!config.username) {
      errors.push('Database username is required');
    }

    if (!config.password) {
      errors.push('Database password is required');
    }

    if (!config.database) {
      errors.push('Database name is required');
    }

    if (config.maxConnections <= 0) {
      errors.push('Max connections must be greater than 0');
    }

    if (config.connectionTimeout <= 0) {
      errors.push('Connection timeout must be greater than 0');
    }

    if (errors.length > 0) {
      throw new Error(`Database configuration validation failed: ${errors.join(', ')}`);
    }
  }

  /**
   * 获取实体类列表
   */
  private getEntityClasses(): any[] {
    try {
      // 动态导入所有entity类，避免循环依赖
      const { User } = require('../../entities/core/user.entity');
      const { UserAuth } = require('../../entities/core/user-auth.entity');
      const { UserSession } = require('../../entities/core/user-session.entity');
      const { UserPreferences } = require('../../entities/core/user-preferences.entity');
      const { EmailVerification } = require('../../entities/core/email-verification.entity');

      return [
        User,
        UserAuth,
        UserSession,
        UserPreferences,
        EmailVerification
      ];
    } catch (error) {
      console.warn('Warning: Could not load some entities:', error);
      return [];
    }
  }
}