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
  createMockUser: () => ({
    id: (global as any).testUtils.generateUuid(),
    email: 'test@example.com',
    username: 'testuser',
  }),
  createMockTemplate: () => ({
    id: (global as any).testUtils.generateUuid(),
    title: 'Test Template',
    description: 'Test Description',
    promptText: 'Test prompt',
    isPublic: true,
    parameters: {},
    modelCompatibility: ['stable_diffusion'],
    usageCount: 0,
    rating: 0,
    price: 0,
    metadata: {},
  }),
  createMockCategory: () => ({
    id: (global as any).testUtils.generateUuid(),
    name: 'Test Category',
    description: 'Test Category Description',
  }),
};

// Mock external dependencies
jest.mock('typeorm', () => ({
  ...jest.requireActual('typeorm'),
  createConnection: jest.fn(),
  getConnection: jest.fn(),
  getRepository: jest.fn(),
}));

// Setup global mocks for NestJS
beforeAll(() => {
  process.env['NODE_ENV'] = 'test';
  process.env['DB_HOST'] = 'localhost';
  process.env['DB_PORT'] = '5442';
  process.env['DB_USERNAME'] = 'test';
  process.env['DB_PASSWORD'] = 'test';
  process.env['DB_DATABASE'] = 'test_db';
  process.env['JWT_SECRET'] = 'test-secret-key';
  process.env['JWT_EXPIRES_IN'] = '1h';
});

afterAll(() => {
  jest.clearAllMocks();
});
