import { DatabaseTestManager, setupIntegrationTest } from './database-test-manager';
import { User, UserSession } from '@imagine-creator/database';
import { UserRole, UserStatus } from '../constants';

/**
 * Test Data Factories
 * 
 * Provides pre-configured test data for common entities
 */
export class TestDataFactory {
  
  /**
   * Create test user data
   */
  static createUserData(overrides: Partial<User> = {}): Partial<User> {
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
  static createUserSessionData(userId: string, overrides: Partial<UserSession> = {}): Partial<UserSession> {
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
  static createUsersWithRoles(): Partial<User>[] {
    return [
      this.createUserData({ 
        email: 'admin@test.com', 
        role: UserRole.ADMIN,
        firstName: 'Admin'
      }),
      this.createUserData({ 
        email: 'user@test.com', 
        role: UserRole.USER,
        firstName: 'Regular'
      }),
      this.createUserData({ 
        email: 'moderator@test.com', 
        role: UserRole.MODERATOR,
        firstName: 'Moderator' 
      }),
    ];
  }
}

/**
 * Test Database Seeder
 * 
 * Utility for seeding test databases with common data patterns
 */
export class TestDatabaseSeeder {
  private dbManager: DatabaseTestManager;

  constructor() {
    this.dbManager = DatabaseTestManager.getInstance();
  }

  /**
   * Seed basic user data
   */
  async seedUsers(count: number = 3): Promise<User[]> {
    const userData = Array.from({ length: count }, (_, i) => 
      TestDataFactory.createUserData({ 
        email: `user-${i}@test.com`,
        firstName: `User${i}`
      })
    );

    return this.dbManager.seedTestData(User, userData);
  }

  /**
   * Seed admin user
   */
  async seedAdminUser(): Promise<User> {
    const adminData = TestDataFactory.createUserData({
      email: 'admin@test.com',
      role: UserRole.ADMIN,
      firstName: 'Admin'
    });

    const [admin] = await this.dbManager.seedTestData(User, [adminData]);
    return admin;
  }

  /**
   * Seed users with sessions
   */
  async seedUsersWithSessions(userCount: number = 2): Promise<{ users: User[], sessions: UserSession[] }> {
    const users = await this.seedUsers(userCount);
    
    const sessionData = users.map(user => 
      TestDataFactory.createUserSessionData(user.id)
    );

    const sessions = await this.dbManager.seedTestData(UserSession, sessionData);
    
    return { users, sessions };
  }

  /**
   * Clear all test data
   */
  async clearAll(): Promise<void> {
    // Clear in dependency order
    await this.dbManager.clearTable(UserSession);
    await this.dbManager.clearTable(User);
    // Add other entities as needed
  }
}

/**
 * Test Assertion Helpers
 * 
 * Common assertions for database testing
 */
export class TestAssertions {
  
  /**
   * Assert user properties
   */
  static assertUserProperties(user: User, expected: Partial<User>): void {
    expect(user.id).toBeDefined();
    expect(user.createdAt).toBeDefined();
    expect(user.updatedAt).toBeDefined();
    
    if (expected.email) expect(user.email).toBe(expected.email);
    if (expected.firstName) expect(user.firstName).toBe(expected.firstName);
    if (expected.lastName) expect(user.lastName).toBe(expected.lastName);
    if (expected.role) expect(user.role).toBe(expected.role);
    if (expected.status) expect(user.status).toBe(expected.status);
  }

  /**
   * Assert database record count
   */
  static async assertRecordCount<T>(
    entityClass: new () => T,
    expectedCount: number,
    dbManager: DatabaseTestManager
  ): Promise<void> {
    const repository = dbManager.getDataSource().getRepository(entityClass);
    const actualCount = await repository.count();
    expect(actualCount).toBe(expectedCount);
  }

  /**
   * Assert record exists with properties
   */
  static async assertRecordExists<T>(
    entityClass: new () => T,
    conditions: Partial<T>,
    dbManager: DatabaseTestManager
  ): Promise<T> {
    const repository = dbManager.getDataSource().getRepository(entityClass);
    const record = await repository.findOne({ where: conditions as any });
    expect(record).toBeDefined();
    return record!;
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
        
        return overrides[key] || defaults[key];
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
   * Setup for integration tests with automatic cleanup
   */
  async integration(testSuite: string) {
    const testId = `integration-${testSuite}-${Date.now()}`;
    return setupIntegrationTest(testId);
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
  seeder: TestDatabaseSeeder,

  /**
   * Test assertions
   */
  assert: TestAssertions,
};