import 'reflect-metadata';
import { ConfigModule } from '@nestjs/config';
import { TestingModule, Test } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';

/**
 * Global test setup for ImagineCreator Backend
 * 
 * This file configures the testing environment with:
 * - Database configuration for test isolation
 * - Mock services and utilities
 * - Global test helpers and matchers
 */

// Mock external dependencies that shouldn't be called during testing
jest.mock('nodemailer', () => ({
  createTransport: jest.fn().mockReturnValue({
    sendMail: jest.fn().mockResolvedValue({ messageId: 'test-message-id' }),
    verify: jest.fn().mockResolvedValue(true),
  }),
}));

jest.mock('speakeasy', () => ({
  generateSecret: jest.fn().mockReturnValue({
    ascii: 'test-secret',
    base32: 'TEST32SECRET',
    hex: 'testhex',
    qr_code_ascii: 'test-qr',
    qr_code_hex: 'test-qr-hex',
    qr_code_base32: 'test-qr-base32',
  }),
  totp: jest.fn().mockReturnValue('123456'),
  verify: jest.fn().mockReturnValue({ delta: 0 }),
}));

jest.mock('qrcode', () => ({
  toDataURL: jest.fn().mockResolvedValue('data:image/png;base64,test-qr-code'),
}));

// Set default test timeout
jest.setTimeout(30000);

// Global test database configuration
export const getTestDatabaseConfig = () => ({
  type: 'postgres' as const,
  host: process.env.TEST_DB_HOST || 'localhost',
  port: parseInt(process.env.TEST_DB_PORT) || 5442,
  username: process.env.TEST_DB_USERNAME || 'postgres',
  password: process.env.TEST_DB_PASSWORD || 'password',
  database: process.env.TEST_DB_NAME || 'imagine_creator_test',
  entities: ['src/**/*.entity.ts'],
  synchronize: true, // Only for tests
  dropSchema: true, // Clean slate for each test run
  logging: false,
});

// Helper function to create test database module
export const createTestDatabaseModule = () => {
  return TypeOrmModule.forRoot(getTestDatabaseConfig());
};

// Helper function to create test configuration module
export const createTestConfigModule = () => {
  return ConfigModule.forRoot({
    isGlobal: true,
    envFilePath: '.env.test',
    load: [
      () => ({
        database: getTestDatabaseConfig(),
        jwt: {
          secret: 'test-jwt-secret',
          expiresIn: '1h',
        },
        email: {
          host: 'test-smtp.example.com',
          port: 587,
          secure: false,
          auth: {
            user: 'test@example.com',
            pass: 'test-password',
          },
        },
        storage: {
          provider: 'local',
          local: {
            uploadPath: '/tmp/test-uploads',
          },
        },
      }),
    ],
  });
};

// Global test utilities
export class TestUtils {
  /**
   * Create a mock user object for testing
   */
  static createMockUser(overrides: Partial<any> = {}) {
    return {
      id: 'test-user-id',
      email: 'test@example.com',
      firstName: 'Test',
      lastName: 'User',
      role: 'USER',
      status: 'ACTIVE',
      emailVerified: true,
      createdAt: new Date(),
      updatedAt: new Date(),
      ...overrides,
    };
  }

  /**
   * Create a mock request object for testing
   */
  static createMockRequest(overrides: Partial<any> = {}) {
    return {
      user: this.createMockUser(),
      body: {},
      params: {},
      query: {},
      headers: {},
      ip: '127.0.0.1',
      ...overrides,
    };
  }

  /**
   * Create a mock response object for testing
   */
  static createMockResponse() {
    const res: any = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis(),
      setHeader: jest.fn().mockReturnThis(),
    };
    return res;
  }

  /**
   * Sleep utility for async tests
   */
  static async sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Generate a random test email
   */
  static randomEmail(): string {
    return `test-${Date.now()}-${Math.random().toString(36).substr(2, 9)}@example.com`;
  }

  /**
   * Generate a random test string
   */
  static randomString(length: number = 10): string {
    return Math.random().toString(36).substr(2, length);
  }
}

// Custom Jest matchers
declare global {
  namespace jest {
    interface Matchers<R> {
      toBeValidUUID(): R;
      toBeISODateString(): R;
      toMatchApiResponse(): R;
    }
  }
}

// Add custom matchers
expect.extend({
  toBeValidUUID(received: string) {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const pass = typeof received === 'string' && uuidRegex.test(received);
    
    if (pass) {
      return {
        message: () => `expected ${received} not to be a valid UUID`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be a valid UUID`,
        pass: false,
      };
    }
  },

  toBeISODateString(received: string) {
    const pass = typeof received === 'string' && !isNaN(Date.parse(received));
    
    if (pass) {
      return {
        message: () => `expected ${received} not to be a valid ISO date string`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${received} to be a valid ISO date string`,
        pass: false,
      };
    }
  },

  toMatchApiResponse(received: any) {
    const hasRequiredFields = received && 
      typeof received.success === 'boolean' &&
      received.meta &&
      typeof received.meta.requestId === 'string' &&
      typeof received.meta.timestamp === 'string';
    
    const pass = hasRequiredFields;
    
    if (pass) {
      return {
        message: () => `expected ${JSON.stringify(received)} not to match API response format`,
        pass: true,
      };
    } else {
      return {
        message: () => `expected ${JSON.stringify(received)} to match API response format with success, meta.requestId, and meta.timestamp fields`,
        pass: false,
      };
    }
  },
});

// Global setup hook
beforeAll(async () => {
  // Initialize test environment
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-jwt-secret';
  process.env.DB_HOST = 'localhost';
  process.env.DB_PORT = '5442';
  process.env.DB_USERNAME = 'postgres';
  process.env.DB_PASSWORD = 'password';
  process.env.DB_NAME = 'imagine_creator_test';
});

// Global cleanup hook
afterAll(async () => {
  // Clean up any global resources
  await new Promise(resolve => setTimeout(resolve, 100));
});

// Console log override for cleaner test output
const originalLog = console.log;
const originalError = console.error;
const originalWarn = console.warn;

beforeEach(() => {
  // Suppress logs during tests unless DEBUG is set
  if (!process.env.DEBUG) {
    console.log = jest.fn();
    console.error = jest.fn();
    console.warn = jest.fn();
  }
});

afterEach(() => {
  // Restore original console methods
  if (!process.env.DEBUG) {
    console.log = originalLog;
    console.error = originalError;
    console.warn = originalWarn;
  }
});

export default undefined;