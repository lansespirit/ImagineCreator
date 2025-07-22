import { INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as request from 'supertest';
import { 
  setupIntegrationTest,
  TestDataFactory,
  TestDatabaseSeeder,
  testSetup 
} from '@imagine-creator/shared/testing';
import { UserMetric } from '../../entities/user-metric.entity';
import { MetricsController } from '../../metrics.controller';
import { AdminMetricsController } from '../../admin-metrics.controller';
import { MetricsService } from '../../metrics.service';
import { MetricsExportService } from '../../services/metrics-export.service';

describe('Metrics API Integration Tests', () => {
  let app: INestApplication;
  let authToken: string;
  let userId: string;
  let testSetup: any;
  let seeder: TestDatabaseSeeder;

  beforeAll(async () => {
    // Use centralized test setup
    testSetup = await setupIntegrationTest('metrics-api');
    seeder = new TestDatabaseSeeder();

    // Create NestJS application with test module
    const moduleFixture = testSetup.module;
    
    // Add service-specific modules
    const testModule = moduleFixture
      .overrideProvider('TypeSafeConfigService')
      .useValue(testSetup.createMockConfigService())
      .compile();

    app = testModule.createNestApplication();

    // Setup JWT token for authentication tests
    const jwtService = testModule.get('JwtService');
    userId = 'test-user-123';
    authToken = jwtService.sign({ sub: userId, email: 'test@example.com' });

    await app.init();
  });

  afterAll(async () => {
    // Centralized cleanup
    await app.close();
    await testSetup.cleanup();
  });

  beforeEach(async () => {
    // Each test gets isolated transaction
    await seeder.clearAll();
  });

  describe('/metrics (POST)', () => {
    it('should record usage metrics successfully', async () => {
      const metricData = {
        category: 'user_action',
        action: 'login',
        value: 1,
        metadata: { userAgent: 'test-browser' }
      };

      const response = await request(app.getHttpServer())
        .post('/metrics')
        .set('Authorization', `Bearer ${authToken}`)
        .send(metricData)
        .expect(201);

      expect(response.body).toMatchObject({
        success: true,
        message: 'Metric recorded successfully'
      });

      // Verify metric was saved using test assertions
      await testSetup.assert.assertRecordCount(UserMetric, 1, testSetup.dbManager);
      
      const savedMetric = await testSetup.assert.assertRecordExists(
        UserMetric,
        { userId, category: 'user_action', action: 'login' },
        testSetup.dbManager
      );

      expect(savedMetric.value).toBe(1);
      expect(savedMetric.metadata).toEqual({ userAgent: 'test-browser' });
    });

    it('should handle invalid metric data', async () => {
      const invalidData = {
        category: '', // Invalid: empty category
        action: 'test',
        value: 'not-a-number' // Invalid: non-numeric value
      };

      await request(app.getHttpServer())
        .post('/metrics')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidData)
        .expect(400);

      // Verify no metric was saved
      await testSetup.assert.assertRecordCount(UserMetric, 0, testSetup.dbManager);
    });
  });

  describe('/metrics (GET)', () => {
    beforeEach(async () => {
      // Seed test data using centralized utilities
      await seeder.seedTestMetrics(userId, 5);
    });

    it('should fetch user metrics with pagination', async () => {
      const response = await request(app.getHttpServer())
        .get('/metrics')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ page: 1, limit: 3 })
        .expect(200);

      expect(response.body.data).toHaveLength(3);
      expect(response.body.pagination).toMatchObject({
        page: 1,
        limit: 3,
        total: 5,
        totalPages: 2
      });
    });

    it('should filter metrics by date range', async () => {
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);

      const response = await request(app.getHttpServer())
        .get('/metrics')
        .set('Authorization', `Bearer ${authToken}`)
        .query({
          startDate: yesterday.toISOString(),
          endDate: tomorrow.toISOString()
        })
        .expect(200);

      expect(response.body.data.length).toBeGreaterThan(0);
      
      // Verify all metrics are within date range
      response.body.data.forEach(metric => {
        const metricDate = new Date(metric.timestamp);
        expect(metricDate >= yesterday).toBe(true);
        expect(metricDate <= tomorrow).toBe(true);
      });
    });
  });

  describe('/metrics/export (GET)', () => {
    beforeEach(async () => {
      await seeder.seedTestMetrics(userId, 10);
    });

    it('should export metrics as JSON', async () => {
      const response = await request(app.getHttpServer())
        .get('/metrics/export')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ format: 'json' })
        .expect(200);

      expect(response.headers['content-type']).toContain('application/json');
      expect(Array.isArray(response.body)).toBe(true);
      expect(response.body).toHaveLength(10);
    });

    it('should export metrics as CSV', async () => {
      const response = await request(app.getHttpServer())
        .get('/metrics/export')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ format: 'csv' })
        .expect(200);

      expect(response.headers['content-type']).toContain('text/csv');
      expect(typeof response.text).toBe('string');
      
      // Should have header row + 10 data rows
      const lines = response.text.split('\n').filter(line => line.trim());
      expect(lines.length).toBe(11);
    });

    it('should validate export format', async () => {
      await request(app.getHttpServer())
        .get('/metrics/export')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ format: 'invalid' })
        .expect(400);
    });
  });

  describe('Authentication and Authorization', () => {
    it('should reject requests without authentication token', async () => {
      await request(app.getHttpServer())
        .get('/metrics')
        .expect(401);
    });

    it('should reject requests with invalid token', async () => {
      await request(app.getHttpServer())
        .get('/metrics')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });

    it('should only return metrics for the authenticated user', async () => {
      // Create metrics for different users
      await seeder.seedTestMetrics('user-1', 3);
      await seeder.seedTestMetrics('user-2', 5);
      
      // Create token for user-1
      const user1Token = testSetup.createJwtToken('user-1');

      const response = await request(app.getHttpServer())
        .get('/metrics')
        .set('Authorization', `Bearer ${user1Token}`)
        .expect(200);

      // Should only get user-1's metrics
      expect(response.body.data).toHaveLength(3);
      response.body.data.forEach(metric => {
        expect(metric.userId).toBe('user-1');
      });
    });
  });
});

// Extend seeder for metric-specific test data
declare module '@imagine-creator/shared/testing' {
  interface TestDatabaseSeeder {
    seedTestMetrics(userId: string, count: number): Promise<UserMetric[]>;
  }
}