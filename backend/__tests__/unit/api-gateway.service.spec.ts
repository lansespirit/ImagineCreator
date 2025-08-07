import { Test, TestingModule } from '@nestjs/testing';
import { ApiGatewayService } from '../../../src/api-gateway/services/api-gateway.service';
import { RequestMetricsService } from '../../../src/api-gateway/services/request-metrics.service';
import { ConfigService } from '@nestjs/config';
import { TestUtils } from '../../setup';

describe('ApiGatewayService', () => {
  let service: ApiGatewayService;
  let metricsService: RequestMetricsService;
  let configService: ConfigService;

  const mockMetricsService = {
    recordRequest: jest.fn(),
    getMetrics: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApiGatewayService,
        {
          provide: RequestMetricsService,
          useValue: mockMetricsService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<ApiGatewayService>(ApiGatewayService);
    metricsService = module.get<RequestMetricsService>(RequestMetricsService);
    configService = module.get<ConfigService>(ConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('createRequestContext', () => {
    it('should create request context with all required fields', () => {
      const req = TestUtils.createMockRequest({
        headers: {
          'x-client-id': 'test-client',
          'user-agent': 'Test Agent',
        },
        ip: '192.168.1.1',
        path: '/api/v1/users/profile',
        method: 'GET',
      });

      const context = service.createRequestContext(req, 'users', 'getProfile');

      expect(context).toEqual(
        expect.objectContaining({
          requestId: expect.any(String),
          userId: req.user.id,
          userRoles: req.user.role ? [req.user.role] : [],
          clientId: 'test-client',
          ipAddress: '192.168.1.1',
          userAgent: 'Test Agent',
          startTime: expect.any(Number),
          apiVersion: 'v1',
          route: {
            module: 'users',
            action: 'getProfile',
            method: 'GET',
            path: '/api/v1/users/profile',
          },
        })
      );
    });

    it('should handle missing optional fields gracefully', () => {
      const req = TestUtils.createMockRequest({
        user: null,
        headers: {},
        path: '/health',
        method: 'GET',
      });

      const context = service.createRequestContext(req, 'health', 'check');

      expect(context.userId).toBeUndefined();
      expect(context.userRoles).toEqual([]);
      expect(context.clientId).toBeUndefined();
      expect(context.apiVersion).toBe('v1'); // Default fallback
    });
  });

  describe('formatResponse', () => {
    it('should format successful response correctly', () => {
      const data = { message: 'Success' };
      const context = {
        requestId: 'test-request-id',
        startTime: Date.now() - 100,
        apiVersion: 'v1',
        route: { module: 'test', action: 'test', method: 'GET', path: '/test' },
      } as any;

      const response = service.formatResponse(data, context);

      expect(response).toEqual({
        success: true,
        data,
        meta: {
          requestId: 'test-request-id',
          timestamp: expect.any(String),
          version: 'v1',
        },
      });

      // Verify metrics recording
      expect(mockMetricsService.recordRequest).toHaveBeenCalledWith({
        module: 'test',
        action: 'test',
        method: 'GET',
        statusCode: 200,
        duration: expect.any(Number),
        userId: undefined,
      });
    });

    it('should format error response correctly', () => {
      const error = {
        code: 'TEST_ERROR',
        message: 'Test error message',
        statusCode: 400,
        details: { field: 'value' },
      };
      const context = {
        requestId: 'test-request-id',
        startTime: Date.now() - 200,
        apiVersion: 'v1',
        route: { module: 'test', action: 'test', method: 'POST', path: '/test' },
      } as any;

      const response = service.formatResponse(null, context, error);

      expect(response).toEqual({
        success: false,
        error: {
          code: 'TEST_ERROR',
          message: 'Test error message',
          statusCode: 400,
          timestamp: expect.any(String),
          details: { field: 'value' },
        },
        meta: {
          requestId: 'test-request-id',
          timestamp: expect.any(String),
          version: 'v1',
        },
      });

      // Verify metrics recording
      expect(mockMetricsService.recordRequest).toHaveBeenCalledWith({
        module: 'test',
        action: 'test',
        method: 'POST',
        statusCode: 500,
        duration: expect.any(Number),
        userId: undefined,
      });
    });
  });

  describe('getHealthCheck', () => {
    it('should return health check with all components', async () => {
      const health = await service.getHealthCheck();

      expect(health).toEqual(
        expect.objectContaining({
          status: expect.stringMatching(/^(ok|degraded|error)$/),
          timestamp: expect.any(String),
          uptime: expect.any(Number),
          version: expect.any(String),
          modules: expect.any(Object),
          dependencies: expect.any(Object),
        })
      );

      // Check that all expected modules are present
      expect(health.modules).toHaveProperty('users');
      expect(health.modules).toHaveProperty('templates');
      expect(health.modules).toHaveProperty('generation');
      expect(health.modules).toHaveProperty('ai-agents');
      expect(health.modules).toHaveProperty('analytics');
      expect(health.modules).toHaveProperty('notifications');

      // Check that dependencies are present
      expect(health.dependencies).toHaveProperty('database');
      expect(health.dependencies).toHaveProperty('redis');
    });
  });

  describe('isPublicRoute', () => {
    it('should identify public routes correctly', () => {
      const publicRoutes = [
        '/health',
        '/metrics',
        '/api/v1/auth/login',
        '/api/v1/auth/register',
        '/api/v1/templates',
        '/api-docs',
        '/swagger',
      ];

      publicRoutes.forEach(route => {
        expect(service.isPublicRoute(route)).toBe(true);
      });
    });

    it('should identify protected routes correctly', () => {
      const protectedRoutes = [
        '/api/v1/users/profile',
        '/api/v1/generation/tasks',
        '/api/v1/analytics/metrics',
        '/api/v1/notifications',
        '/admin',
      ];

      protectedRoutes.forEach(route => {
        expect(service.isPublicRoute(route)).toBe(false);
      });
    });
  });

  describe('getRateLimit', () => {
    it('should return premium limits for premium users', () => {
      const req = TestUtils.createMockRequest({
        user: TestUtils.createMockUser({
          role: 'PREMIUM',
        }),
      });

      const limit = service.getRateLimit(req);

      expect(limit).toEqual({
        requests: 1000,
        window: 3600,
      });
    });

    it('should return regular user limits for normal users', () => {
      const req = TestUtils.createMockRequest({
        user: TestUtils.createMockUser({
          role: 'USER',
        }),
      });

      const limit = service.getRateLimit(req);

      expect(limit).toEqual({
        requests: 100,
        window: 3600,
      });
    });

    it('should return anonymous limits for users without authentication', () => {
      const req = TestUtils.createMockRequest({
        user: null,
      });

      const limit = service.getRateLimit(req);

      expect(limit).toEqual({
        requests: 20,
        window: 3600,
      });
    });

    it('should use route-specific limits when provided', () => {
      const req = TestUtils.createMockRequest();
      const route = {
        module: 'generation',
        prefix: '/api/v1/generation',
        enabled: true,
        rateLimit: {
          requests: 50,
          window: 1800,
        },
      } as any;

      const limit = service.getRateLimit(req, route);

      expect(limit).toEqual({
        requests: 50,
        window: 1800,
      });
    });
  });

  describe('generateCacheKey', () => {
    it('should generate consistent cache keys', () => {
      const req = TestUtils.createMockRequest({
        method: 'GET',
        path: '/api/v1/templates',
        query: { category: 'design', page: '1' },
        user: TestUtils.createMockUser({ id: 'user-123' }),
      });

      const key1 = service.generateCacheKey(req);
      const key2 = service.generateCacheKey(req);

      expect(key1).toBe(key2);
      expect(key1).toContain('GET');
      expect(key1).toContain('/api/v1/templates');
      expect(key1).toContain('user-123');
    });

    it('should generate different keys for different users', () => {
      const req1 = TestUtils.createMockRequest({
        user: TestUtils.createMockUser({ id: 'user-1' }),
      });
      const req2 = TestUtils.createMockRequest({
        user: TestUtils.createMockUser({ id: 'user-2' }),
      });

      const key1 = service.generateCacheKey(req1);
      const key2 = service.generateCacheKey(req2);

      expect(key1).not.toBe(key2);
    });

    it('should handle anonymous users', () => {
      const req = TestUtils.createMockRequest({
        user: null,
      });

      const key = service.generateCacheKey(req);

      expect(key).toContain('anonymous');
    });
  });

  describe('isCacheable', () => {
    it('should identify cacheable routes', () => {
      const cacheableRoutes = [
        '/api/v1/templates',
        '/api/v1/templates/categories',
        '/api/v1/generation/models',
        '/api/v1/ai-agents',
      ];

      cacheableRoutes.forEach(path => {
        const req = TestUtils.createMockRequest({
          method: 'GET',
          path,
        });
        expect(service.isCacheable(req)).toBe(true);
      });
    });

    it('should not cache non-GET requests', () => {
      const req = TestUtils.createMockRequest({
        method: 'POST',
        path: '/api/v1/templates',
      });

      expect(service.isCacheable(req)).toBe(false);
    });

    it('should respect route-specific cache configuration', () => {
      const req = TestUtils.createMockRequest({
        method: 'GET',
        path: '/api/v1/custom',
      });

      const route = {
        cache: { enabled: true },
      } as any;

      expect(service.isCacheable(req, route)).toBe(true);

      const routeDisabled = {
        cache: { enabled: false },
      } as any;

      expect(service.isCacheable(req, routeDisabled)).toBe(false);
    });
  });
});