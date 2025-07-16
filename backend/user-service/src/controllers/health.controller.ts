import { Controller, Get } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppConfig } from '../config/app.config';
import { CustomLoggerService } from '../loggers/logger.config';

export interface HealthCheck {
  status: 'ok' | 'error';
  timestamp: string;
  service: string;
  version: string;
  uptime: number;
  environment: string;
  checks: {
    database: 'ok' | 'error';
    memory: 'ok' | 'error';
    [key: string]: 'ok' | 'error';
  };
}

@Controller('health')
export class HealthController {
  constructor(
    private readonly configService: ConfigService<AppConfig>,
    private readonly logger: CustomLoggerService
  ) {}

  @Get()
  async getHealth(): Promise<HealthCheck> {
    const startTime = Date.now();

    try {
      const healthCheck: HealthCheck = {
        status: 'ok',
        timestamp: new Date().toISOString(),
        service: this.configService.get('serviceName') ?? 'user-service',
        version: '1.0.0',
        uptime: process.uptime(),
        environment: this.configService.get('nodeEnv') ?? 'development',
        checks: {
          database: 'ok',
          memory: this.checkMemoryUsage(),
        },
      };

      // Log health check
      this.logger.log('Health check completed', 'HealthController', {
        responseTime: Date.now() - startTime,
        status: healthCheck.status,
        uptime: healthCheck.uptime,
      });

      return healthCheck;
    } catch (error) {
      this.logger.error(
        'Health check failed',
        (error as Error).stack,
        'HealthController'
      );

      return {
        status: 'error',
        timestamp: new Date().toISOString(),
        service: this.configService.get('serviceName') ?? 'user-service',
        version: '1.0.0',
        uptime: process.uptime(),
        environment: this.configService.get('nodeEnv') ?? 'development',
        checks: {
          database: 'error',
          memory: this.checkMemoryUsage(),
        },
      };
    }
  }

  @Get('liveness')
  getLiveness(): { status: string; timestamp: string } {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('readiness')
  getReadiness(): { status: string; timestamp: string } {
    // Add more comprehensive readiness checks here
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
    };
  }

  private checkMemoryUsage(): 'ok' | 'error' {
    const memoryUsage = process.memoryUsage();
    const maxMemory = 1024 * 1024 * 1024; // 1GB threshold

    return memoryUsage.heapUsed < maxMemory ? 'ok' : 'error';
  }
}
