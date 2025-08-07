import { UserRole, UserStatus } from '../enums';

// Type-only imports to avoid circular dependencies
interface UserEntityShape {
  id?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: UserRole;
  status?: UserStatus;
  emailVerified?: boolean;
  password?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface SessionEntityShape {
  id?: string;
  userId?: string;
  tokenHash?: string;
  expiresAt?: Date;
  metadata?: Record<string, any>;
}

interface UserSessionEntityShape {
  id?: string;
  userId?: string;
  tokenHash?: string;
  expiresAt?: Date;
  metadata?: Record<string, any>;
}

/**
 * Test Data Factories
 *
 * Provides pre-configured test data for common entities
 */
export class TestDataFactory {
  /**
   * Create test user data
   */
  static createUserData(overrides: Partial<UserEntityShape> = {}): Partial<UserEntityShape> {
    return {
      email: `test-${Date.now()}@example.com`,
      firstName: 'Test',
      lastName: 'User',
      role: UserRole.USER,
      status: UserStatus.ACTIVE,
      emailVerified: true,
      password: 'hashedPassword123',
      ...overrides,
    };
  }

  /**
   * Create test user session data
   */
  static createUserSessionData(
    userId: string,
    overrides: Partial<SessionEntityShape> = {}
  ): Partial<SessionEntityShape> {
    return {
      userId,
      tokenHash: 'test-token-hash',
      expiresAt: new Date(Date.now() + 3600000), // 1 hour from now
      metadata: {},
      ...overrides,
    };
  }

  /**
   * Create multiple users with different roles
   */
  static createUsersWithRoles(): Partial<UserEntityShape>[] {
    return [
      this.createUserData({
        email: 'admin@test.com',
        role: UserRole.ADMIN,
        firstName: 'Admin',
      }),
      this.createUserData({
        email: 'user@test.com',
        role: UserRole.USER,
        firstName: 'Regular',
      }),
      this.createUserData({
        email: 'moderator@test.com',
        role: UserRole.MODERATOR,
        firstName: 'Moderator',
      }),
    ];
  }
}

/**
 * Test Database Seeder (Generic)
 *
 * Utility for creating test data patterns without framework dependencies.
 * For database operations, use DatabaseTestManager from ../database/testing
 */
export class TestDataSeeder {
  /**
   * Create basic user test data
   */
  static createUsers(count: number = 3): UserEntityShape[] {
    return Array.from({ length: count }, (_, i) =>
      TestDataFactory.createUserData({
        email: `user-${i}@test.com`,
        firstName: `User${i}`,
      })
    );
  }

  /**
   * Create admin user test data
   */
  static createAdminUser(): UserEntityShape {
    return TestDataFactory.createUserData({
      email: 'admin@test.com',
      role: UserRole.ADMIN,
      firstName: 'Admin',
    });
  }

  /**
   * Create user session test data
   */
  static createUserSessions(userIds: string[]): UserSessionEntityShape[] {
    return userIds.map(userId => TestDataFactory.createUserSessionData(userId));
  }
}

/**
 * Test Assertion Helpers
 *
 * Common assertions for database testing
 */
export class TestAssertions {
  /**
   * Assert user properties (generic assertion)
   */
  static assertUserProperties(user: UserEntityShape, expected: Partial<UserEntityShape>): void {
    expect(user.id).toBeDefined();
    expect(user.createdAt).toBeDefined();
    expect(user.updatedAt).toBeDefined();

    if (expected.email) expect(user.email).toBe(expected.email);
    if (expected.firstName) expect(user.firstName).toBe(expected.firstName);
    if (expected.lastName) expect(user.lastName).toBe(expected.lastName);
    if (expected.role) expect(user.role).toBe(expected.role);
    if (expected.status) expect(user.status).toBe(expected.status);
  }
}

/**
 * Mock Factories for External Services
 */
export class TestMockFactory {
  /**
   * Create mock JWT service
   */
  static createMockJwtService() {
    return {
      sign: jest.fn().mockReturnValue('mock-jwt-token'),
      verify: jest.fn().mockReturnValue({ sub: 'user-id', email: 'user@test.com' }),
      signAsync: jest.fn().mockResolvedValue('mock-jwt-token'),
      verifyAsync: jest.fn().mockResolvedValue({ sub: 'user-id', email: 'user@test.com' }),
    };
  }

  /**
   * Create mock config service
   */
  static createMockConfigService(overrides: Record<string, any> = {}) {
    return {
      get: jest.fn().mockImplementation((key: string) => {
        const defaults = {
          jwt: {
            secret: 'test-secret',
            expiresIn: '1h',
            refreshSecret: 'test-refresh-secret',
            refreshExpiresIn: '7d',
          },
          database: {
            host: 'localhost',
            port: 5442,
            username: 'imagine_user',
            password: 'secure_password',
            database: 'imagine_creator_test',
          },
        };

        return overrides[key] || (defaults as any)[key];
      }),
    };
  }

  /**
   * Create mock event emitter
   */
  static createMockEventEmitter() {
    return {
      emit: jest.fn(),
      on: jest.fn(),
      once: jest.fn(),
      removeListener: jest.fn(),
      removeAllListeners: jest.fn(),
    };
  }
}

// Global test setup utilities
export const testSetup = {
  /**
   * Setup for integration tests (refer to database package for setup implementation)
   */
  async integration(testSuite: string, entities: Function[]) {
    console.warn('Integration test setup moved to ../database/testing');
    throw new Error('Use DatabaseTestManager from ../database/testing for integration tests');
  },

  /**
   * Setup for unit tests with mocks
   */
  unit: {
    jwtService: TestMockFactory.createMockJwtService,
    configService: TestMockFactory.createMockConfigService,
    eventEmitter: TestMockFactory.createMockEventEmitter,
  },

  /**
   * Common test data
   */
  data: TestDataFactory,

  /**
   * Database seeding utilities
   */
  seeder: TestDataSeeder,

  /**
   * Test assertions
   */
  assert: TestAssertions,
};
