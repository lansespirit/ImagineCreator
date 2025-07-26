/**
 * @fileoverview Seeder配置管理系统
 * 
 * 提供环境特定的配置管理和验证
 */

import { ISeederConfig, IEnvironmentConfig } from '../base/interfaces';
import { DatabaseConfigManager } from './database.config';

/**
 * 默认Seeder配置
 */
export const DEFAULT_SEEDER_CONFIG: ISeederConfig = {
  batchSize: 100,
  retries: 3,
  timeout: 30000, // 30 seconds
  validateData: true,
  skipExisting: false,
  environment: 'development'
};

/**
 * 环境特定配置
 */
export const ENVIRONMENT_CONFIGS: Record<string, Partial<ISeederConfig>> = {
  development: {
    batchSize: 50,
    validateData: true,
    skipExisting: false,
    environment: 'development'
  },
  test: {
    batchSize: 25,
    validateData: true,
    skipExisting: false,
    environment: 'test'
  },
  staging: {
    batchSize: 100,
    validateData: true,
    skipExisting: true,
    environment: 'staging'
  },
  production: {
    batchSize: 200,
    validateData: false,
    skipExisting: true,
    environment: 'production'
  }
};

/**
 * 配置管理器
 */
export class ConfigManager {
  private static instance: ConfigManager;
  private config: ISeederConfig;

  private constructor() {
    this.config = this.loadConfig();
  }

  /**
   * 获取配置管理器单例
   */
  static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  /**
   * 获取当前配置
   */
  getConfig(): ISeederConfig {
    return { ...this.config };
  }

  /**
   * 更新配置
   */
  updateConfig(updates: Partial<ISeederConfig>): void {
    this.config = { ...this.config, ...updates };
    this.validateConfig();
  }

  /**
   * 获取环境配置
   */
  getEnvironmentConfig(): IEnvironmentConfig {
    // 使用统一的数据库配置管理器
    const dbConfigManager = DatabaseConfigManager.getInstance();
    
    return {
      database: dbConfigManager.getDatabaseConfig(),
      seeder: this.config
    };
  }

  /**
   * 重置为默认配置
   */
  resetToDefault(): void {
    this.config = { ...DEFAULT_SEEDER_CONFIG };
  }

  /**
   * 加载配置
   */
  private loadConfig(): ISeederConfig {
    const environment = (process.env.NODE_ENV || 'development') as keyof typeof ENVIRONMENT_CONFIGS;
    const envConfig = ENVIRONMENT_CONFIGS[environment] || {};
    
    const config: ISeederConfig = {
      ...DEFAULT_SEEDER_CONFIG,
      ...envConfig,
      // 从环境变量覆盖特定设置
      batchSize: parseInt(process.env.SEEDER_BATCH_SIZE || '') || envConfig.batchSize || DEFAULT_SEEDER_CONFIG.batchSize,
      timeout: parseInt(process.env.SEEDER_TIMEOUT || '') || envConfig.timeout || DEFAULT_SEEDER_CONFIG.timeout,
      validateData: process.env.SEEDER_VALIDATE_DATA ? 
        process.env.SEEDER_VALIDATE_DATA === 'true' : 
        (envConfig.validateData ?? DEFAULT_SEEDER_CONFIG.validateData),
      skipExisting: process.env.SEEDER_SKIP_EXISTING ? 
        process.env.SEEDER_SKIP_EXISTING === 'true' : 
        (envConfig.skipExisting ?? DEFAULT_SEEDER_CONFIG.skipExisting)
    };

    this.validateConfig(config);
    return config;
  }

  /**
   * 验证配置
   */
  private validateConfig(config: ISeederConfig = this.config): void {
    const errors: string[] = [];

    if (config.batchSize <= 0) {
      errors.push('batchSize must be greater than 0');
    }

    if (config.retries < 0) {
      errors.push('retries must be non-negative');
    }

    if (config.timeout <= 0) {
      errors.push('timeout must be greater than 0');
    }

    if (!['development', 'test', 'staging', 'production'].includes(config.environment)) {
      errors.push('environment must be one of: development, test, staging, production');
    }

    if (errors.length > 0) {
      throw new Error(`Configuration validation failed: ${errors.join(', ')}`);
    }
  }

  /**
   * 获取配置摘要
   */
  getConfigSummary(): string {
    return `
📋 Seeder Configuration Summary:
   Environment: ${this.config.environment}
   Batch Size: ${this.config.batchSize}
   Retries: ${this.config.retries}
   Timeout: ${this.config.timeout}ms
   Validate Data: ${this.config.validateData ? 'Yes' : 'No'}
   Skip Existing: ${this.config.skipExisting ? 'Yes' : 'No'}
    `.trim();
  }
}