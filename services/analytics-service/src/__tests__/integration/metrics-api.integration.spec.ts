import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule } from '@nestjs/config';
import request from 'supertest';
import { MetricsController, AdminMetricsController } from '../../metrics.controller';
import { MetricsService } from '../../metrics.service';
import { UserMetric } from '../../entities/user-metric.entity';
import { MetricType } from '@imagine-creator/shared';
import { TypeSafeConfigService } from '../../config/type-safe-config.service';

describe('Metrics API Integration Tests', () => {
  let app: INestApplication;
  let authToken: string;
  let userId: string;

  beforeAll(async () => {
    // Create a mock TypeSafeConfigService for testing
    const mockConfigService = {
      getDatabaseConfig: () => ({
        host: 'localhost',
        port: 5442,
        username: 'imagine_user',
        password: 'secure_password',
        database: 'imagine_creator_test',
      }),
      getJwtConfig: () => ({
        secret: 'test-secret',
        expiresIn: '1h',
      }),
      isProduction: () => false,
      isDevelopment: () => true,
    };

    try {
      const moduleFixture: TestingModule = await Test.createTestingModule({
        imports: [
          ConfigModule.forRoot({
            isGlobal: true,
          }),
          TypeOrmModule.forRoot({
            type: 'postgres',
            host: 'localhost',
            port: 5442,
            username: 'imagine_user',
            password: 'secure_password',
            database: 'imagine_creator_test',
            entities: [UserMetric],
            synchronize: true,
            dropSchema: true,
            logging: false,
          }),
          TypeOrmModule.forFeature([UserMetric]),
          EventEmitterModule.forRoot(),
          JwtModule.register({
            secret: 'test-secret',
            signOptions: { expiresIn: '1h' },
          }),
        ],
        controllers: [MetricsController, AdminMetricsController],
        providers: [
          MetricsService,
          {
            provide: TypeSafeConfigService,
            useValue: mockConfigService,
          },
        ],
      }).compile();

      app = moduleFixture.createNestApplication();
      await app.init();

      // Generate a test JWT token for authentication
      const jwtService = moduleFixture.get('JwtService');
      userId = 'test-user-123';
      authToken = jwtService.sign({ sub: userId, email: 'test@example.com' });
    } catch (error) {
      console.error('Failed to initialize test app:', error);
      throw error;
    }
  }, 30000);

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  describe('/metrics/usage (POST)', () => {
    it('should record a usage metric', async () => {
      const usageMetric = {
        category: 'image_generation',
        action: 'generate_image',
        value: 1,
        metadata: {
          template_id: 'template-123',
          style: 'realistic',
        },
      };

      const response = await request(app.getHttpServer())
        .post('/metrics/usage')
        .set('Authorization', `Bearer ${authToken}`)
        .send(usageMetric)
        .expect(201);

      expect(response.body).toEqual({
        message: 'Usage metric recorded successfully',
      });
    });

    it('should validate required fields', async () => {
      const invalidMetric = {
        // Missing required fields
        category: 'image_generation',
        // action: missing
        // value: missing
      };

      await request(app.getHttpServer())
        .post('/metrics/usage')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidMetric)
        .expect(400);
    });

    it('should require authentication', async () => {
      const usageMetric = {
        category: 'image_generation',
        action: 'generate_image',
        value: 1,
      };

      await request(app.getHttpServer()).post('/metrics/usage').send(usageMetric).expect(401);
    });
  });

  describe('/metrics/performance (POST)', () => {
    it('should record a performance metric', async () => {
      const performanceMetric = {
        category: 'api_response',
        operation: 'image_generation',
        duration: 1500,
        status: 'success',
        endpoint: '/api/v1/generate',
        metadata: {
          user_agent: 'Mozilla/5.0',
        },
      };

      const response = await request(app.getHttpServer())
        .post('/metrics/performance')
        .set('Authorization', `Bearer ${authToken}`)
        .send(performanceMetric)
        .expect(201);

      expect(response.body).toEqual({
        message: 'Performance metric recorded successfully',
      });
    });

    it('should validate performance metric fields', async () => {
      const invalidMetric = {
        category: 'api_response',
        operation: 'image_generation',
        duration: 'invalid-duration', // Should be a number
        status: 'success',
      };

      await request(app.getHttpServer())
        .post('/metrics/performance')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidMetric)
        .expect(400);
    });
  });

  describe('/metrics/activity (POST)', () => {
    it('should record an activity metric', async () => {
      const activityMetric = {
        category: 'user_session',
        activity: 'page_view',
        duration: 300,
        sessionId: 'sess_12345',
        userAgent: 'Mozilla/5.0',
        ipAddress: '192.168.1.1',
        metadata: {
          page: '/dashboard',
          referrer: '/home',
        },
      };

      const response = await request(app.getHttpServer())
        .post('/metrics/activity')
        .set('Authorization', `Bearer ${authToken}`)
        .send(activityMetric)
        .expect(201);

      expect(response.body).toEqual({
        message: 'Activity metric recorded successfully',
      });
    });
  });

  describe('/metrics/query (GET)', () => {
    beforeEach(async () => {
      // Record some test metrics first
      const testMetrics = [
        {
          category: 'image_generation',
          action: 'generate_image',
          value: 1,
        },
        {
          category: 'template_usage',
          action: 'apply_template',
          value: 1,
        },
      ];

      for (const metric of testMetrics) {
        await request(app.getHttpServer())
          .post('/metrics/usage')
          .set('Authorization', `Bearer ${authToken}`)
          .send(metric);
      }

      // Wait a bit for the metrics to be processed
      await new Promise(resolve => setTimeout(resolve, 100));
    });

    it('should query metrics with date range', async () => {
      const startDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(); // 24 hours ago
      const endDate = new Date().toISOString();

      const response = await request(app.getHttpServer())
        .get('/metrics/query')
        .set('Authorization', `Bearer ${authToken}`)
        .query({
          startDate,
          endDate,
        })
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeGreaterThan(0);

      // Check that each metric has the expected structure
      const metric = response.body[0];
      expect(metric).toHaveProperty('id');
      expect(metric).toHaveProperty('userId');
      expect(metric).toHaveProperty('type');
      expect(metric).toHaveProperty('category');
      expect(metric).toHaveProperty('action');
      expect(metric).toHaveProperty('value');
      expect(metric).toHaveProperty('timestamp');
    });

    it('should filter metrics by type', async () => {
      const startDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const endDate = new Date().toISOString();

      const response = await request(app.getHttpServer())
        .get('/metrics/query')
        .set('Authorization', `Bearer ${authToken}`)
        .query({
          startDate,
          endDate,
          types: MetricType.USAGE,
        })
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);

      // All returned metrics should be of USAGE type
      response.body.forEach((metric: any) => {
        expect(metric.type).toBe(MetricType.USAGE);
      });
    });

    it('should filter metrics by category', async () => {
      const startDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const endDate = new Date().toISOString();

      const response = await request(app.getHttpServer())
        .get('/metrics/query')
        .set('Authorization', `Bearer ${authToken}`)
        .query({
          startDate,
          endDate,
          categories: 'image_generation',
        })
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);

      // All returned metrics should be of image_generation category
      response.body.forEach((metric: any) => {
        expect(metric.category).toBe('image_generation');
      });
    });

    it('should limit query results', async () => {
      const startDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const endDate = new Date().toISOString();

      const response = await request(app.getHttpServer())
        .get('/metrics/query')
        .set('Authorization', `Bearer ${authToken}`)
        .query({
          startDate,
          endDate,
          limit: 1,
        })
        .expect(200);

      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body.length).toBeLessThanOrEqual(1);
    });

    it('should validate date formats', async () => {
      await request(app.getHttpServer())
        .get('/metrics/query')
        .set('Authorization', `Bearer ${authToken}`)
        .query({
          startDate: 'invalid-date',
          endDate: new Date().toISOString(),
        })
        .expect(400);
    });
  });

  describe('/metrics/summary (GET)', () => {
    beforeEach(async () => {
      // Record test metrics
      const testMetrics = [
        { category: 'image_generation', action: 'generate_image', value: 1 },
        { category: 'image_generation', action: 'generate_image', value: 1 },
        { category: 'template_usage', action: 'apply_template', value: 1 },
      ];

      for (const metric of testMetrics) {
        await request(app.getHttpServer())
          .post('/metrics/usage')
          .set('Authorization', `Bearer ${authToken}`)
          .send(metric);
      }

      // Record activity metrics
      await request(app.getHttpServer())
        .post('/metrics/activity')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          category: 'user_session',
          activity: 'login',
          duration: 300,
        });

      await new Promise(resolve => setTimeout(resolve, 100));
    });

    it('should get user metrics summary', async () => {
      const startDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const endDate = new Date().toISOString();

      const response = await request(app.getHttpServer())
        .get('/metrics/summary')
        .set('Authorization', `Bearer ${authToken}`)
        .query({
          startDate,
          endDate,
        })
        .expect(200);

      expect(response.body).toHaveProperty('userId');
      expect(response.body).toHaveProperty('period');
      expect(response.body).toHaveProperty('usage');
      expect(response.body).toHaveProperty('activity');

      expect(response.body.userId).toBe(userId);
      expect(Array.isArray(response.body.usage)).toBe(true);
      expect(response.body.activity).toHaveProperty('activeDays');
      expect(response.body.activity).toHaveProperty('totalActivities');
      expect(response.body.activity).toHaveProperty('averageSessionDuration');
    });
  });

  describe('/metrics/export (GET)', () => {
    beforeEach(async () => {
      // Record test metrics for export
      const testMetrics = [
        { category: 'image_generation', action: 'generate_image', value: 1 },
        { category: 'template_usage', action: 'apply_template', value: 1 },
      ];

      for (const metric of testMetrics) {
        await request(app.getHttpServer())
          .post('/metrics/usage')
          .set('Authorization', `Bearer ${authToken}`)
          .send(metric);
      }

      await new Promise(resolve => setTimeout(resolve, 100));
    });

    it('should export metrics as JSON', async () => {
      const startDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const endDate = new Date().toISOString();

      const response = await request(app.getHttpServer())
        .get('/metrics/export')
        .set('Authorization', `Bearer ${authToken}`)
        .query({
          format: 'json',
          startDate,
          endDate,
        })
        .expect(200);

      expect(response.headers['content-type']).toContain('application/json');
      expect(response.headers['content-disposition']).toContain('attachment');
    });

    it('should export metrics as CSV', async () => {
      const startDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const endDate = new Date().toISOString();

      const response = await request(app.getHttpServer())
        .get('/metrics/export')
        .set('Authorization', `Bearer ${authToken}`)
        .query({
          format: 'csv',
          startDate,
          endDate,
        })
        .expect(200);

      expect(response.headers['content-type']).toContain('text/csv');
      expect(response.headers['content-disposition']).toContain('attachment');
    });

    it('should export metrics as XLSX', async () => {
      const startDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const endDate = new Date().toISOString();

      const response = await request(app.getHttpServer())
        .get('/metrics/export')
        .set('Authorization', `Bearer ${authToken}`)
        .query({
          format: 'xlsx',
          startDate,
          endDate,
        })
        .expect(200);

      expect(response.headers['content-type']).toContain(
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
      expect(response.headers['content-disposition']).toContain('attachment');
    });

    it('should validate export format', async () => {
      const startDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const endDate = new Date().toISOString();

      await request(app.getHttpServer())
        .get('/metrics/export')
        .set('Authorization', `Bearer ${authToken}`)
        .query({
          format: 'invalid',
          startDate,
          endDate,
        })
        .expect(400);
    });
  });

  describe('Authentication and Authorization', () => {
    it('should reject requests without authentication token', async () => {
      await request(app.getHttpServer())
        .get('/metrics/query')
        .query({
          startDate: new Date().toISOString(),
          endDate: new Date().toISOString(),
        })
        .expect(401);
    });

    it('should reject requests with invalid token', async () => {
      await request(app.getHttpServer())
        .get('/metrics/query')
        .set('Authorization', 'Bearer invalid-token')
        .query({
          startDate: new Date().toISOString(),
          endDate: new Date().toISOString(),
        })
        .expect(401);
    });

    it('should only return metrics for the authenticated user', async () => {
      // Record a metric for the test user
      await request(app.getHttpServer())
        .post('/metrics/usage')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          category: 'test_category',
          action: 'test_action',
          value: 1,
        });

      // Query metrics
      const startDate = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const endDate = new Date().toISOString();

      const response = await request(app.getHttpServer())
        .get('/metrics/query')
        .set('Authorization', `Bearer ${authToken}`)
        .query({
          startDate,
          endDate,
        })
        .expect(200);

      // All returned metrics should belong to the authenticated user
      response.body.forEach((metric: any) => {
        expect(metric.userId).toBe(userId);
      });
    });
  });
});
