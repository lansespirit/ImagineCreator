import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  GatewayConfig,
  RouteConfig,
  RequestContext,
  HealthCheckResponse,
  PerformanceMetrics,
  ApiResponse,
} from '../../common/types/api.types';
import { RequestMetricsService } from './request-metrics.service';

@Injectable()
export class ApiGatewayService {
  private readonly logger = new Logger(ApiGatewayService.name);
  private readonly gatewayConfig: GatewayConfig;

  constructor(
    private readonly configService: ConfigService,
    private readonly metricsService: RequestMetricsService,
  ) {
    this.gatewayConfig = this.loadGatewayConfig();
    this.logger.log('API Gateway service initialized');
  }

  /**
   * Get current gateway configuration
   */
  getConfig(): GatewayConfig {
    return this.gatewayConfig;
  }

  /**
   * Create request context for internal routing
   */
  createRequestContext(
    req: any,
    module: string,
    action: string,
  ): RequestContext {
    return {
      requestId: req.requestId || this.generateRequestId(),
      userId: req.user?.id,
      userRoles: req.user?.roles || [],
      clientId: req.headers['x-client-id'],
      ipAddress: req.ip || req.connection?.remoteAddress,
      userAgent: req.headers['user-agent'],
      startTime: Date.now(),
      apiVersion: this.extractApiVersion(req.path),
      route: {
        module,
        action,
        method: req.method,
        path: req.path,
      },
    };
  }

  /**
   * Format standard API response
   */
  formatResponse<T>(
    data: T,
    context: RequestContext,
    error?: any,
  ): ApiResponse<T> {
    const duration = Date.now() - context.startTime;
    
    // Record metrics
    this.metricsService.recordRequest({
      module: context.route.module,
      action: context.route.action,
      method: context.route.method,
      statusCode: error ? 500 : 200,
      duration,
      userId: context.userId,
    });

    if (error) {
      return {
        success: false,
        error: {
          code: error.code || 'INTERNAL_ERROR',
          message: error.message || 'Internal server error',
          statusCode: error.statusCode || 500,
          timestamp: new Date().toISOString(),
          details: error.details,
        },
        meta: {
          requestId: context.requestId,
          timestamp: new Date().toISOString(),
          version: context.apiVersion,
        },
      };
    }

    return {
      success: true,
      data,
      meta: {
        requestId: context.requestId,
        timestamp: new Date().toISOString(),
        version: context.apiVersion,
      },
    };
  }

  /**
   * Get comprehensive health check
   */
  async getHealthCheck(): Promise<HealthCheckResponse> {
    const startTime = Date.now();

    const health: HealthCheckResponse = {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: this.configService.get('app.version', '1.0.0'),
      modules: await this.checkModulesHealth(),
      dependencies: await this.checkDependenciesHealth(),
    };

    // Determine overall status
    const moduleStatuses = Object.values(health.modules).map(m => m.status);
    const depStatuses = Object.values(health.dependencies).map(d => d.status);
    const allStatuses = [...moduleStatuses, ...depStatuses];

    if (allStatuses.includes('down')) {
      health.status = 'error';
    } else if (allStatuses.includes('degraded')) {
      health.status = 'degraded';
    }

    this.logger.log(`Health check completed in ${Date.now() - startTime}ms: ${health.status}`);
    return health;
  }

  /**
   * Get performance metrics
   */
  async getMetrics(): Promise<PerformanceMetrics> {
    return this.metricsService.getMetrics();
  }

  /**
   * Check if route is public (doesn't require authentication)
   */
  isPublicRoute(path: string): boolean {
    const publicPaths = [
      '/health',
      '/metrics',
      '/api/v1/auth/login',
      '/api/v1/auth/register',
      '/api/v1/templates', // Public template browsing
      '/api-docs',
      '/swagger',
    ];

    return publicPaths.some(publicPath => path.startsWith(publicPath));
  }

  /**
   * Get rate limit for request
   */
  getRateLimit(req: any, route?: RouteConfig): { requests: number; window: number } {
    const user = req.user;
    
    // Route-specific limits
    if (route?.rateLimit) {
      return route.rateLimit;
    }

    // User-based limits
    if (user?.roles?.includes('premium')) {
      return { requests: 1000, window: 3600 };
    } else if (user?.roles?.includes('user')) {
      return { requests: 100, window: 3600 };
    } else {
      // Anonymous users
      return { requests: 20, window: 3600 };
    }
  }

  /**
   * Generate cache key for request
   */
  generateCacheKey(req: any): string {
    const { method, path, user } = req;
    const queryString = new URLSearchParams(req.query).toString();
    const userId = user?.id || 'anonymous';
    
    return `api:${method}:${path}:${userId}:${queryString}`;
  }

  /**
   * Check if request is cacheable
   */
  isCacheable(req: any, route?: RouteConfig): boolean {
    // Only cache GET requests
    if (req.method !== 'GET') {
      return false;
    }

    // Route-specific cache configuration
    if (route?.cache) {
      return route.cache.enabled;
    }

    // Default cacheable paths
    const cacheablePaths = [
      '/api/v1/templates',
      '/api/v1/templates/categories',
      '/api/v1/generation/models',
      '/api/v1/ai-agents',
    ];

    return cacheablePaths.some(path => req.path.startsWith(path));
  }

  /**
   * Load gateway configuration
   */
  private loadGatewayConfig(): GatewayConfig {
    return {
      versions: [
        {
          version: 'v1',
          prefix: '/api/v1',
          enabled: true,
        },
      ],
      routes: [
        {
          module: 'users',
          prefix: '/api/v1/users',
          enabled: true,
          middleware: ['auth', 'rateLimit'],
        },
        {
          module: 'auth',
          prefix: '/api/v1/auth',
          enabled: true,
          middleware: ['rateLimit'],
        },
        {
          module: 'templates',
          prefix: '/api/v1/templates',
          enabled: true,
          middleware: ['cache', 'rateLimit'],
          cache: { enabled: true, ttl: 300, key: 'templates' },
        },
        {
          module: 'generation',
          prefix: '/api/v1/generation',
          enabled: true,
          middleware: ['auth', 'rateLimit'],
          rateLimit: { requests: 50, window: 3600 },
        },
        {
          module: 'ai-agents',
          prefix: '/api/v1/ai-agents',
          enabled: true,
          middleware: ['auth', 'cache', 'rateLimit'],
          cache: { enabled: true, ttl: 600, key: 'ai-agents' },
        },
        {
          module: 'analytics',
          prefix: '/api/v1/analytics',
          enabled: true,
          middleware: ['auth', 'rateLimit'],
        },
        {
          module: 'notifications',
          prefix: '/api/v1/notifications',
          enabled: true,
          middleware: ['auth', 'rateLimit'],
        },
      ],
      cors: {
        enabled: true,
        origins: this.configService.get('app.cors.origins', ['http://localhost:3000']),
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Authorization', 'Content-Type', 'X-Request-ID'],
        credentials: true,
        maxAge: 86400,
      },
      security: {
        helmet: {
          enabled: true,
        },
        headers: {
          'X-API-Version': '1.0.0',
          'X-Gateway-Instance': process.env.INSTANCE_ID || 'monolith',
        },
      },
      monitoring: {
        metrics: {
          enabled: true,
          endpoint: '/metrics',
          auth: true,
        },
        logging: {
          level: this.configService.get('app.logging.level', 'info'),
          format: 'json',
          requestLogging: true,
        },
        tracing: {
          enabled: false,
          serviceName: 'imagine-creator-backend',
        },
      },
    };
  }

  /**
   * Check health of all modules
   */
  private async checkModulesHealth() {
    const modules = ['users', 'templates', 'generation', 'ai-agents', 'analytics', 'notifications'];
    const health: Record<string, any> = {};

    for (const module of modules) {
      const startTime = Date.now();
      try {
        // Simple health check - could be expanded to actual module health endpoints
        health[module] = {
          status: 'up',
          responseTime: Date.now() - startTime,
          lastCheck: new Date().toISOString(),
        };
      } catch (error) {
        health[module] = {
          status: 'down',
          responseTime: Date.now() - startTime,
          lastCheck: new Date().toISOString(),
          message: error.message,
        };
      }
    }

    return health;
  }

  /**
   * Check health of dependencies
   */
  private async checkDependenciesHealth() {
    const dependencies = ['database', 'redis'];
    const health: Record<string, any> = {};

    for (const dep of dependencies) {
      const startTime = Date.now();
      try {
        // Placeholder for actual dependency health checks
        health[dep] = {
          status: 'up',
          responseTime: Date.now() - startTime,
          lastCheck: new Date().toISOString(),
        };
      } catch (error) {
        health[dep] = {
          status: 'down',
          responseTime: Date.now() - startTime,
          lastCheck: new Date().toISOString(),
          message: error.message,
        };
      }
    }

    return health;
  }

  /**
   * Extract API version from request path
   */
  private extractApiVersion(path: string): string {
    const versionMatch = path.match(/\/api\/(v\d+)\//);
    return versionMatch ? versionMatch[1] : 'v1';
  }

  /**
   * Generate unique request ID
   */
  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
