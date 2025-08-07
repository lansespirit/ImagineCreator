import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { 
  HealthCheckService, 
  HealthCheck, 
  HealthCheckResult,
} from '@nestjs/terminus';
import { DatabaseHealthIndicator } from '../indicators/database-health.indicator';
import { SystemHealthIndicator } from '../indicators/system-health.indicator';
import { ExternalServicesHealthIndicator } from '../indicators/external-services-health.indicator';
import { Logger } from '@nestjs/common';

/**
 * Health check controller providing various health endpoints
 */
@ApiTags('Health')
@Controller('health')
export class HealthController {
  private readonly logger = new Logger(HealthController.name);

  constructor(
    private readonly health: HealthCheckService,
    private readonly databaseHealthIndicator: DatabaseHealthIndicator,
    private readonly systemHealthIndicator: SystemHealthIndicator,
    private readonly externalServicesHealthIndicator: ExternalServicesHealthIndicator,
  ) {}

  /**
   * Basic liveness probe - quick check if application is running
   */
  @Get()
  @ApiOperation({ 
    summary: 'Basic health check',
    description: 'Quick liveness probe to check if the application is running'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Application is healthy',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'ok' },
        info: { type: 'object' },
        error: { type: 'object' },
        details: { type: 'object' },
      }
    }
  })
  @ApiResponse({ status: 503, description: 'Application is unhealthy' })
  @HealthCheck()
  check() {
    return this.health.check([
      () => this.systemHealthIndicator.checkApplication('app'),
    ]);
  }

  /**
   * Readiness probe - comprehensive check including database and critical services
   */
  @Get('ready')
  @ApiOperation({ 
    summary: 'Readiness check',
    description: 'Comprehensive readiness probe including database and critical services'
  })
  @ApiResponse({ status: 200, description: 'Application is ready to serve traffic' })
  @ApiResponse({ status: 503, description: 'Application is not ready' })
  @HealthCheck()
  checkReadiness() {
    return this.health.check([
      () => this.systemHealthIndicator.checkApplication('app'),
      () => this.databaseHealthIndicator.isHealthy('database'),
      () => this.systemHealthIndicator.checkResources('system'),
    ]);
  }

  /**
   * Liveness probe - minimal check for container orchestration
   */
  @Get('live')
  @ApiOperation({ 
    summary: 'Liveness check',
    description: 'Minimal liveness probe for container orchestration systems'
  })
  @ApiResponse({ status: 200, description: 'Application is alive' })
  @ApiResponse({ status: 503, description: 'Application needs restart' })
  @HealthCheck()
  checkLiveness() {
    return this.health.check([
      () => this.systemHealthIndicator.checkApplication('app'),
    ]);
  }

  /**
   * Database health check - detailed database status
   */
  @Get('database')
  @ApiOperation({ 
    summary: 'Database health check',
    description: 'Detailed database health including connectivity, performance, and schema integrity'
  })
  @ApiResponse({ status: 200, description: 'Database is healthy' })
  @ApiResponse({ status: 503, description: 'Database issues detected' })
  @HealthCheck()
  checkDatabase() {
    return this.health.check([
      () => this.databaseHealthIndicator.isHealthy('database_connectivity'),
      () => this.databaseHealthIndicator.checkPerformance('database_performance'),
      () => this.databaseHealthIndicator.checkSchemaIntegrity('database_schemas'),
    ]);
  }

  /**
   * System resources health check
   */
  @Get('system')
  @ApiOperation({ 
    summary: 'System resources check',
    description: 'System resources including memory, CPU, disk space, and dependencies'
  })
  @ApiResponse({ status: 200, description: 'System resources are healthy' })
  @ApiResponse({ status: 503, description: 'System resource issues detected' })
  @HealthCheck()
  checkSystem() {
    return this.health.check([
      () => this.systemHealthIndicator.checkResources('system_resources'),
      () => this.systemHealthIndicator.checkDiskSpace('disk_space'),
      () => this.systemHealthIndicator.checkDependencies('dependencies'),
    ]);
  }

  /**
   * External services health check
   */
  @Get('external')
  @ApiOperation({ 
    summary: 'External services check',
    description: 'Check availability of external APIs and services'
  })
  @ApiResponse({ status: 200, description: 'External services are available' })
  @ApiResponse({ status: 503, description: 'Some external services are unavailable' })
  @HealthCheck()
  checkExternalServices() {
    return this.health.check([
      () => this.externalServicesHealthIndicator.checkOpenAI('openai'),
      () => this.externalServicesHealthIndicator.checkStabilityAI('stability_ai'),
      () => this.externalServicesHealthIndicator.checkStripe('stripe'),
      () => this.externalServicesHealthIndicator.checkRedis('redis'),
      () => this.externalServicesHealthIndicator.checkEmailService('email'),
    ]);
  }

  /**
   * Comprehensive health check - all systems
   */
  @Get('detailed')
  @ApiOperation({ 
    summary: 'Comprehensive health check',
    description: 'Complete health check including all subsystems and external services'
  })
  @ApiResponse({ status: 200, description: 'All systems are healthy' })
  @ApiResponse({ status: 503, description: 'Some systems have issues' })
  @HealthCheck()
  checkDetailed() {
    return this.health.check([
      // Application and system
      () => this.systemHealthIndicator.checkApplication('application'),
      () => this.systemHealthIndicator.checkResources('system_resources'),
      () => this.systemHealthIndicator.checkDiskSpace('disk_space'),
      
      // Database
      () => this.databaseHealthIndicator.isHealthy('database_connectivity'),
      () => this.databaseHealthIndicator.checkPerformance('database_performance'),
      () => this.databaseHealthIndicator.checkSchemaIntegrity('database_schemas'),
      
      // External services (non-blocking)
      () => this.externalServicesHealthIndicator.checkRedis('redis'),
      () => this.externalServicesHealthIndicator.checkEmailService('email'),
    ]);
  }

  /**
   * Simple status endpoint for load balancers
   */
  @Get('status')
  @ApiOperation({ 
    summary: 'Simple status check',
    description: 'Simple status endpoint for load balancers and monitoring tools'
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Service status',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'UP' },
        timestamp: { type: 'string', example: '2024-08-06T10:30:00.000Z' },
        uptime: { type: 'string', example: '120s' },
        version: { type: 'string', example: '1.0.0' },
        environment: { type: 'string', example: 'development' },
      }
    }
  })
  getStatus() {
    return {
      status: 'UP',
      timestamp: new Date().toISOString(),
      uptime: `${Math.round(process.uptime())}s`,
      version: process.env.APP_VERSION || '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      service: 'ImagineCreator Backend',
    };
  }

  /**
   * Startup probe - check if application has fully initialized
   */
  @Get('startup')
  @ApiOperation({ 
    summary: 'Startup probe',
    description: 'Check if application has completed startup initialization'
  })
  @ApiResponse({ status: 200, description: 'Application startup completed' })
  @ApiResponse({ status: 503, description: 'Application still starting up' })
  @HealthCheck()
  checkStartup() {
    return this.health.check([
      () => this.systemHealthIndicator.checkApplication('startup'),
      () => this.databaseHealthIndicator.isHealthy('database_startup'),
    ]);
  }

  /**
   * Metrics endpoint for monitoring systems
   */
  @Get('metrics')
  @ApiOperation({ 
    summary: 'Health metrics',
    description: 'Detailed metrics for monitoring and alerting systems'
  })
  @ApiResponse({ status: 200, description: 'Health metrics data' })
  async getMetrics() {
    try {
      const [systemCheck, databaseCheck] = await Promise.allSettled([
        this.systemHealthIndicator.checkResources('metrics_system'),
        this.databaseHealthIndicator.isHealthy('metrics_database'),
      ]);

      const metrics = {
        timestamp: new Date().toISOString(),
        application: {
          name: 'ImagineCreator Backend',
          version: process.env.APP_VERSION || '1.0.0',
          environment: process.env.NODE_ENV || 'development',
          uptime: Math.round(process.uptime()),
        },
        system: systemCheck.status === 'fulfilled' ? systemCheck.value : { error: systemCheck.reason },
        database: databaseCheck.status === 'fulfilled' ? databaseCheck.value : { error: databaseCheck.reason },
        process: {
          pid: process.pid,
          memory: process.memoryUsage(),
          cpu: process.cpuUsage(),
        },
      };

      return metrics;

    } catch (error) {
      this.logger.error('Failed to generate health metrics:', error);
      throw new ServiceUnavailableException('Metrics temporarily unavailable');
    }
  }
}