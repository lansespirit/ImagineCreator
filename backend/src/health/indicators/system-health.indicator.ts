import { Injectable, Logger } from '@nestjs/common';
import { HealthIndicator, HealthIndicatorResult, HealthCheckError } from '@nestjs/terminus';
import { ConfigService } from '@nestjs/config';
import * as os from 'os';
import * as process from 'process';

/**
 * System health indicator for monitoring server resources and performance
 */
@Injectable()
export class SystemHealthIndicator extends HealthIndicator {
  private readonly logger = new Logger(SystemHealthIndicator.name);

  constructor(
    private readonly configService: ConfigService,
  ) {
    super();
  }

  /**
   * Check system resources (memory, CPU, disk)
   */
  async checkResources(key: string): Promise<HealthIndicatorResult> {
    try {
      const memoryUsage = process.memoryUsage();
      const systemMemory = {
        total: os.totalmem(),
        free: os.freemem(),
        used: os.totalmem() - os.freemem(),
      };
      
      const cpuUsage = process.cpuUsage();
      const loadAvg = os.loadavg();
      
      // Calculate memory usage percentage
      const memoryUsagePercent = (memoryUsage.heapUsed / memoryUsage.heapTotal) * 100;
      const systemMemoryUsagePercent = (systemMemory.used / systemMemory.total) * 100;
      
      // Check if system is under stress
      const isMemoryHealthy = memoryUsagePercent < 90; // Less than 90% heap usage
      const isSystemMemoryHealthy = systemMemoryUsagePercent < 85; // Less than 85% system memory usage
      const isCpuHealthy = loadAvg[0] < os.cpus().length * 0.8; // Load average should be less than 80% of CPU cores
      
      const isHealthy = isMemoryHealthy && isSystemMemoryHealthy && isCpuHealthy;
      
      if (!isHealthy) {
        this.logger.warn('System resources under stress', {
          memoryUsagePercent: `${memoryUsagePercent.toFixed(2)}%`,
          systemMemoryUsagePercent: `${systemMemoryUsagePercent.toFixed(2)}%`,
          loadAverage: loadAvg[0],
          cpuCores: os.cpus().length,
        });
      }
      
      return this.getStatus(key, isHealthy, {
        memory: {
          heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB`,
          heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)}MB`,
          heapUsagePercent: `${memoryUsagePercent.toFixed(2)}%`,
          external: `${Math.round(memoryUsage.external / 1024 / 1024)}MB`,
        },
        system: {
          totalMemory: `${Math.round(systemMemory.total / 1024 / 1024 / 1024)}GB`,
          freeMemory: `${Math.round(systemMemory.free / 1024 / 1024 / 1024)}GB`,
          usedMemoryPercent: `${systemMemoryUsagePercent.toFixed(2)}%`,
        },
        cpu: {
          loadAverage1min: loadAvg[0].toFixed(2),
          loadAverage5min: loadAvg[1].toFixed(2),
          loadAverage15min: loadAvg[2].toFixed(2),
          cores: os.cpus().length,
          architecture: os.arch(),
        },
        uptime: {
          process: `${Math.round(process.uptime())}s`,
          system: `${Math.round(os.uptime())}s`,
        },
        platform: os.platform(),
        nodeVersion: process.version,
      });
      
    } catch (error) {
      this.logger.error('System health check failed:', error);
      throw new HealthCheckError('System check failed', this.getStatus(key, false));
    }
  }

  /**
   * Check application-specific metrics
   */
  async checkApplication(key: string): Promise<HealthIndicatorResult> {
    try {
      const environment = this.configService.get('app.environment');
      const port = this.configService.get('app.server.port');
      const apiPrefix = this.configService.get('app.server.apiPrefix');
      
      // Get process information
      const processInfo = {
        pid: process.pid,
        ppid: process.ppid,
        title: process.title,
        execPath: process.execPath,
        cwd: process.cwd(),
      };
      
      // Get environment variables status (without exposing sensitive values)
      const criticalEnvVars = [
        'NODE_ENV',
        'DB_HOST',
        'DB_PORT',
        'DB_NAME',
        'JWT_SECRET',
      ];
      
      const envStatus = {};
      criticalEnvVars.forEach(envVar => {
        envStatus[envVar] = this.configService.get(envVar) ? 'set' : 'missing';
      });
      
      // Check if all critical environment variables are set
      const missingEnvVars = criticalEnvVars.filter(envVar => 
        !this.configService.get(envVar)
      );
      
      const isHealthy = missingEnvVars.length === 0;
      
      if (!isHealthy) {
        this.logger.error(`Missing critical environment variables: ${missingEnvVars.join(', ')}`);
      }
      
      return this.getStatus(key, isHealthy, {
        environment,
        port,
        apiPrefix,
        process: processInfo,
        config: {
          environmentVariables: envStatus,
          missingCriticalVars: missingEnvVars.length > 0 ? missingEnvVars : undefined,
        },
        features: {
          corsEnabled: this.configService.get('app.cors.enabled'),
          swaggerEnabled: this.configService.get('swagger.enabled'),
          rateLimitEnabled: this.configService.get('app.rateLimit.enabled'),
          cachingEnabled: this.configService.get('app.cache.enabled'),
        },
      });
      
    } catch (error) {
      this.logger.error('Application health check failed:', error);
      throw new HealthCheckError('Application check failed', this.getStatus(key, false));
    }
  }

  /**
   * Check disk space availability
   */
  async checkDiskSpace(key: string): Promise<HealthIndicatorResult> {
    try {
      // This is a simplified check - in production you might want to use a library like 'diskusage'
      const stats = await this.getDirectoryStats(process.cwd());
      
      return this.getStatus(key, true, {
        workingDirectory: process.cwd(),
        accessible: stats.accessible,
        writable: stats.writable,
        status: 'available',
      });
      
    } catch (error) {
      this.logger.error('Disk space health check failed:', error);
      throw new HealthCheckError('Disk space check failed', this.getStatus(key, false));
    }
  }

  /**
   * Get basic directory accessibility stats
   */
  private async getDirectoryStats(directory: string): Promise<{ accessible: boolean; writable: boolean }> {
    try {
      const fs = await import('fs/promises');
      
      // Test read access
      await fs.access(directory, (await import('fs')).constants.R_OK);
      const accessible = true;
      
      // Test write access
      let writable = false;
      try {
        await fs.access(directory, (await import('fs')).constants.W_OK);
        writable = true;
      } catch {
        // Directory exists but not writable
      }
      
      return { accessible, writable };
    } catch {
      return { accessible: false, writable: false };
    }
  }

  /**
   * Check service dependencies and external connections
   */
  async checkDependencies(key: string): Promise<HealthIndicatorResult> {
    try {
      const dependencies = {
        database: 'checked_separately',
        redis: this.configService.get('REDIS_ENABLED') === 'true' ? 'enabled' : 'disabled',
        externalAPIs: {
          openai: this.configService.get('OPENAI_API_KEY') ? 'configured' : 'not_configured',
          stability: this.configService.get('STABILITY_API_KEY') ? 'configured' : 'not_configured',
          stripe: this.configService.get('STRIPE_SECRET_KEY') ? 'configured' : 'not_configured',
        }
      };
      
      return this.getStatus(key, true, {
        dependencies,
        status: 'dependencies_mapped',
        note: 'External API health checks should be implemented separately to avoid timeout issues',
      });
      
    } catch (error) {
      this.logger.error('Dependencies health check failed:', error);
      throw new HealthCheckError('Dependencies check failed', this.getStatus(key, false));
    }
  }
}