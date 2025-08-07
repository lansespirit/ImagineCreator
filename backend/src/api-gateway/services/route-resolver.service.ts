import { Injectable, Logger } from '@nestjs/common';
import { RouteConfig } from '../../common/types/api.types';

@Injectable()
export class RouteResolverService {
  private readonly logger = new Logger(RouteResolverService.name);
  private readonly routeMap: Map<string, RouteConfig> = new Map();

  constructor() {
    this.initializeRoutes();
  }

  /**
   * Resolve route configuration for a given path
   */
  resolveRoute(path: string): RouteConfig | null {
    // Remove query parameters and normalize path
    const normalizedPath = path.split('?')[0].toLowerCase();

    // Find matching route
    for (const [routePrefix, config] of this.routeMap.entries()) {
      if (normalizedPath.startsWith(routePrefix)) {
        return config;
      }
    }

    return null;
  }

  /**
   * Get all registered routes
   */
  getAllRoutes(): RouteConfig[] {
    return Array.from(this.routeMap.values());
  }

  /**
   * Get routes by module
   */
  getRoutesByModule(module: string): RouteConfig[] {
    return Array.from(this.routeMap.values())
      .filter(route => route.module === module);
  }

  /**
   * Check if route exists
   */
  hasRoute(path: string): boolean {
    return this.resolveRoute(path) !== null;
  }

  /**
   * Get route statistics
   */
  getRouteStats(): {
    totalRoutes: number;
    enabledRoutes: number;
    moduleCount: number;
    modules: string[];
  } {
    const routes = Array.from(this.routeMap.values());
    const modules = [...new Set(routes.map(r => r.module))];
    
    return {
      totalRoutes: routes.length,
      enabledRoutes: routes.filter(r => r.enabled).length,
      moduleCount: modules.length,
      modules,
    };
  }

  /**
   * Initialize route mappings
   */
  private initializeRoutes(): void {
    const routes: RouteConfig[] = [
      // Authentication routes
      {
        module: 'users',
        prefix: '/api/v1/auth',
        enabled: true,
        middleware: ['rateLimit', 'logging'],
        rateLimit: {
          requests: 10,
          window: 300, // 5 minutes for auth endpoints
        },
      },

      // User management routes
      {
        module: 'users',
        prefix: '/api/v1/users',
        enabled: true,
        middleware: ['auth', 'rateLimit', 'logging'],
        auth: {
          required: true,
          roles: ['user', 'admin'],
        },
      },

      // Template routes
      {
        module: 'templates',
        prefix: '/api/v1/templates',
        enabled: true,
        middleware: ['cache', 'rateLimit', 'logging'],
        cache: {
          enabled: true,
          ttl: 300, // 5 minutes
          key: 'templates',
          tags: ['templates'],
        },
        rateLimit: {
          requests: 100,
          window: 3600,
        },
      },

      // Generation routes
      {
        module: 'generation',
        prefix: '/api/v1/generation',
        enabled: true,
        middleware: ['auth', 'rateLimit', 'logging'],
        auth: {
          required: true,
          roles: ['user', 'premium', 'admin'],
        },
        rateLimit: {
          requests: 50,
          window: 3600, // Stricter limit for generation
          customLimits: {
            premium: { requests: 200, window: 3600 },
            admin: { requests: 1000, window: 3600 },
          },
        },
      },

      // AI Agents routes
      {
        module: 'ai-agents',
        prefix: '/api/v1/ai-agents',
        enabled: true,
        middleware: ['auth', 'cache', 'rateLimit', 'logging'],
        auth: {
          required: true,
          roles: ['user', 'premium', 'admin'],
        },
        cache: {
          enabled: true,
          ttl: 600, // 10 minutes for AI agent data
          key: 'ai-agents',
          tags: ['ai-agents'],
        },
        rateLimit: {
          requests: 200,
          window: 3600,
        },
      },

      // Analytics routes
      {
        module: 'analytics',
        prefix: '/api/v1/analytics',
        enabled: true,
        middleware: ['auth', 'rateLimit', 'logging'],
        auth: {
          required: true,
          roles: ['user', 'admin'],
          permissions: ['analytics:read'],
        },
        rateLimit: {
          requests: 100,
          window: 3600,
        },
      },

      // Notifications routes
      {
        module: 'notifications',
        prefix: '/api/v1/notifications',
        enabled: true,
        middleware: ['auth', 'rateLimit', 'logging'],
        auth: {
          required: true,
          roles: ['user', 'admin'],
        },
        rateLimit: {
          requests: 200,
          window: 3600,
        },
      },

      // Health check route (public)
      {
        module: 'health',
        prefix: '/health',
        enabled: true,
        middleware: ['logging'],
      },

      // Metrics route (admin only)
      {
        module: 'health',
        prefix: '/metrics',
        enabled: true,
        middleware: ['auth', 'logging'],
        auth: {
          required: true,
          roles: ['admin'],
          permissions: ['system:metrics:read'],
        },
      },

      // API documentation (public in development)
      {
        module: 'docs',
        prefix: '/api-docs',
        enabled: true,
        middleware: ['logging'],
      },
    ];

    // Build route map
    routes.forEach(route => {
      this.routeMap.set(route.prefix.toLowerCase(), route);
    });

    this.logger.log(`Initialized ${routes.length} routes across ${[...new Set(routes.map(r => r.module))].length} modules`);
  }
}