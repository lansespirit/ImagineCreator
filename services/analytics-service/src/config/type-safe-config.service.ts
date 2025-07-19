import { Injectable } from '@nestjs/common';
import { AnalyticsServiceEnv } from './env.schema';

@Injectable()
export class TypeSafeConfigService {
  private readonly config: AnalyticsServiceEnv;

  constructor() {
    // In a real implementation, this would be injected or loaded from validation
    // For now, we'll access process.env directly but with type safety
    this.config = process.env as any; // This will be properly validated in main.ts
  }

  /**
   * Get a configuration value by key with full type safety
   */
  get<K extends keyof AnalyticsServiceEnv>(key: K): AnalyticsServiceEnv[K] {
    return this.config[key];
  }

  /**
   * Get all configuration values
   */
  getAll(): AnalyticsServiceEnv {
    return this.config;
  }

  /**
   * Get database configuration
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
   */
  getJwtConfig() {
    return {
      secret: this.get('JWT_SECRET'),
      expiresIn: this.get('JWT_EXPIRES_IN'),
      refreshSecret: this.get('JWT_REFRESH_SECRET'),
      refreshExpiresIn: this.get('JWT_REFRESH_EXPIRES_IN'),
    };
  }

  /**
   * Get Redis configuration
   */
  getRedisConfig() {
    return {
      host: this.get('REDIS_HOST'),
      port: this.get('REDIS_PORT'),
      password: this.get('REDIS_PASSWORD'),
      db: this.get('REDIS_DB'),
      url: this.get('REDIS_URL'),
    };
  }

  /**
   * Get analytics-specific configuration
   */
  getAnalyticsConfig() {
    return {
      retentionDays: this.get('METRICS_RETENTION_DAYS'),
      batchSize: this.get('BATCH_SIZE'),
      aggregationIntervalMinutes: this.get('AGGREGATION_INTERVAL_MINUTES'),
      enableRealTimeMetrics: this.get('ENABLE_REAL_TIME_METRICS'),
    };
  }

  /**
   * Check if we're in development mode
   */
  isDevelopment(): boolean {
    return this.get('NODE_ENV') === 'development';
  }

  /**
   * Check if we're in production mode
   */
  isProduction(): boolean {
    return this.get('NODE_ENV') === 'production';
  }

  /**
   * Check if we're in test mode
   */
  isTest(): boolean {
    return this.get('NODE_ENV') === 'testing';
  }
}
