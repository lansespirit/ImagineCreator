import { DatabaseTestManager, setupIntegrationTest } from './database-test-manager';
import { UserRole, UserStatus } from '../types/enums';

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
  static createUserSessionData(userId: string, overrides: Partial<SessionEntityShape> = {}): Partial<SessionEntityShape> {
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
  async seedUsers<T>(userEntityClass: new () => T, count: number = 3): Promise<T[]> {
    const userData = Array.from({ length: count }, (_, i) => 
      TestDataFactory.createUserData({ 
        email: `user-${i}@test.com`,
        firstName: `User${i}`
      })
    );

    return this.dbManager.seedTestData(userEntityClass, userData);
  }

  /**
   * Seed admin user
   */
  async seedAdminUser<T>(userEntityClass: new () => T): Promise<T> {
    const adminData = TestDataFactory.createUserData({
      email: 'admin@test.com',
      role: UserRole.ADMIN,
      firstName: 'Admin'
    });

    const [admin] = await this.dbManager.seedTestData(userEntityClass, [adminData]);
    return admin;
  }

  /**
   * Seed users with sessions
   */
  async seedUsersWithSessions<TUser, TSession>(
    userEntityClass: new () => TUser,
    sessionEntityClass: new () => TSession,
    userCount: number = 2
  ): Promise<{ users: TUser[], sessions: TSession[] }> {
    const users = await this.seedUsers(userEntityClass, userCount);
    
    const sessionData = users.map((user: any) => 
      TestDataFactory.createUserSessionData(user.id)
    );

    const sessions = await this.dbManager.seedTestData(sessionEntityClass, sessionData);
    
    return { users, sessions };
  }

  /**
   * Clear all test data
   */
  async clearAll(entityClasses: Function[]): Promise<void> {
    // Clear in reverse dependency order
    for (const entityClass of entityClasses.reverse()) {
      await this.dbManager.clearTable(entityClass);
    }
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
  async integration(testSuite: string, entities: Function[]) {
    const testId = `integration-${testSuite}-${Date.now()}`;
    return setupIntegrationTest(testId, entities);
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