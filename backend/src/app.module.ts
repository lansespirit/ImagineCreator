import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD, APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';

// Configuration
import { configuration } from './config/configuration';
import { databaseConfig, DatabaseConfig } from './config/database.config';
import { jwtConfig } from './config/jwt.config';
import { emailConfig } from './config/email.config';
import { storageConfig } from './config/storage.config';
import { swaggerConfig } from './config/swagger.config';
import { envValidator } from './config/env.validator';

// Shared modules
import { SharedModule } from './shared/shared.module';

// API Gateway module
import { ApiGatewayModule } from './api-gateway/api-gateway.module';

// Business modules (former microservices)
import { UsersModule } from './modules/users/users.module';
import { TemplatesModule } from './modules/templates/templates.module';
import { GenerationModule } from './modules/generation/generation.module';
import { AiAgentsModule } from './modules/ai-agents/ai-agents.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { NotificationsModule } from './modules/notifications/notifications.module';

// Health check module
import { HealthModule } from './health/health.module';

// Global components
import { GlobalExceptionFilter } from './shared/filters/global-exception.filter';
import { ResponseFormatInterceptor } from './shared/interceptors/response-format.interceptor';
import { LoggingInterceptor } from './shared/interceptors/logging.interceptor';
import { JwtAuthGuard } from './modules/users/guards/jwt-auth.guard';

@Module({
  imports: [
    // Global configuration module with validation
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      expandVariables: true,
      validate: envValidator,
      load: [
        configuration,
        databaseConfig,
        jwtConfig,
        emailConfig,
        storageConfig,
        swaggerConfig,
      ],
    }),

    // Database connection (consolidated from all microservices)
    TypeOrmModule.forRootAsync({
      useClass: DatabaseConfig,
    }),

    // Rate limiting (global)
    ThrottlerModule.forRootAsync({
      useFactory: (config: any) => ({
        ttl: config.get('app.rateLimit.windowMs'),
        limit: config.get('app.rateLimit.max'),
        skipIf: (context) => {
          // Skip rate limiting in development or for health checks
          const request = context.switchToHttp().getRequest();
          return (
            config.get('app.environment') === 'development' ||
            request.url.includes('/health') ||
            request.url.includes('/metrics')
          );
        },
      }),
      inject: [ConfigModule],
    }),

    // JWT module (global configuration)
    JwtModule.registerAsync({
      global: true,
      useFactory: (config: any) => ({
        secret: config.get('jwt.secret'),
        signOptions: {
          expiresIn: config.get('jwt.expiresIn'),
          issuer: config.get('jwt.issuer'),
          audience: config.get('jwt.audience'),
        },
      }),
      inject: [ConfigModule],
    }),

    // Shared services and utilities
    SharedModule,

    // API Gateway (centralized routing and middleware)
    ApiGatewayModule,

    // Health check module
    HealthModule,

    // Business modules (former microservices)
    UsersModule,           // Former user-service
    TemplatesModule,       // Former template-service
    GenerationModule,      // Former generation-service
    AiAgentsModule,        // Former ai-agent-service
    AnalyticsModule,       // Former analytics-service
    NotificationsModule,   // Former notification-service
  ],
  providers: [
    // Global exception filter
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
    // Global response interceptor
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseFormatInterceptor,
    },
    // Global logging interceptor
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    // Global JWT guard (can be overridden by @Public() decorator)
    // {
    //   provide: APP_GUARD,
    //   useClass: JwtAuthGuard,
    // },
  ],
})
export class AppModule {}