import { DataSource, EntityManager, QueryRunner } from 'typeorm';
import { Test, TestingModule } from '@nestjs/testing';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { Logger } from '@nestjs/common';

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
 * Centralized Database Test Manager
 * 
 * Provides a unified interface for database testing across all services.
 * Handles connection management, data isolation, and cleanup automatically.
 * 
 * Features:
 * - Single configuration point for all tests
 * - Multiple isolation strategies
 * - Automatic resource cleanup
 * - Connection pooling and reuse
 * - Schema management
 */
export class DatabaseTestManager {
  private static instance: DatabaseTestManager;
  private readonly logger = new Logger(DatabaseTestManager.name);
  
  // Connection Management
  private dataSource: DataSource | null = null;
  private testingModule: TestingModule | null = null;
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
  async initialize(config: DatabaseTestConfig = {}): Promise<TestingModule> {
    if (this.testingModule) {
      this.logger.debug('Database already initialized, reusing connection');
      return this.testingModule;
    }

    if (this.allEntities.length === 0) {
      throw new Error('No entities provided. Call setEntities() before initialize()');
    }

    const dbConfig = { ...this.defaultConfig, ...config };
    
    try {
      this.logger.debug('Initializing test database connection...');
      
      this.testingModule = await Test.createTestingModule({
        imports: [
          ConfigModule.forRoot({ isGlobal: true }),
          TypeOrmModule.forRoot({
            type: 'postgres',
            ...dbConfig,
            entities: this.allEntities,
            synchronize: true,
            dropSchema: false, // We'll handle schema management manually
            retryAttempts: 3,
            retryDelay: 1000,
          }),
          TypeOrmModule.forFeature(this.allEntities),
        ],
      }).compile();

      this.dataSource = this.testingModule.get(DataSource);
      await this.ensureCleanSchema();
      
      this.logger.debug('Test database initialized successfully');
      return this.testingModule;
      
    } catch (error) {
      this.logger.error('Failed to initialize test database:', error);
      throw new Error(`Database initialization failed: ${error.message}`);
    }
  }

  /**
   * Get NestJS testing module
   */
  getTestingModule(): TestingModule {
    if (!this.testingModule) {
      throw new Error('Database not initialized. Call initialize() first.');
    }
    return this.testingModule;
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
        
        this.logger.debug(`Isolation ended for test: ${testId}`);
      } catch (error) {
        this.logger.error(`Failed to end isolation for test ${testId}:`, error);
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
      for (const [testId, queryRunner] of this.activeTransactions) {
        await this.endIsolation(testId);
      }

      // Close database connection
      if (this.dataSource && this.dataSource.isInitialized) {
        await this.dataSource.destroy();
        this.logger.debug('Database connection closed');
      }

      // Close testing module
      if (this.testingModule) {
        await this.testingModule.close();
        this.logger.debug('Testing module closed');
      }

      // Reset instance
      this.dataSource = null;
      this.testingModule = null;
      DatabaseTestManager.instance = null;
      
    } catch (error) {
      this.logger.error('Error during shutdown:', error);
      throw error;
    }
  }

  /**
   * Seed test data
   */
  async seedTestData<T>(
    entityClass: new () => T, 
    data: Partial<T>[]
  ): Promise<T[]> {
    const repository = this.getDataSource().getRepository(entityClass);
    const entities = repository.create(data as any);
    return repository.save(entities);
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
    this.logger.debug(`Transaction isolation started for test: ${testId}`);
    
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
        await entityManager.query(`TRUNCATE TABLE "${metadata.tableName}" RESTART IDENTITY CASCADE;`);
      }
    } finally {
      // Re-enable foreign key checks
      await entityManager.query('SET session_replication_role = DEFAULT;');
    }
    
    this.logger.debug('All tables truncated');
  }

  private async resetSchema(): Promise<void> {
    await this.getDataSource().dropDatabase();
    await this.getDataSource().synchronize();
    this.logger.debug('Database schema reset');
  }

  private async ensureCleanSchema(): Promise<void> {
    try {
      // Create schema if it doesn't exist
      await this.dataSource.synchronize();
      
      // Verify essential extensions
      await this.dataSource.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
      await this.dataSource.query('CREATE EXTENSION IF NOT EXISTS "vector"');
      
      this.logger.debug('Database schema verified');
    } catch (error) {
      this.logger.warn('Schema setup warning:', error.message);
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
  module: TestingModule;
  dataSource: DataSource;
  entityManager: EntityManager;
  cleanup: () => Promise<void>;
}> {
  const dbManager = DatabaseTestManager.getInstance();
  dbManager.setEntities(entities);
  const module = await dbManager.initialize(config);
  const entityManager = await dbManager.startIsolation(testId, { 
    strategy: 'transaction' 
  });
  
  return {
    module,
    dataSource: dbManager.getDataSource(),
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
  module: TestingModule;
  dataSource: DataSource;
  entityManager: EntityManager;
  cleanup: () => Promise<void>;
}> {
  const dbManager = DatabaseTestManager.getInstance();
  dbManager.setEntities(entities);
  const module = await dbManager.initialize(config);
  const entityManager = await dbManager.startIsolation('e2e', { 
    strategy: 'truncate' 
  });
  
  return {
    module,
    dataSource: dbManager.getDataSource(),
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