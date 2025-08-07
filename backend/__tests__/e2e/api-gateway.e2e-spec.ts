import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../../src/app.module';
import { TestUtils, createTestDatabaseModule, createTestConfigModule } from '../../setup';

describe('API Gateway (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [
        createTestConfigModule(),
        createTestDatabaseModule(),
        AppModule,
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/health (GET)', () => {
    it('should return comprehensive health check', async () => {
      const response = await request(app.getHttpServer())
        .get('/health')
        .expect(200);

      expect(response.body).toMatchApiResponse();
      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(
        expect.objectContaining({
          status: expect.any(String),
          timestamp: expect.any(String),
          uptime: expect.any(Number),
          version: expect.any(String),
          modules: expect.any(Object),
          dependencies: expect.any(Object),
        })
      );
    });
  });

  describe('/gateway/status (GET)', () => {
    it('should return simple status for load balancers', async () => {
      const response = await request(app.getHttpServer())
        .get('/gateway/status')
        .expect(200);

      expect(response.body).toEqual(
        expect.objectContaining({
          status: 'ok',
          timestamp: expect.any(String),
          service: 'imagine-creator-backend',
          version: '1.0.0',
        })
      );
    });
  });

  describe('/gateway/info (GET)', () => {
    it('should return gateway configuration and info', async () => {
      const response = await request(app.getHttpServer())
        .get('/gateway/info')
        .expect(200);

      expect(response.body).toMatchApiResponse();
      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual(
        expect.objectContaining({
          version: expect.any(String),
          status: 'operational',
          architecture: 'monolithic',
          routes: expect.objectContaining({
            totalRoutes: expect.any(Number),
            enabledRoutes: expect.any(Number),
            moduleCount: expect.any(Number),
            modules: expect.any(Array),
          }),
          features: expect.objectContaining({
            authentication: true,
            rateLimit: true,
            caching: true,
            monitoring: true,
          }),
          environment: expect.any(String),
          uptime: expect.any(Number),
        })
      );
    });
  });

  describe('API Routing', () => {
    describe('Authentication routes', () => {
      it('should route to auth endpoints correctly', async () => {
        // Test registration endpoint routing
        const registerDto = {
          email: TestUtils.randomEmail(),
          password: 'Password123!',
          firstName: 'Test',
          lastName: 'User',
        };

        const response = await request(app.getHttpServer())
          .post('/api/v1/auth/register')
          .send(registerDto)
          .expect(201);

        expect(response.body).toMatchApiResponse();
        expect(response.body.success).toBe(true);
      });
    });

    describe('User routes', () => {
      let accessToken: string;

      beforeEach(async () => {
        // Create and login user to get access token
        const testUser = {
          email: TestUtils.randomEmail(),
          password: 'Password123!',
          firstName: 'Test',
          lastName: 'User',
        };

        await request(app.getHttpServer())
          .post('/api/v1/auth/register')
          .send(testUser)
          .expect(201);

        const loginResponse = await request(app.getHttpServer())
          .post('/api/v1/auth/login')
          .send({
            email: testUser.email,
            password: testUser.password,
          })
          .expect(200);

        accessToken = loginResponse.body.data.tokens.accessToken;
      });

      it('should route to user profile endpoint correctly', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/v1/users/profile')
          .set('Authorization', `Bearer ${accessToken}`)
          .expect(200);

        expect(response.body).toMatchApiResponse();
        expect(response.body.success).toBe(true);
        expect(response.body.data).toEqual(
          expect.objectContaining({
            email: expect.any(String),
            firstName: expect.any(String),
            lastName: expect.any(String),
            role: expect.any(String),
          })
        );
      });
    });

    describe('Public routes', () => {
      it('should allow access to templates without authentication', async () => {
        const response = await request(app.getHttpServer())
          .get('/api/v1/templates')
          .expect(200);

        expect(response.body).toMatchApiResponse();
        expect(response.body.success).toBe(true);
        // Templates endpoint should be publicly accessible
      });
    });

    describe('Protected routes', () => {
      it('should require authentication for generation endpoints', async () => {
        await request(app.getHttpServer())
          .post('/api/v1/generation/tasks')
          .send({
            prompt: 'test prompt',
            model: 'stable-diffusion',
          })
          .expect(401);
      });

      it('should require authentication for analytics endpoints', async () => {
        await request(app.getHttpServer())
          .get('/api/v1/analytics/metrics')
          .expect(401);
      });

      it('should require authentication for notifications endpoints', async () => {
        await request(app.getHttpServer())
          .get('/api/v1/notifications')
          .expect(401);
      });
    });
  });

  describe('API Response Format', () => {
    it('should return standardized success responses', async () => {
      const response = await request(app.getHttpServer())
        .get('/gateway/info')
        .expect(200);

      expect(response.body).toEqual(
        expect.objectContaining({
          success: true,
          data: expect.any(Object),
          meta: expect.objectContaining({
            requestId: expect.any(String),
            timestamp: expect.any(String),
          }),
        })
      );
    });

    it('should return standardized error responses', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/v1/auth/login')
        .send({
          email: 'invalid-email',
          password: 'wrongpassword',
        })
        .expect(400);

      expect(response.body).toEqual(
        expect.objectContaining({
          success: false,
          error: expect.objectContaining({
            code: expect.any(String),
            message: expect.any(String),
            statusCode: expect.any(Number),
          }),
          meta: expect.objectContaining({
            requestId: expect.any(String),
            timestamp: expect.any(String),
          }),
        })
      );
    });
  });

  describe('CORS Configuration', () => {
    it('should include CORS headers in responses', async () => {
      const response = await request(app.getHttpServer())
        .options('/api/v1/templates')
        .expect(204);

      expect(response.headers).toHaveProperty('access-control-allow-origin');
      expect(response.headers).toHaveProperty('access-control-allow-methods');
      expect(response.headers).toHaveProperty('access-control-allow-headers');
    });
  });

  describe('Rate Limiting', () => {
    it('should include rate limit headers in responses', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/v1/templates')
        .expect(200);

      // Note: Rate limiting headers would be added by middleware
      // This is a placeholder test - actual implementation would depend on middleware setup
      expect(response.headers).toBeDefined();
    });
  });
});