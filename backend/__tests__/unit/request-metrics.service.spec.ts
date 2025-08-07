import { Test, TestingModule } from '@nestjs/testing';
import { RequestMetricsService } from '../../../src/api-gateway/services/request-metrics.service';
import { TestUtils } from '../../setup';

describe('RequestMetricsService', () => {
  let service: RequestMetricsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RequestMetricsService],
    }).compile();

    service = module.get<RequestMetricsService>(RequestMetricsService);
  });

  afterEach(() => {
    service.clearMetrics();
  });

  describe('recordRequest', () => {
    it('should record request metrics', () => {
      const requestData = {
        module: 'users',
        action: 'getProfile',
        method: 'GET',
        statusCode: 200,
        duration: 150,
        userId: 'test-user-id',
      };

      service.recordRequest(requestData);

      const count = service.getRequestCount(60000);
      expect(count).toBe(1);
    });

    it('should record multiple requests', () => {
      const requests = [
        {
          module: 'users',
          action: 'getProfile',
          method: 'GET',
          statusCode: 200,
          duration: 100,
        },
        {
          module: 'templates',
          action: 'getList',
          method: 'GET',
          statusCode: 200,
          duration: 200,
        },
        {
          module: 'generation',
          action: 'createTask',
          method: 'POST',
          statusCode: 400,
          duration: 50,
        },
      ];

      requests.forEach(req => service.recordRequest(req));

      const count = service.getRequestCount(60000);
      expect(count).toBe(3);
    });

    it('should maintain maximum record count', () => {
      // Record more than maxRecords (10000)
      for (let i = 0; i < 10050; i++) {
        service.recordRequest({
          module: 'test',
          action: 'test',
          method: 'GET',
          statusCode: 200,
          duration: 100,
        });
      }

      const count = service.getRequestCount(3600000); // 1 hour
      expect(count).toBeLessThanOrEqual(10000);
    });
  });

  describe('getMetrics', () => {
    beforeEach(() => {
      // Record sample data
      const sampleRequests = [
        { module: 'users', action: 'login', method: 'POST', statusCode: 200, duration: 150 },
        { module: 'users', action: 'profile', method: 'GET', statusCode: 200, duration: 80 },
        { module: 'templates', action: 'list', method: 'GET', statusCode: 200, duration: 120 },
        { module: 'generation', action: 'create', method: 'POST', statusCode: 400, duration: 200 },
        { module: 'analytics', action: 'metrics', method: 'GET', statusCode: 500, duration: 300 },
      ];

      sampleRequests.forEach(req => service.recordRequest(req));
    });

    it('should return comprehensive metrics', () => {
      const metrics = service.getMetrics();

      expect(metrics).toEqual(
        expect.objectContaining({
          requests: expect.objectContaining({
            total: expect.any(Number),
            rate: expect.any(Number),
            errors: expect.any(Number),
            errorRate: expect.any(Number),
            byStatus: expect.any(Object),
            byMethod: expect.any(Object),
          }),
          latency: expect.objectContaining({
            p50: expect.any(Number),
            p95: expect.any(Number),
            p99: expect.any(Number),
            avg: expect.any(Number),
            min: expect.any(Number),
            max: expect.any(Number),
          }),
          modules: expect.any(Object),
          system: expect.objectContaining({
            cpu: expect.any(Number),
            memory: expect.any(Number),
            connections: expect.any(Number),
            heap: expect.objectContaining({
              used: expect.any(Number),
              total: expect.any(Number),
            }),
            uptime: expect.any(Number),
          }),
        })
      );
    });

    it('should calculate request metrics correctly', () => {
      const metrics = service.getMetrics();

      expect(metrics.requests.total).toBe(5);
      expect(metrics.requests.errors).toBe(2); // 400 and 500 status codes
      expect(metrics.requests.errorRate).toBe(0.4); // 2/5 = 0.4
      expect(metrics.requests.byStatus[200]).toBe(3);
      expect(metrics.requests.byStatus[400]).toBe(1);
      expect(metrics.requests.byStatus[500]).toBe(1);
      expect(metrics.requests.byMethod['GET']).toBe(3);
      expect(metrics.requests.byMethod['POST']).toBe(2);
    });

    it('should calculate latency metrics correctly', () => {
      const metrics = service.getMetrics();

      expect(metrics.latency.min).toBe(80);
      expect(metrics.latency.max).toBe(300);
      expect(metrics.latency.avg).toBe(170); // (150+80+120+200+300)/5
    });

    it('should calculate module metrics correctly', () => {
      const metrics = service.getMetrics();

      expect(metrics.modules['users']).toEqual(
        expect.objectContaining({
          requests: 2,
          errors: 0,
          avgLatency: 115, // (150+80)/2
        })
      );

      expect(metrics.modules['generation']).toEqual(
        expect.objectContaining({
          requests: 1,
          errors: 1,
          avgLatency: 200,
        })
      );
    });
  });

  describe('getModuleMetrics', () => {
    beforeEach(() => {
      service.recordRequest({
        module: 'users',
        action: 'login',
        method: 'POST',
        statusCode: 200,
        duration: 100,
      });
      service.recordRequest({
        module: 'users',
        action: 'profile',
        method: 'GET',
        statusCode: 200,
        duration: 200,
      });
      service.recordRequest({
        module: 'users',
        action: 'update',
        method: 'PUT',
        statusCode: 400,
        duration: 150,
      });
    });

    it('should return metrics for specific module', () => {
      const userMetrics = service.getModuleMetrics('users');

      expect(userMetrics).toEqual(
        expect.objectContaining({
          requests: 3,
          errors: 1,
          avgLatency: 150, // (100+200+150)/3
        })
      );
    });

    it('should return empty metrics for non-existent module', () => {
      const metrics = service.getModuleMetrics('nonexistent');

      expect(metrics).toEqual(
        expect.objectContaining({
          requests: 0,
          errors: 0,
          avgLatency: 0,
        })
      );
    });
  });

  describe('getRequestCount', () => {
    it('should return count for specific time period', () => {
      const now = Date.now();
      
      // Record requests with controlled timestamps
      service.recordRequest({
        module: 'test',
        action: 'test',
        method: 'GET',
        statusCode: 200,
        duration: 100,
      });

      // Should include recent request
      const count1min = service.getRequestCount(60000);
      expect(count1min).toBe(1);

      // Should include all requests in larger window
      const count1hour = service.getRequestCount(3600000);
      expect(count1hour).toBe(1);
    });
  });

  describe('getErrorRate', () => {
    beforeEach(() => {
      // Record mix of successful and error requests
      service.recordRequest({
        module: 'test',
        action: 'test1',
        method: 'GET',
        statusCode: 200,
        duration: 100,
      });
      service.recordRequest({
        module: 'test',
        action: 'test2',
        method: 'GET',
        statusCode: 400,
        duration: 100,
      });
      service.recordRequest({
        module: 'test',
        action: 'test3',
        method: 'GET',
        statusCode: 500,
        duration: 100,
      });
    });

    it('should calculate error rate correctly', () => {
      const errorRate = service.getErrorRate(60000);
      expect(errorRate).toBeCloseTo(0.667, 2); // 2 errors out of 3 requests
    });

    it('should return 0 for no requests', () => {
      service.clearMetrics();
      const errorRate = service.getErrorRate(60000);
      expect(errorRate).toBe(0);
    });
  });

  describe('getAverageResponseTime', () => {
    beforeEach(() => {
      service.recordRequest({
        module: 'test',
        action: 'test1',
        method: 'GET',
        statusCode: 200,
        duration: 100,
      });
      service.recordRequest({
        module: 'test',
        action: 'test2',
        method: 'GET',
        statusCode: 200,
        duration: 200,
      });
      service.recordRequest({
        module: 'test',
        action: 'test3',
        method: 'GET',
        statusCode: 200,
        duration: 300,
      });
    });

    it('should calculate average response time correctly', () => {
      const avgTime = service.getAverageResponseTime(60000);
      expect(avgTime).toBe(200); // (100+200+300)/3
    });

    it('should return 0 for no requests', () => {
      service.clearMetrics();
      const avgTime = service.getAverageResponseTime(60000);
      expect(avgTime).toBe(0);
    });
  });

  describe('getMetricsSummary', () => {
    beforeEach(() => {
      service.recordRequest({
        module: 'users',
        action: 'login',
        method: 'POST',
        statusCode: 200,
        duration: 150,
      });
      service.recordRequest({
        module: 'templates',
        action: 'list',
        method: 'GET',
        statusCode: 400,
        duration: 200,
      });
    });

    it('should return formatted text summary', () => {
      const summary = service.getMetricsSummary();

      expect(summary).toContain('Requests: 2');
      expect(summary).toContain('Errors: 1');
      expect(summary).toContain('50.00%'); // Error rate
      expect(summary).toContain('175.00ms'); // Avg latency
      expect(summary).toContain('Active Modules: 2');
    });
  });

  describe('clearMetrics', () => {
    it('should clear all stored metrics', () => {
      service.recordRequest({
        module: 'test',
        action: 'test',
        method: 'GET',
        statusCode: 200,
        duration: 100,
      });

      expect(service.getRequestCount(60000)).toBe(1);

      service.clearMetrics();

      expect(service.getRequestCount(60000)).toBe(0);
    });
  });
});