import { DataSource, EntityTarget, Repository, QueryRunner, ObjectLiteral } from 'typeorm';

/**
 * Database connection information
 */
export interface DatabaseConnectionInfo {
  host: string;
  port: number;
  database: string;
  username: string;
  schema?: string;
  ssl?: boolean;
  poolSize?: number;
}

/**
 * Database health status
 */
export interface DatabaseHealth {
  status: 'healthy' | 'unhealthy' | 'degraded';
  connection: boolean;
  latency: number; // in milliseconds
  activeConnections: number;
  maxConnections: number;
  lastChecked: Date;
  error?: string;
}

/**
 * Query execution metadata
 */
export interface QueryMetadata {
  query: string;
  parameters?: any[];
  executionTime: number;
  affectedRows?: number;
  timestamp: Date;
  userId?: string;
  sessionId?: string;
}

/**
 * Database transaction context
 */
export interface TransactionContext {
  queryRunner: QueryRunner;
  startTime: Date;
  operations: QueryMetadata[];
  userId?: string;
  sessionId?: string;
}

/**
 * Repository factory interface
 */
export interface IRepositoryFactory {
  getRepository<Entity extends ObjectLiteral>(
    target: EntityTarget<Entity>,
  ): Repository<Entity>;
  
  getDataSource(): DataSource;
  
  transaction<T>(
    operation: (queryRunner: QueryRunner) => Promise<T>,
  ): Promise<T>;
}

/**
 * Database migration info
 */
export interface MigrationInfo {
  name: string;
  timestamp: number;
  executed: boolean;
  executedAt?: Date;
  schema?: string;
  category?: string;
  description?: string;
}

/**
 * Database seed info
 */
export interface SeedInfo {
  name: string;
  executed: boolean;
  executedAt?: Date;
  schema?: string;
  environment: string[];
  dependencies?: string[];
}

/**
 * Database performance metrics
 */
export interface DatabasePerformanceMetrics {
  slowQueries: QueryMetadata[];
  averageQueryTime: number;
  totalQueries: number;
  connectionPoolUsage: {
    active: number;
    idle: number;
    total: number;
  };
  cacheHitRatio?: number;
  lockWaitTime?: number;
}

/**
 * Schema isolation configuration
 */
export interface SchemaConfig {
  name: string;
  description: string;
  entities: string[];
  migrations: string;
  seeds?: string;
  owner?: string;
}

/**
 * Multi-schema database configuration
 */
export interface MultiSchemaConfig {
  default: string;
  schemas: Record<string, SchemaConfig>;
}
