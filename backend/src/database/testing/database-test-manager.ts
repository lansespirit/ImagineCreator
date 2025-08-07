import { DataSource, EntityManager, QueryRunner } from 'typeorm';

export interface DatabaseTestConfig {
  host?: string;
  port?: number;
  username?: string;
  password?: string;
  database?: string;
  logging?: boolean;
}

export interface TestIsolationOptions {
  strategy: 'transaction' | 'truncate' | 'schema';
  entities?: Function[];
  preserveData?: boolean;
}

/**
 * Generic Database Connection Manager for Testing
 *
 * Provides basic database connection and transaction management
 * without framework-specific dependencies.
 *
 * Features:
 * - TypeORM connection management
 * - Transaction-based test isolation
 * - Entity management
 * - Schema synchronization
 */
export class DatabaseTestManager {
  private static instance: DatabaseTestManager | null = null;

  // Connection Management
  private dataSource: DataSource | null = null;
  private activeTransactions = new Map<string, QueryRunner>();

  // Configuration
  private readonly defaultConfig: Required<DatabaseTestConfig> = {
    host: 'localhost',
    port: 5442,
    username: 'imagine_user',
    password: 'secure_password',
    database: 'imagine_creator_test',
    logging: false,
  };

  // Entity list will be injected from the service using this manager
  private allEntities: Function[] = [];

  /**
   * Get singleton instance
   */
  public static getInstance(): DatabaseTestManager {
    if (!DatabaseTestManager.instance) {
      DatabaseTestManager.instance = new DatabaseTestManager();
    }
    return DatabaseTestManager.instance;
  }

  /**
   * Set entities for the test manager
   * Must be called before initialize()
   */
  public setEntities(entities: Function[]): void {
    this.allEntities = entities;
  }

  /**
   * Initialize database for testing
   * Call this in global test setup or beforeAll
   */
  async initialize(config: DatabaseTestConfig = {}): Promise<DataSource> {
    if (this.dataSource?.isInitialized) {
      return this.dataSource;
    }

    if (this.allEntities.length === 0) {
      throw new Error('No entities provided. Call setEntities() before initialize()');
    }

    const dbConfig = { ...this.defaultConfig, ...config };

    try {
      this.dataSource = new DataSource({
        type: 'postgres',
        ...dbConfig,
        entities: this.allEntities,
        synchronize: true,
        dropSchema: false,
      });

      await this.dataSource.initialize();
      await this.ensureCleanSchema();

      return this.dataSource;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      throw new Error(`Database initialization failed: ${errorMessage}`);
    }
  }

  /**
   * Get TypeORM DataSource
   */
  getDataSource(): DataSource {
    if (!this.dataSource) {
      throw new Error('Database not initialized. Call initialize() first.');
    }
    return this.dataSource;
  }

  /**
   * Get EntityManager
   */
  getEntityManager(): EntityManager {
    return this.getDataSource().manager;
  }

  /**
   * Start test isolation
   * Call this in beforeEach or at test start
   */
  async startIsolation(
    testId: string,
    options: TestIsolationOptions = { strategy: 'transaction' }
  ): Promise<EntityManager> {
    switch (options.strategy) {
      case 'transaction':
        return this.startTransactionIsolation(testId);

      case 'truncate':
        await this.truncateAllTables(options.entities);
        return this.getEntityManager();

      case 'schema':
        await this.resetSchema();
        return this.getEntityManager();

      default:
        throw new Error(`Unknown isolation strategy: ${options.strategy}`);
    }
  }

  /**
   * End test isolation
   * Call this in afterEach or at test end
   */
  async endIsolation(testId: string): Promise<void> {
    const queryRunner = this.activeTransactions.get(testId);

    if (queryRunner) {
      try {
        if (queryRunner.isTransactionActive) {
          await queryRunner.rollbackTransaction();
        }
        await queryRunner.release();
        this.activeTransactions.delete(testId);
      } catch (error) {
        console.warn(`Failed to end isolation for test ${testId}:`, error);
      }
    }
  }

  /**
   * Clean shutdown
   * Call this in global test teardown or afterAll
   */
  async shutdown(): Promise<void> {
    try {
      // Clean up active transactions
      for (const [testId] of this.activeTransactions) {
        await this.endIsolation(testId);
      }

      // Close database connection
      if (this.dataSource?.isInitialized) {
        await this.dataSource.destroy();
      }

      // Reset instance
      this.dataSource = null;
      DatabaseTestManager.instance = null;
    } catch (error) {
      console.error('Error during shutdown:', error);
      throw error;
    }
  }

  /**
   * Seed test data
   */
  async seedTestData<T>(entityClass: new () => T, data: Partial<T>[]): Promise<T[]> {
    const repository = this.getDataSource().getRepository(entityClass);
    const entities = repository.create(data as any);
    return repository.save(entities as any) as Promise<T[]>;
  }

  /**
   * Clear specific table
   */
  async clearTable(entityClass: Function): Promise<void> {
    const repository = this.getDataSource().getRepository(entityClass);
    await repository.clear();
  }

  // Private methods

  private async startTransactionIsolation(testId: string): Promise<EntityManager> {
    const queryRunner = this.getDataSource().createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    this.activeTransactions.set(testId, queryRunner);

    return queryRunner.manager;
  }

  private async truncateAllTables(entities?: Function[]): Promise<void> {
    const tablesToTruncate = entities || this.allEntities;
    const entityManager = this.getEntityManager();

    // Disable foreign key checks temporarily
    await entityManager.query('SET session_replication_role = replica;');

    try {
      for (const entity of tablesToTruncate) {
        const metadata = this.getDataSource().getMetadata(entity);
        await entityManager.query(
          `TRUNCATE TABLE "${metadata.tableName}" RESTART IDENTITY CASCADE;`
        );
      }
    } finally {
      // Re-enable foreign key checks
      await entityManager.query('SET session_replication_role = DEFAULT;');
    }
  }

  private async resetSchema(): Promise<void> {
    if (!this.dataSource) return;
    await this.dataSource.dropDatabase();
    await this.dataSource.synchronize();
  }

  private async ensureCleanSchema(): Promise<void> {
    if (!this.dataSource) return;
    
    try {
      // Create schema if it doesn't exist
      await this.dataSource.synchronize();

      // Verify essential extensions
      await this.dataSource.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
      await this.dataSource.query('CREATE EXTENSION IF NOT EXISTS "vector"');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.warn('Schema setup warning:', errorMessage);
    }
  }
}

// Convenience functions for common usage patterns

/**
 * Quick setup for integration tests
 */
export async function setupIntegrationTest(
  testId: string,
  entities: Function[],
  config?: DatabaseTestConfig
): Promise<{
  dataSource: DataSource;
  entityManager: EntityManager;
  cleanup: () => Promise<void>;
}> {
  const dbManager = DatabaseTestManager.getInstance();
  dbManager.setEntities(entities);
  const dataSource = await dbManager.initialize(config);
  const entityManager = await dbManager.startIsolation(testId, {
    strategy: 'transaction',
  });

  return {
    dataSource,
    entityManager,
    cleanup: () => dbManager.endIsolation(testId),
  };
}

/**
 * Quick setup for E2E tests
 */
export async function setupE2ETest(
  entities: Function[],
  config?: DatabaseTestConfig
): Promise<{
  dataSource: DataSource;
  entityManager: EntityManager;
  cleanup: () => Promise<void>;
}> {
  const dbManager = DatabaseTestManager.getInstance();
  dbManager.setEntities(entities);
  const dataSource = await dbManager.initialize(config);
  const entityManager = await dbManager.startIsolation('e2e', {
    strategy: 'truncate',
  });

  return {
    dataSource,
    entityManager,
    cleanup: () => dbManager.shutdown(),
  };
}

/**
 * Global test teardown helper
 */
export async function globalTestTeardown(): Promise<void> {
  const dbManager = DatabaseTestManager.getInstance();
  await dbManager.shutdown();
}
