import { Injectable, Logger } from '@nestjs/common';
import { DataSource, QueryRunner } from 'typeorm';
import { InjectDataSource } from '@nestjs/typeorm';

@Injectable()
export class DatabaseService {
  private readonly logger = new Logger(DatabaseService.name);

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Get a query runner for manual transaction management
   */
  createQueryRunner(): QueryRunner {
    return this.dataSource.createQueryRunner();
  }

  /**
   * Execute a transaction with automatic rollback on error
   */
  async transaction<T>(
    operation: (queryRunner: QueryRunner) => Promise<T>,
  ): Promise<T> {
    const queryRunner = this.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const result = await operation(queryRunner);
      await queryRunner.commitTransaction();
      return result;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      this.logger.error('Transaction rolled back due to error:', error);
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  /**
   * Check database connectivity
   */
  async isHealthy(): Promise<boolean> {
    try {
      await this.dataSource.query('SELECT 1');
      return true;
    } catch (error) {
      this.logger.error('Database health check failed:', error);
      return false;
    }
  }

  /**
   * Get connection status information
   */
  getConnectionInfo(): {
    isConnected: boolean;
    database: string;
    host: string;
    port: number;
  } {
    const options = this.dataSource.options as any;
    return {
      isConnected: this.dataSource.isInitialized,
      database: options.database,
      host: options.host,
      port: options.port,
    };
  }

  /**
   * Execute raw SQL query (use with caution)
   */
  async rawQuery<T = any>(
    query: string,
    parameters?: any[],
  ): Promise<T> {
    try {
      return await this.dataSource.query(query, parameters);
    } catch (error) {
      this.logger.error(`Raw query failed: ${query}`, error);
      throw error;
    }
  }
}