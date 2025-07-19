import { Logger } from '@nestjs/common';
import { ZodSchema, ZodError } from 'zod';

export class EnvironmentValidator {
  private static readonly logger = new Logger('EnvironmentValidator');

  static validate<T>(schema: ZodSchema<T>, env: NodeJS.ProcessEnv, serviceName: string): T {
    try {
      const validatedEnv = schema.parse(env);
      this.logger.log(`✅ Environment validation successful for ${serviceName}`);
      return validatedEnv;
    } catch (error) {
      if (error instanceof ZodError) {
        this.logger.error(`❌ Environment validation failed for ${serviceName}:`);

        error.errors.forEach(err => {
          const path = err.path.join('.');
          const message = err.message;
          const receivedValue = (error as any).received;

          this.logger.error(`  ❌ ${path}: ${message} (received: ${receivedValue})`);
        });

        this.logger.error('\n💡 Please check your environment variables in .env file');
        this.logger.error('📋 Required variables for analytics-service:');
        this.logger.error('   NODE_ENV, PORT, SERVICE_NAME, LOG_LEVEL');
        this.logger.error('   DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD, DB_NAME');
        this.logger.error('   JWT_SECRET, JWT_REFRESH_SECRET');
        this.logger.error('   REDIS_HOST, REDIS_PORT');
        this.logger.error('   METRICS_RETENTION_DAYS, BATCH_SIZE, etc.');

        throw new Error(
          `Environment validation failed for ${serviceName}. Check the logs above for details.`
        );
      }

      throw error;
    }
  }

  static generateEnvExample<T>(schema: ZodSchema<T>): Record<string, string> {
    const example: Record<string, string> = {};

    // This is a simplified example generator
    // In a real implementation, you might want to extract this from the schema
    return {
      NODE_ENV: 'development',
      PORT: '8095',
      SERVICE_NAME: 'analytics-service',
      LOG_LEVEL: 'info',

      DB_HOST: 'localhost',
      DB_PORT: '5442',
      DB_USERNAME: 'imagine_user',
      DB_PASSWORD: 'imagine_pass',
      DB_NAME: 'imagine_creator',

      JWT_SECRET: 'your-32-plus-character-secret-key-here',
      JWT_EXPIRES_IN: '15m',
      JWT_REFRESH_SECRET: 'your-32-plus-character-refresh-secret-here',
      JWT_REFRESH_EXPIRES_IN: '7d',

      REDIS_HOST: 'localhost',
      REDIS_PORT: '6389',

      METRICS_RETENTION_DAYS: '90',
      BATCH_SIZE: '1000',
      AGGREGATION_INTERVAL_MINUTES: '60',
      ENABLE_REAL_TIME_METRICS: 'true',
    };
  }
}
