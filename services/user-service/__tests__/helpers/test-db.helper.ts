import { DataSource, EntityManager, QueryRunner } from 'typeorm';
import { config } from 'dotenv';
import { resolve } from 'path';
import {
  User,
  Category,
  PromptTemplate,
  PromptEmbedding,
  GenerationTask,
  GeneratedImage,
  UserSession,
} from '@imagine-creator/database';

// Load test environment variables
config({ path: resolve(__dirname, '../../.env.test') });

/**
 * Test Database Helper
 *
 * Provides utilities for managing database connections and transactions during testing.
 * Supports both isolation strategies:
 * 1. Transaction-based isolation (faster, recommended for unit/integration tests)
 * 2. Full cleanup isolation (slower, recommended for E2E tests)
 */
export class TestDatabaseHelper {
  private static instance: TestDatabaseHelper;
  private dataSource: DataSource | null = null;
  private queryRunner: QueryRunner | null = null;
  private isTransactionActive = false;

  private constructor() {}

  /**
   * Get singleton instance
   */
  static getInstance(): TestDatabaseHelper {
    if (!TestDatabaseHelper.instance) {
      TestDatabaseHelper.instance = new TestDatabaseHelper();
    }
    return TestDatabaseHelper.instance;
  }

  /**
   * Initialize database connection
   */
  async initialize(): Promise<DataSource> {
    if (this.dataSource?.isInitialized) {
      return this.dataSource;
    }

    this.dataSource = new DataSource({
      type: 'postgres',
      host: process.env['DB_HOST'] || 'localhost',
      port: parseInt(process.env['DB_PORT'] || '5442', 10),
      username: process.env['DB_USERNAME'] || 'imagine_user',
      password: process.env['DB_PASSWORD'] || 'imagine_pass',
      database: process.env['DB_NAME'] || 'imagine_creator_test',
      entities: [
        User,
        Category,
        PromptTemplate,
        PromptEmbedding,
        GenerationTask,
        GeneratedImage,
        UserSession,
      ],
      synchronize: false, // Don't auto-sync in helper, use setup script
      logging: process.env['LOG_LEVEL'] === 'debug',
      maxQueryExecutionTime: 10000, // 10 seconds timeout for test queries
    });

    await this.dataSource.initialize();
    return this.dataSource;
  }

  /**
   * Start a database transaction for test isolation
   * This is the recommended approach for most tests as it's faster than full cleanup
   */
  async startTransaction(): Promise<EntityManager> {
    if (!this.dataSource?.isInitialized) {
      throw new Error('Database not initialized. Call initialize() first.');
    }

    if (this.isTransactionActive) {
      throw new Error('Transaction already active. Call rollbackTransaction() first.');
    }

    this.queryRunner = this.dataSource.createQueryRunner();
    await this.queryRunner.connect();
    await this.queryRunner.startTransaction();
    this.isTransactionActive = true;

    return this.queryRunner.manager;
  }

  /**
   * Rollback the current transaction
   * This effectively cleans up any changes made during the test
   */
  async rollbackTransaction(): Promise<void> {
    if (!this.queryRunner || !this.isTransactionActive) {
      return;
    }

    try {
      await this.queryRunner.rollbackTransaction();
    } finally {
      await this.queryRunner.release();
      this.queryRunner = null;
      this.isTransactionActive = false;
    }
  }

  /**
   * Get the current entity manager
   * Returns transaction manager if transaction is active, otherwise default manager
   */
  getEntityManager(): EntityManager {
    if (!this.dataSource?.isInitialized) {
      throw new Error('Database not initialized. Call initialize() first.');
    }

    if (this.isTransactionActive && this.queryRunner) {
      return this.queryRunner.manager;
    }

    return this.dataSource.manager;
  }

  /**
   * Get the data source instance
   */
  getDataSource(): DataSource {
    if (!this.dataSource?.isInitialized) {
      throw new Error('Database not initialized. Call initialize() first.');
    }
    return this.dataSource;
  }

  /**
   * Clean all tables (alternative to transaction rollback)
   * Use this for E2E tests where you need a completely clean state
   */
  async cleanAllTables(): Promise<void> {
    if (!this.dataSource?.isInitialized) {
      throw new Error('Database not initialized. Call initialize() first.');
    }

    try {
      // Get all table names
      const tables = await this.dataSource.query(`
        SELECT tablename FROM pg_tables 
        WHERE schemaname = 'public' 
        AND tablename NOT LIKE 'pg_%'
        AND tablename NOT LIKE 'typeorm_%';
      `);

      // Disable foreign key constraints temporarily
      await this.dataSource.query('SET session_replication_role = replica;');

      // Truncate all tables
      for (const table of tables) {
        await this.dataSource.query(`TRUNCATE TABLE "${table.tablename}" CASCADE;`);
      }

      // Re-enable foreign key constraints
      await this.dataSource.query('SET session_replication_role = DEFAULT;');
    } catch (error) {
      console.error('Failed to clean tables:', error);
      throw error;
    }
  }

  /**
   * Create a test user for testing purposes
   */
  async createTestUser(overrides: Partial<User> = {}): Promise<User> {
    const entityManager = this.getEntityManager();

    const testUser = entityManager.create(User, {
      email: `test-${Date.now()}@example.com`,
      password: '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // 'password'
      firstName: 'Test',
      lastName: 'User',
      role: 'user' as any,
      status: 'active' as any,
      emailVerified: true,
      ...overrides,
    });

    return await entityManager.save(testUser);
  }

  /**
   * Create a test category for testing purposes
   */
  async createTestCategory(overrides: Partial<Category> = {}): Promise<Category> {
    const entityManager = this.getEntityManager();

    const testCategory = entityManager.create(Category, {
      name: `Test Category ${Date.now()}`,
      description: 'Test category for integration tests',
      ...overrides,
    });

    return await entityManager.save(testCategory);
  }

  /**
   * Check if database is healthy and responsive
   */
  async healthCheck(): Promise<boolean> {
    try {
      if (!this.dataSource?.isInitialized) {
        return false;
      }

      const result = await this.dataSource.query('SELECT 1 as health');
      return result[0]?.health === 1;
    } catch (error) {
      console.error('Database health check failed:', error);
      return false;
    }
  }

  /**
   * Close database connection
   */
  async close(): Promise<void> {
    if (this.queryRunner) {
      await this.rollbackTransaction();
    }

    if (this.dataSource?.isInitialized) {
      await this.dataSource.destroy();
      this.dataSource = null;
    }
  }

  /**
   * Reset the helper instance (useful for testing the helper itself)
   */
  static reset(): void {
    if (TestDatabaseHelper.instance) {
      TestDatabaseHelper.instance.close();
      TestDatabaseHelper.instance = null as any;
    }
  }
}

// Export singleton instance
export const testDb = TestDatabaseHelper.getInstance();
