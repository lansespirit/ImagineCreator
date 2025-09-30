import { DataSource } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { config } from 'dotenv';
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
} from './entities/core';

// Load environment variables
config();

const configService = new ConfigService();

/**
 * TypeORM data source configuration for migrations
 */
export const AppDataSource = new DataSource({
  type: 'postgres',
  host: configService.get('DB_HOST', 'localhost'),
  port: configService.get('DB_PORT', 5442),
  username: configService.get('DB_USERNAME', 'postgres'),
  password: configService.get('DB_PASSWORD', 'postgres'),
  database: configService.get('DB_NAME', 'imagine_creator'),
  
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
  
  // Migration configuration
  migrations: ['src/database/migrations/*.ts'],
  migrationsTableName: 'migrations',
  migrationsRun: false,
  
  // Schema configuration - support multiple schemas
  schema: 'public', // Default schema
  extra: {
    // Enable multiple schema support with search path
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
  
  // Development settings
  synchronize: false, // Always use migrations in production
  logging: configService.get('NODE_ENV') === 'development' ? ['query', 'error'] : ['error'],
  
  // Connection settings
  ssl: configService.get('DB_SSL') === 'true' ? {
    rejectUnauthorized: configService.get('DB_SSL_REJECT_UNAUTHORIZED') !== 'false',
    ca: configService.get('DB_SSL_CA'),
    cert: configService.get('DB_SSL_CERT'),
    key: configService.get('DB_SSL_KEY'),
  } : false,
});
