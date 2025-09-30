import { Module } from '@nestjs/common';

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
    // Import all business modules (routing handled by global prefix + controllers)
    UsersModule,
    TemplatesModule,
    GenerationModule,
    AiAgentsModule,
    AnalyticsModule,
    NotificationsModule,
    HealthModule,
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
