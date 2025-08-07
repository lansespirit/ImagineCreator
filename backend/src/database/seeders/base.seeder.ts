import { Injectable, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { DATABASE_SCHEMAS } from '../../common/constants/database.constants';

/**
 * Base seeder class providing common functionality for all seeders
 */
@Injectable()
export abstract class BaseSeeder {
  protected readonly logger = new Logger(this.constructor.name);

  constructor(
    @InjectDataSource()
    protected readonly dataSource: DataSource,
  ) {}

  /**
   * Abstract method that must be implemented by concrete seeders
   */
  abstract seed(): Promise<void>;

  /**
   * Check if seeding should run based on environment and existing data
   */
  protected async shouldSeed(): Promise<boolean> {
    const environment = process.env.NODE_ENV;
    const enableSeedData = process.env.ENABLE_SEED_DATA === 'true';

    if (!enableSeedData) {
      this.logger.log('Seeding disabled - ENABLE_SEED_DATA is not true');
      return false;
    }

    if (environment === 'production') {
      this.logger.warn('Seeding in production environment - proceed with caution');
    }

    return true;
  }

  /**
   * Clear existing data from tables (for development/testing)
   */
  protected async clearTable(tableName: string, schema?: string): Promise<void> {
    try {
      const fullTableName = schema ? `"${schema}"."${tableName}"` : `"${tableName}"`;
      await this.dataSource.query(`TRUNCATE TABLE ${fullTableName} RESTART IDENTITY CASCADE`);
      this.logger.debug(`Cleared table: ${fullTableName}`);
    } catch (error) {
      this.logger.warn(`Failed to clear table ${tableName}:`, error.message);
    }
  }

  /**
   * Check if table exists in specified schema
   */
  protected async tableExists(tableName: string, schema = 'public'): Promise<boolean> {
    try {
      const result = await this.dataSource.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = $1 AND table_name = $2
        )
      `, [schema, tableName]);
      
      return result[0].exists;
    } catch (error) {
      this.logger.error(`Error checking table existence: ${error.message}`);
      return false;
    }
  }

  /**
   * Count records in table
   */
  protected async countRecords(tableName: string, schema = 'public'): Promise<number> {
    try {
      const fullTableName = schema ? `"${schema}"."${tableName}"` : `"${tableName}"`;
      const result = await this.dataSource.query(`SELECT COUNT(*) as count FROM ${fullTableName}`);
      return parseInt(result[0].count, 10);
    } catch (error) {
      this.logger.warn(`Failed to count records in ${tableName}:`, error.message);
      return 0;
    }
  }

  /**
   * Execute raw SQL with error handling
   */
  protected async executeQuery(query: string, parameters?: any[]): Promise<any> {
    try {
      const result = await this.dataSource.query(query, parameters);
      return result;
    } catch (error) {
      this.logger.error(`Query execution failed: ${error.message}`);
      this.logger.debug(`Query: ${query}`);
      throw error;
    }
  }

  /**
   * Generate random date within range
   */
  protected generateRandomDate(startDate: Date, endDate: Date): Date {
    const startTime = startDate.getTime();
    const endTime = endDate.getTime();
    const randomTime = Math.random() * (endTime - startTime) + startTime;
    return new Date(randomTime);
  }

  /**
   * Generate random selection from array
   */
  protected getRandomItems<T>(array: T[], count: number): T[] {
    const shuffled = [...array].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  /**
   * Generate random integer within range
   */
  protected getRandomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * Generate random boolean with probability
   */
  protected getRandomBoolean(probability = 0.5): boolean {
    return Math.random() < probability;
  }

  /**
   * Wait for specified milliseconds (useful for rate limiting)
   */
  protected async wait(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Log seeding progress
   */
  protected logProgress(current: number, total: number, operation: string): void {
    if (current % Math.max(1, Math.floor(total / 10)) === 0 || current === total) {
      const percentage = Math.round((current / total) * 100);
      this.logger.log(`${operation}: ${current}/${total} (${percentage}%)`);
    }
  }

  /**
   * Create schema if it doesn't exist
   */
  protected async ensureSchema(schemaName: string): Promise<void> {
    try {
      await this.dataSource.query(`CREATE SCHEMA IF NOT EXISTS "${schemaName}"`);
      this.logger.debug(`Ensured schema exists: ${schemaName}`);
    } catch (error) {
      this.logger.error(`Failed to create schema ${schemaName}:`, error.message);
    }
  }

  /**
   * Set search path for multi-schema operations
   */
  protected async setSearchPath(schemas: string[]): Promise<void> {
    try {
      const searchPath = schemas.map(s => `"${s}"`).join(', ');
      await this.dataSource.query(`SET search_path TO ${searchPath}`);
      this.logger.debug(`Set search path: ${searchPath}`);
    } catch (error) {
      this.logger.error(`Failed to set search path:`, error.message);
    }
  }

  /**
   * Batch insert data with progress logging
   */
  protected async batchInsert<T>(
    data: T[],
    insertFn: (batch: T[]) => Promise<void>,
    batchSize = 100,
    operation = 'Inserting data'
  ): Promise<void> {
    const total = data.length;
    let processed = 0;

    for (let i = 0; i < data.length; i += batchSize) {
      const batch = data.slice(i, i + batchSize);
      await insertFn(batch);
      
      processed += batch.length;
      this.logProgress(processed, total, operation);
      
      // Small delay between batches to prevent overwhelming the database
      if (i + batchSize < data.length) {
        await this.wait(10);
      }
    }
  }
}