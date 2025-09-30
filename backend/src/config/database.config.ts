import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmOptionsFactory, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { registerAs } from '@nestjs/config';
import { DATABASE_SCHEMAS } from '../common/constants/database.constants';
// Import only Users-domain entities to limit compilation scope during alignment
import {
  User,
  UserAuth,
  UserSecurity,
  UserCompliance,
  UserSession,
  UserPreferences,
  EmailVerification,
} from '../database/entities/core';

@Injectable()
export class DatabaseConfig implements TypeOrmOptionsFactory {
  constructor(private configService: ConfigService) {}

  createTypeOrmOptions(): TypeOrmModuleOptions {
    return {
      type: 'postgres',
      host: this.configService.get('DB_HOST', 'localhost'),
      port: this.configService.get('DB_PORT', 5442),
      username: this.configService.get('DB_USERNAME', 'postgres'),
      password: this.configService.get('DB_PASSWORD', 'postgres'),
      database: this.configService.get('DB_NAME', 'imagine_creator'), // Single database
      
      // Users-domain entities (temporary limited scope)
      entities: [
        User,
        UserAuth,
        UserSecurity,
        UserCompliance,
        UserSession,
        UserPreferences,
        EmailVerification,
      ],
      
      // Database configuration
      synchronize: this.configService.get('NODE_ENV') === 'development',
      logging: this.configService.get('DB_LOGGING', 'true') === 'true',
      migrationsRun: false,
      migrations: ['dist/migrations/*.js'],
      migrationsTableName: 'migrations',
      
      // Connection pool settings
      extra: {
        connectionLimit: 50,
        acquireTimeout: 60000,
        timeout: 60000,
        reconnect: true,
        // Enable multiple schema support
        searchPath: [
          DATABASE_SCHEMAS.USER_SERVICE,
          DATABASE_SCHEMAS.TEMPLATE_SERVICE,
          DATABASE_SCHEMAS.GENERATION_SERVICE,
          DATABASE_SCHEMAS.AI_AGENT_SERVICE,
          DATABASE_SCHEMAS.ANALYTICS_SERVICE,
          DATABASE_SCHEMAS.NOTIFICATION_SERVICE,
          'public'
        ].join(','),
      },
      
      // Enable foreign key constraints (now possible with single database)
      dropSchema: false,
      cache: {
        duration: 30000, // 30 seconds
      },
    };
  }
}

/**
 * Database configuration factory for ConfigModule
 */
export interface DatabaseConfigInterface {
  type: 'postgres';
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  ssl: boolean | object;
  logging: boolean;
  synchronize: boolean;
  migrationsRun: boolean;
  retryAttempts: number;
  retryDelay: number;
  autoLoadEntities: boolean;
  keepConnectionAlive: boolean;
  schemas: string[];
  maxQueryExecutionTime: number;
}

export const databaseConfig = registerAs('database', (): DatabaseConfigInterface => ({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5442', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'imagine_creator',
  
  ssl: process.env.DB_SSL === 'true' ? {
    rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
    ca: process.env.DB_SSL_CA,
    cert: process.env.DB_SSL_CERT,
    key: process.env.DB_SSL_KEY,
  } : false,
  
  logging: process.env.DB_LOGGING === 'true',
  synchronize: process.env.NODE_ENV === 'development' && process.env.DB_SYNCHRONIZE !== 'false',
  migrationsRun: process.env.DB_MIGRATIONS_RUN === 'true',
  retryAttempts: parseInt(process.env.DB_RETRY_ATTEMPTS || '3', 10),
  retryDelay: parseInt(process.env.DB_RETRY_DELAY || '3000', 10),
  autoLoadEntities: true,
  keepConnectionAlive: process.env.NODE_ENV !== 'test',
  maxQueryExecutionTime: parseInt(process.env.DB_MAX_QUERY_TIME || '10000', 10), // 10 seconds
  
  // Multiple schemas for service isolation
  schemas: [
    DATABASE_SCHEMAS.USER_SERVICE,
    DATABASE_SCHEMAS.TEMPLATE_SERVICE,
    DATABASE_SCHEMAS.GENERATION_SERVICE,
    DATABASE_SCHEMAS.AI_AGENT_SERVICE,
    DATABASE_SCHEMAS.ANALYTICS_SERVICE,
    DATABASE_SCHEMAS.NOTIFICATION_SERVICE,
    'public',
  ],
}));
