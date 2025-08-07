import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';

// Health indicators
import { DatabaseHealthIndicator } from './indicators/database-health.indicator';
import { SystemHealthIndicator } from './indicators/system-health.indicator';
import { ExternalServicesHealthIndicator } from './indicators/external-services-health.indicator';

// Controllers
import { HealthController } from './controllers/health.controller';

/**
 * Health check module providing comprehensive application monitoring
 */
@Module({
  imports: [
    // NestJS Terminus health check library
    TerminusModule,
  ],
  controllers: [
    HealthController,
  ],
  providers: [
    // Health indicators
    DatabaseHealthIndicator,
    SystemHealthIndicator,
    ExternalServicesHealthIndicator,
  ],
  exports: [
    // Export indicators for use in other modules if needed
    DatabaseHealthIndicator,
    SystemHealthIndicator,
    ExternalServicesHealthIndicator,
  ],
})
export class HealthModule {}