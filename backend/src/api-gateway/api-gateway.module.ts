import { Module } from '@nestjs/common';
import { RouterModule } from '@nestjs/core';

// Import all feature modules
import { UsersModule } from '../modules/users/users.module';
import { TemplatesModule } from '../modules/templates/templates.module';
import { GenerationModule } from '../modules/generation/generation.module';
import { AiAgentsModule } from '../modules/ai-agents/ai-agents.module';
import { AnalyticsModule } from '../modules/analytics/analytics.module';
import { NotificationsModule } from '../modules/notifications/notifications.module';
import { HealthModule } from '../health/health.module';

// API Gateway controller
import { ApiGatewayController } from './controllers/api-gateway.controller';

// API Gateway services
import { ApiGatewayService } from './services/api-gateway.service';
import { RouteResolverService } from './services/route-resolver.service';
import { RequestMetricsService } from './services/request-metrics.service';

@Module({
  imports: [
    // Import all business modules
    UsersModule,
    TemplatesModule,
    GenerationModule,
    AiAgentsModule,
    AnalyticsModule,
    NotificationsModule,
    HealthModule,
    
    // Configure API routing with centralized prefix
    RouterModule.register([
      {
        path: 'auth',
        module: UsersModule,
      },
      {
        path: 'users',
        module: UsersModule,
      },
      {
        path: 'templates',
        module: TemplatesModule,
      },
      {
        path: 'generation',
        module: GenerationModule,
      },
      {
        path: 'ai-agents',
        module: AiAgentsModule,
      },
      {
        path: 'analytics',
        module: AnalyticsModule,
      },
      {
        path: 'notifications',
        module: NotificationsModule,
      },
    ]),
  ],
  controllers: [ApiGatewayController],
  providers: [
    ApiGatewayService,
    RouteResolverService,
    RequestMetricsService,
  ],
  exports: [
    ApiGatewayService,
    RouteResolverService,
    RequestMetricsService,
  ],
})
export class ApiGatewayModule {}