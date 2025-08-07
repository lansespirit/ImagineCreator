import { Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { HealthIndicator, HealthIndicatorResult, HealthCheckError } from '@nestjs/terminus';
import { Logger } from '@nestjs/common';

/**
 * Database health indicator for monitoring PostgreSQL connection and performance
 */
@Injectable()
export class DatabaseHealthIndicator extends HealthIndicator {
  private readonly logger = new Logger(DatabaseHealthIndicator.name);

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {
    super();
  }

  /**
   * Check database health with connection test and query performance
   */
  async isHealthy(key: string): Promise<HealthIndicatorResult> {
    try {
      const startTime = Date.now();
      
      // Test basic connectivity
      await this.dataSource.query('SELECT 1 as health_check');
      
      const responseTime = Date.now() - startTime;
      
      // Check if response time is acceptable (< 1000ms)
      if (responseTime > 1000) {
        this.logger.warn(`Database response time is high: ${responseTime}ms`);
      }
      
      // Get additional database metrics
      const [connectionInfo, schemaInfo] = await Promise.all([
        this.getConnectionInfo(),
        this.getSchemaInfo(),
      ]);
      
      const result = this.getStatus(key, true, {
        responseTime: `${responseTime}ms`,
        status: 'connected',
        ...connectionInfo,
        schemas: schemaInfo,
      });
      
      this.logger.debug(`Database health check passed in ${responseTime}ms`);
      return result;
      
    } catch (error) {
      this.logger.error('Database health check failed:', error);
      throw new HealthCheckError('Database check failed', this.getStatus(key, false));
    }
  }

  /**
   * Get database connection information
   */
  private async getConnectionInfo(): Promise<Record<string, any>> {
    try {
      const result = await this.dataSource.query(`
        SELECT 
          current_database() as database_name,
          version() as version,
          current_user as connected_user,
          inet_server_addr() as server_address,
          inet_server_port() as server_port
      `);
      
      return result[0] || {};
    } catch (error) {
      this.logger.warn('Failed to get database connection info:', error);
      return { error: 'Could not retrieve connection info' };
    }
  }

  /**
   * Get information about available schemas
   */
  private async getSchemaInfo(): Promise<string[]> {
    try {
      const result = await this.dataSource.query(`
        SELECT schema_name 
        FROM information_schema.schemata 
        WHERE schema_name NOT IN ('information_schema', 'pg_catalog', 'pg_toast')
        ORDER BY schema_name
      `);
      
      return result.map(row => row.schema_name);
    } catch (error) {
      this.logger.warn('Failed to get schema info:', error);
      return ['error: could not retrieve schemas'];
    }
  }

  /**
   * Check database performance with sample queries
   */
  async checkPerformance(key: string): Promise<HealthIndicatorResult> {
    try {
      const startTime = Date.now();
      
      // Run a more complex query to test performance
      const result = await this.dataSource.query(`
        SELECT 
          schemaname,
          tablename,
          attname,
          n_distinct,
          most_common_vals
        FROM pg_stats 
        WHERE schemaname NOT IN ('information_schema', 'pg_catalog')
        LIMIT 10
      `);
      
      const queryTime = Date.now() - startTime;
      
      return this.getStatus(key, true, {
        queryTime: `${queryTime}ms`,
        sampleRows: result.length,
        status: 'performance_ok',
      });
      
    } catch (error) {
      this.logger.error('Database performance check failed:', error);
      throw new HealthCheckError('Database performance check failed', this.getStatus(key, false));
    }
  }

  /**
   * Check database schema integrity
   */
  async checkSchemaIntegrity(key: string): Promise<HealthIndicatorResult> {
    try {
      const expectedSchemas = [
        'user_service',
        'template_service', 
        'generation_service',
        'ai_agent_service',
        'analytics_service',
        'notification_service',
        'public'
      ];
      
      const existingSchemas = await this.getSchemaInfo();
      const missingSchemas = expectedSchemas.filter(schema => 
        !existingSchemas.includes(schema)
      );
      
      const isHealthy = missingSchemas.length === 0;
      
      if (!isHealthy) {
        this.logger.warn(`Missing database schemas: ${missingSchemas.join(', ')}`);
      }
      
      return this.getStatus(key, isHealthy, {
        expectedSchemas: expectedSchemas.length,
        existingSchemas: existingSchemas.length,
        missingSchemas: missingSchemas.length > 0 ? missingSchemas : undefined,
        status: isHealthy ? 'schemas_complete' : 'schemas_incomplete',
      });
      
    } catch (error) {
      this.logger.error('Schema integrity check failed:', error);
      throw new HealthCheckError('Schema integrity check failed', this.getStatus(key, false));
    }
  }
}