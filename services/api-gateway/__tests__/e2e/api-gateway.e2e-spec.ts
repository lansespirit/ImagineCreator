import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import * as nock from 'nock';
import { AppModule } from '../../src/app.module';

describe('API Gateway E2E', () => {
  let app: INestApplication;

  const SERVICE_URLS = {
    'user-service': 'http://localhost:8091',
    'template-service': 'http://localhost:8093',
    'ai-agent-service': 'http://localhost:8092',
    'generation-service': 'http://localhost:8094',
  };

  beforeAll(async () => {
    // Set environment variables for testing
    process.env['NODE_ENV'] = 'test';
    process.env['JWT_SECRET'] = 'test-jwt-secret-for-e2e';
    process.env['JWT_EXPIRES_IN'] = '1h';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    nock.cleanAll();
    await app.close();
  });

  beforeEach(() => {
    nock.cleanAll();
  });

  afterEach(() => {
    if (!nock.isDone()) {
      console.warn('Not all nock interceptors were used:', nock.pendingMocks());
      nock.cleanAll();
    }
  });

  describe('/health (GET)', () => {
    it('should return gateway health with all services', async () => {
      // Arrange
      Object.entries(SERVICE_URLS).forEach(([serviceName, url]) => {
        nock(url)
          .get('/health')
          .reply(200, { status: 'ok', service: serviceName });
      });

      // Act & Assert
      const response = await request(app.getHttpServer())
        .get('/health')
        .expect(200);

      expect(response.body).toHaveProperty('status', 'OK');
      expect(response.body).toHaveProperty('timestamp');
      expect(response.body).toHaveProperty('services');
      expect(response.body.services).toHaveProperty('user-service');
      expect(response.body.services).toHaveProperty('template-service');
      expect(response.body.services).toHaveProperty('ai-agent-service');
      expect(response.body.services).toHaveProperty('generation-service');
    });

    it('should show unhealthy services', async () => {
      // Arrange
      nock(SERVICE_URLS['user-service'])
        .get('/health')
        .reply(200, { status: 'ok' });
      
      nock(SERVICE_URLS['template-service'])
        .get('/health')
        .reply(503, { status: 'error' });
      
      nock(SERVICE_URLS['ai-agent-service'])
        .get('/health')
        .replyWithError('Connection refused');
      
      nock(SERVICE_URLS['generation-service'])
        .get('/health')
        .reply(200, { status: 'ok' });

      // Act & Assert
      const response = await request(app.getHttpServer())
        .get('/health')
        .expect(200);

      expect(response.body.services['user-service'].status).toBe('healthy');
      expect(response.body.services['template-service'].status).toBe('unhealthy');
      expect(response.body.services['ai-agent-service'].status).toBe('unhealthy');
      expect(response.body.services['generation-service'].status).toBe('healthy');
    });
  });

  describe('User Service Proxy', () => {
    it('should proxy GET request to user service', async () => {
      // Arrange
      const mockUserData = { id: '1', email: 'test@example.com', username: 'testuser' };
      nock(SERVICE_URLS['user-service'])
        .get('/api/users/profile')
        .reply(200, mockUserData);

      // Act & Assert
      const response = await request(app.getHttpServer())
        .get('/users/profile')
        .expect(200);

      expect(response.body).toEqual(mockUserData);
    });

    it('should proxy POST request to user service with body', async () => {
      // Arrange
      const userData = { email: 'new@example.com', password: 'password123' };
      const responseData = { id: '2', email: 'new@example.com' };
      
      nock(SERVICE_URLS['user-service'])
        .post('/api/users/register', userData)
        .reply(201, responseData);

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/users/register')
        .send(userData)
        .expect(201);

      expect(response.body).toEqual(responseData);
    });

    it('should forward user service errors', async () => {
      // Arrange
      nock(SERVICE_URLS['user-service'])
        .get('/api/users/404')
        .reply(404, { error: 'User not found' });

      // Act & Assert
      const response = await request(app.getHttpServer())
        .get('/users/404')
        .expect(404);

      expect(response.body).toEqual({ error: 'User not found' });
    });

    it('should handle user service unavailable', async () => {
      // Arrange
      nock(SERVICE_URLS['user-service'])
        .get('/api/users/test')
        .replyWithError('ECONNREFUSED');

      // Act & Assert
      await request(app.getHttpServer())
        .get('/users/test')
        .expect(502); // Bad Gateway
    });

    it('should proxy nested user service routes', async () => {
      // Arrange
      nock(SERVICE_URLS['user-service'])
        .get('/api/users/profile/settings')
        .reply(200, { theme: 'dark', notifications: true });

      // Act & Assert
      const response = await request(app.getHttpServer())
        .get('/users/profile/settings')
        .expect(200);

      expect(response.body).toEqual({ theme: 'dark', notifications: true });
    });
  });

  describe('Template Service Proxy', () => {
    it('should proxy search request to template service', async () => {
      // Arrange
      const searchResults = {
        results: [{ id: '1', title: 'Test Template' }],
        total: 1,
      };
      
      nock(SERVICE_URLS['template-service'])
        .post('/api/templates/search')
        .reply(200, searchResults);

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/templates/search')
        .send({ query: 'test' })
        .expect(200);

      expect(response.body).toEqual(searchResults);
    });

    it('should proxy template creation with authentication', async () => {
      // Arrange
      const templateData = { title: 'New Template', content: 'Template content' };
      const createdTemplate = { id: '1', ...templateData };
      
      nock(SERVICE_URLS['template-service'])
        .post('/api/templates', templateData)
        .reply(201, createdTemplate);

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/templates')
        .set('Authorization', 'Bearer valid-jwt-token')
        .send(templateData)
        .expect(201);

      expect(response.body).toEqual(createdTemplate);
    });

    it('should proxy template analysis requests', async () => {
      // Arrange
      const analysisResult = {
        searchCriteria: { tags: ['cyberpunk'] },
        confidence: 0.85,
      };
      
      nock(SERVICE_URLS['template-service'])
        .post('/api/templates/search/analyze')
        .reply(200, analysisResult);

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/templates/search/analyze')
        .send({ userInput: 'cyberpunk character' })
        .expect(200);

      expect(response.body).toEqual(analysisResult);
    });
  });

  describe('AI Agent Service Proxy', () => {
    it('should proxy AI agent requests with authentication', async () => {
      // Arrange
      const agentResponse = { analysis: 'completed', result: 'analyzed data' };
      
      nock(SERVICE_URLS['ai-agent-service'])
        .post('/api/ai-agents/analyze')
        .reply(200, agentResponse);

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/ai-agents/analyze')
        .set('Authorization', 'Bearer valid-jwt-token')
        .send({ data: 'test data' })
        .expect(200);

      expect(response.body).toEqual(agentResponse);
    });

    it('should handle AI agent service errors', async () => {
      // Arrange
      nock(SERVICE_URLS['ai-agent-service'])
        .get('/api/ai-agents/status')
        .reply(500, { error: 'Internal server error' });

      // Act & Assert
      const response = await request(app.getHttpServer())
        .get('/ai-agents/status')
        .set('Authorization', 'Bearer valid-jwt-token')
        .expect(500);

      expect(response.body).toEqual({ error: 'Internal server error' });
    });
  });

  describe('Generation Service Proxy', () => {
    it('should proxy generation requests with authentication', async () => {
      // Arrange
      const generationRequest = { templateId: '1', parameters: { style: 'realistic' } };
      const generationResponse = { id: 'gen-1', status: 'queued' };
      
      nock(SERVICE_URLS['generation-service'])
        .post('/api/generations', generationRequest)
        .reply(201, generationResponse);

      // Act & Assert
      const response = await request(app.getHttpServer())
        .post('/generations')
        .set('Authorization', 'Bearer valid-jwt-token')
        .send(generationRequest)
        .expect(201);

      expect(response.body).toEqual(generationResponse);
    });

    it('should proxy generation status requests', async () => {
      // Arrange
      const statusResponse = { id: 'gen-1', status: 'completed', imageUrl: 'https://example.com/image.jpg' };
      
      nock(SERVICE_URLS['generation-service'])
        .get('/api/generations/gen-1/status')
        .reply(200, statusResponse);

      // Act & Assert
      const response = await request(app.getHttpServer())
        .get('/generations/gen-1/status')
        .set('Authorization', 'Bearer valid-jwt-token')
        .expect(200);

      expect(response.body).toEqual(statusResponse);
    });
  });

  describe('Request Headers and Metadata', () => {
    it('should forward authorization headers', async () => {
      // Arrange
      const authToken = 'Bearer test-jwt-token';
      
      nock(SERVICE_URLS['user-service'])
        .get('/api/users/profile')
        .matchHeader('authorization', authToken)
        .reply(200, { id: '1', email: 'test@example.com' });

      // Act & Assert
      await request(app.getHttpServer())
        .get('/users/profile')
        .set('Authorization', authToken)
        .expect(200);
    });

    it('should add gateway-specific headers', async () => {
      // Arrange
      nock(SERVICE_URLS['template-service'])
        .get('/api/templates')
        .matchHeader('x-gateway-forwarded', 'true')
        .matchHeader('x-forwarded-host', /localhost/)
        .reply(200, []);

      // Act & Assert
      await request(app.getHttpServer())
        .get('/templates')
        .expect(200);
    });

    it('should forward query parameters', async () => {
      // Arrange
      nock(SERVICE_URLS['template-service'])
        .get('/api/templates')
        .query({ limit: '10', category: 'art' })
        .reply(200, []);

      // Act & Assert
      await request(app.getHttpServer())
        .get('/templates?limit=10&category=art')
        .expect(200);
    });

    it('should generate request ID for tracking', async () => {
      // Arrange
      nock(SERVICE_URLS['user-service'])
        .get('/api/users/profile')
        .matchHeader('x-request-id', /^[a-z0-9]+$/)
        .reply(200, { id: '1' });

      // Act & Assert
      const response = await request(app.getHttpServer())
        .get('/users/profile')
        .expect(200);

      // The request should have included an x-request-id header
    });
  });

  describe('HTTP Methods Support', () => {
    it('should support GET requests', async () => {
      // Arrange
      nock(SERVICE_URLS['template-service'])
        .get('/api/templates/1')
        .reply(200, { id: '1', title: 'Test Template' });

      // Act & Assert
      await request(app.getHttpServer())
        .get('/templates/1')
        .expect(200);
    });

    it('should support POST requests', async () => {
      // Arrange
      nock(SERVICE_URLS['template-service'])
        .post('/api/templates')
        .reply(201, { id: '1', title: 'New Template' });

      // Act & Assert
      await request(app.getHttpServer())
        .post('/templates')
        .set('Authorization', 'Bearer valid-jwt-token')
        .send({ title: 'New Template' })
        .expect(201);
    });

    it('should support PUT requests', async () => {
      // Arrange
      nock(SERVICE_URLS['template-service'])
        .put('/api/templates/1')
        .reply(200, { id: '1', title: 'Updated Template' });

      // Act & Assert
      await request(app.getHttpServer())
        .put('/templates/1')
        .set('Authorization', 'Bearer valid-jwt-token')
        .send({ title: 'Updated Template' })
        .expect(200);
    });

    it('should support DELETE requests', async () => {
      // Arrange
      nock(SERVICE_URLS['template-service'])
        .delete('/api/templates/1')
        .reply(204);

      // Act & Assert
      await request(app.getHttpServer())
        .delete('/templates/1')
        .set('Authorization', 'Bearer valid-jwt-token')
        .expect(204);
    });

    it('should support PATCH requests', async () => {
      // Arrange
      nock(SERVICE_URLS['template-service'])
        .patch('/api/templates/1')
        .reply(200, { id: '1', title: 'Patched Template' });

      // Act & Assert
      await request(app.getHttpServer())
        .patch('/templates/1')
        .set('Authorization', 'Bearer valid-jwt-token')
        .send({ title: 'Patched Template' })
        .expect(200);
    });
  });

  describe('Error Handling', () => {
    it('should handle service timeouts', async () => {
      // Arrange
      nock(SERVICE_URLS['template-service'])
        .get('/api/templates')
        .delay(35000) // Longer than timeout
        .reply(200, []);

      // Act & Assert
      await request(app.getHttpServer())
        .get('/templates')
        .expect(502); // Bad Gateway due to timeout
    });

    it('should handle malformed JSON in requests', async () => {
      // Act & Assert
      await request(app.getHttpServer())
        .post('/templates')
        .set('Content-Type', 'application/json')
        .send('{"invalid": json}')
        .expect(400);
    });

    it('should handle unknown routes', async () => {
      // Act & Assert
      await request(app.getHttpServer())
        .get('/unknown-service/test')
        .expect(404);
    });

    it('should preserve original error status codes', async () => {
      // Arrange
      const statusCodes = [400, 401, 403, 404, 422, 500, 503];
      
      for (const statusCode of statusCodes) {
        nock(SERVICE_URLS['user-service'])
          .get(`/api/users/error-${statusCode}`)
          .reply(statusCode, { error: `Error ${statusCode}` });

        // Act & Assert
        await request(app.getHttpServer())
          .get(`/users/error-${statusCode}`)
          .expect(statusCode);
      }
    });
  });

  describe('Performance and Concurrency', () => {
    it('should handle multiple concurrent requests', async () => {
      // Arrange
      const numRequests = 10;
      const requests = Array.from({ length: numRequests }, (_, i) => {
        nock(SERVICE_URLS['template-service'])
          .get(`/api/templates/${i}`)
          .reply(200, { id: String(i), title: `Template ${i}` });

        return request(app.getHttpServer())
          .get(`/templates/${i}`)
          .expect(200);
      });

      // Act
      const responses = await Promise.all(requests);

      // Assert
      expect(responses).toHaveLength(numRequests);
      responses.forEach((response, index) => {
        expect(response.body.id).toBe(String(index));
      });
    });

    it('should handle concurrent requests to different services', async () => {
      // Arrange
      nock(SERVICE_URLS['user-service'])
        .get('/api/users/1')
        .reply(200, { id: '1', type: 'user' });

      nock(SERVICE_URLS['template-service'])
        .get('/api/templates/1')
        .reply(200, { id: '1', type: 'template' });

      nock(SERVICE_URLS['ai-agent-service'])
        .get('/api/ai-agents/1')
        .reply(200, { id: '1', type: 'agent' });

      // Act
      const [userResponse, templateResponse, agentResponse] = await Promise.all([
        request(app.getHttpServer()).get('/users/1').expect(200),
        request(app.getHttpServer()).get('/templates/1').expect(200),
        request(app.getHttpServer()).get('/ai-agents/1').set('Authorization', 'Bearer token').expect(200),
      ]);

      // Assert
      expect(userResponse.body.type).toBe('user');
      expect(templateResponse.body.type).toBe('template');
      expect(agentResponse.body.type).toBe('agent');
    });
  });
});