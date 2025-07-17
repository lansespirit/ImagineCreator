import 'reflect-metadata';
import { config } from 'dotenv';
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../src/app.module';
import * as nock from 'nock';

// Load test environment variables
config({ path: '.env.test' });

let app: INestApplication;
let moduleFixture: TestingModule;

// Global test configuration for E2E
jest.setTimeout(60000);

// Service URLs for mocking
const SERVICE_URLS = {
  'user-service': 'http://localhost:8091',
  'template-service': 'http://localhost:8093',
  'ai-agent-service': 'http://localhost:8092',
  'generation-service': 'http://localhost:8094',
};

// Global setup for E2E tests
beforeAll(async () => {
  // Set test environment
  process.env['NODE_ENV'] = 'test';
  process.env['PORT'] = '8090';
  process.env['JWT_SECRET'] = 'test-jwt-secret-key-for-gateway-e2e';
  process.env['JWT_EXPIRES_IN'] = '1h';

  // Set service URLs
  Object.entries(SERVICE_URLS).forEach(([serviceName, url]) => {
    const envKey = `${serviceName.toUpperCase().replace('-', '_')}_URL`;
    process.env[envKey] = url;
  });

  try {
    moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Make app available globally for tests
    global.testApp = app;
    global.testModule = moduleFixture;
  } catch (error) {
    console.error('Failed to setup E2E test environment:', error);
    throw error;
  }
});

afterAll(async () => {
  // Clean up nock interceptors
  nock.cleanAll();
  
  if (app) {
    await app.close();
  }
  if (moduleFixture) {
    await moduleFixture.close();
  }
});

beforeEach(() => {
  // Clean up nock interceptors before each test
  nock.cleanAll();
});

afterEach(() => {
  // Verify that all nock interceptors were used
  if (!nock.isDone()) {
    console.warn('Not all nock interceptors were used:', nock.pendingMocks());
    nock.cleanAll();
  }
});

// Global test utilities for E2E tests
global.e2eUtils = {
  getApp: () => global.testApp,
  getModule: () => global.testModule,
  
  // Mock service responses
  mockServiceHealth: (serviceName: string, isHealthy = true) => {
    const serviceUrl = SERVICE_URLS[serviceName];
    if (!serviceUrl) {
      throw new Error(`Unknown service: ${serviceName}`);
    }

    const healthResponse = isHealthy 
      ? { status: 'ok', service: serviceName }
      : { status: 'error', service: serviceName };

    return nock(serviceUrl)
      .get('/health')
      .reply(isHealthy ? 200 : 503, healthResponse);
  },

  mockUserService: (endpoint: string, method = 'GET', response: any, statusCode = 200) => {
    const scope = nock(SERVICE_URLS['user-service']);
    
    switch (method.toUpperCase()) {
      case 'GET':
        return scope.get(`/api/users${endpoint}`).reply(statusCode, response);
      case 'POST':
        return scope.post(`/api/users${endpoint}`).reply(statusCode, response);
      case 'PUT':
        return scope.put(`/api/users${endpoint}`).reply(statusCode, response);
      case 'DELETE':
        return scope.delete(`/api/users${endpoint}`).reply(statusCode, response);
      default:
        return scope.intercept(`/api/users${endpoint}`, method).reply(statusCode, response);
    }
  },

  mockTemplateService: (endpoint: string, method = 'GET', response: any, statusCode = 200) => {
    const scope = nock(SERVICE_URLS['template-service']);
    
    switch (method.toUpperCase()) {
      case 'GET':
        return scope.get(`/api/templates${endpoint}`).reply(statusCode, response);
      case 'POST':
        return scope.post(`/api/templates${endpoint}`).reply(statusCode, response);
      case 'PUT':
        return scope.put(`/api/templates${endpoint}`).reply(statusCode, response);
      case 'DELETE':
        return scope.delete(`/api/templates${endpoint}`).reply(statusCode, response);
      default:
        return scope.intercept(`/api/templates${endpoint}`, method).reply(statusCode, response);
    }
  },

  mockAiAgentService: (endpoint: string, method = 'GET', response: any, statusCode = 200) => {
    const scope = nock(SERVICE_URLS['ai-agent-service']);
    
    switch (method.toUpperCase()) {
      case 'GET':
        return scope.get(`/api/ai-agents${endpoint}`).reply(statusCode, response);
      case 'POST':
        return scope.post(`/api/ai-agents${endpoint}`).reply(statusCode, response);
      default:
        return scope.intercept(`/api/ai-agents${endpoint}`, method).reply(statusCode, response);
    }
  },

  mockGenerationService: (endpoint: string, method = 'GET', response: any, statusCode = 200) => {
    const scope = nock(SERVICE_URLS['generation-service']);
    
    switch (method.toUpperCase()) {
      case 'GET':
        return scope.get(`/api/generations${endpoint}`).reply(statusCode, response);
      case 'POST':
        return scope.post(`/api/generations${endpoint}`).reply(statusCode, response);
      default:
        return scope.intercept(`/api/generations${endpoint}`, method).reply(statusCode, response);
    }
  },

  createTestJWT: () => {
    return 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0LXVzZXItaWQiLCJlbWFpbCI6InRlc3RAZXhhbXBsZS5jb20iLCJpYXQiOjE2ODQwMDAwMDAsImV4cCI6OTk5OTk5OTk5OX0.test-signature';
  },

  mockAllServicesHealthy: () => {
    Object.keys(SERVICE_URLS).forEach(serviceName => {
      global.e2eUtils.mockServiceHealth(serviceName, true);
    });
  },

  mockAllServicesUnhealthy: () => {
    Object.keys(SERVICE_URLS).forEach(serviceName => {
      global.e2eUtils.mockServiceHealth(serviceName, false);
    });
  },
};