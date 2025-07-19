import 'reflect-metadata';
import { config } from 'dotenv';

// Load test environment variables
config({ path: '.env.test' });

// Global test configuration
jest.setTimeout(30000);

// Mock console methods to reduce test output noise
global.console = {
  ...console,
  debug: jest.fn(),
  log: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};

// Global test utilities
(global as any).testUtils = {
  generateUuid: () => Math.random().toString(36).substr(2, 9),
  createMockDate: () => new Date('2024-01-01T00:00:00.000Z'),
  createMockJwtToken: () =>
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ0ZXN0LXVzZXItaWQiLCJlbWFpbCI6InRlc3RAZXhhbXBsZS5jb20iLCJpYXQiOjE2ODQwMDAwMDAsImV4cCI6MTY4NDAwMzYwMH0.test-signature',
  createMockUser: () => ({
    id: (global as any).testUtils.generateUuid(),
    email: 'test@example.com',
    username: 'testuser',
  }),
  createMockRequest: (overrides = {}) => ({
    method: 'GET',
    path: '/test',
    headers: {},
    query: {},
    body: {},
    params: {},
    ...overrides,
  }),
  createMockResponse: () => {
    const res = {
      status: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      setHeader: jest.fn().mockReturnThis(),
      end: jest.fn().mockReturnThis(),
    };
    return res;
  },
};

// Mock external HTTP requests
jest.mock('axios', () => ({
  ...jest.requireActual('axios'),
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  delete: jest.fn(),
  patch: jest.fn(),
  request: jest.fn(),
}));

// Setup global mocks for NestJS Gateway
beforeAll(() => {
  process.env['NODE_ENV'] = 'test';
  process.env['PORT'] = '8090';
  process.env['JWT_SECRET'] = 'test-jwt-secret-key-for-gateway';
  process.env['JWT_EXPIRES_IN'] = '1h';

  // Mock service URLs for testing
  process.env['USER_SERVICE_URL'] = 'http://localhost:8091';
  process.env['TEMPLATE_SERVICE_URL'] = 'http://localhost:8093';
  process.env['AI_AGENT_SERVICE_URL'] = 'http://localhost:8092';
  process.env['GENERATION_SERVICE_URL'] = 'http://localhost:8094';
});

afterAll(() => {
  jest.clearAllMocks();
});

// Global HTTP mocks for services
(global as any).mockServiceResponses = {
  userService: {
    healthy: { status: 'ok', service: 'user-service' },
    users: [{ id: '1', email: 'test@example.com', username: 'testuser' }],
    auth: { token: 'mock-jwt-token', user: { id: '1', email: 'test@example.com' } },
  },
  templateService: {
    healthy: { status: 'ok', service: 'template-service' },
    templates: [{ id: '1', title: 'Test Template', category: 'art' }],
    search: { results: [], total: 0 },
  },
  aiAgentService: {
    healthy: { status: 'ok', service: 'ai-agent-service' },
    agents: [{ id: '1', name: 'Test Agent', type: 'analysis' }],
  },
  generationService: {
    healthy: { status: 'ok', service: 'generation-service' },
    generations: [{ id: '1', status: 'completed', imageUrl: 'test-url' }],
  },
};
