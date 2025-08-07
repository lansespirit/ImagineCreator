import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource } from 'typeorm';
import { AppDataSource } from './data-source';

/**
 * Database migration and seeding management service
 */
@Injectable()
export class DatabaseManager {
  private readonly logger = new Logger(DatabaseManager.name);
  
  constructor(
    private readonly configService: ConfigService,
  ) {}

  /**
   * Initialize database with migrations and optional seeding
   */
  async initializeDatabase(options: {
    runMigrations?: boolean;
    runSeeds?: boolean;
    dropSchema?: boolean;
  } = {}): Promise<void> {
    const { runMigrations = true, runSeeds = false, dropSchema = false } = options;

    try {
      this.logger.log('🔄 Initializing database connection...');
      
      if (!AppDataSource.isInitialized) {
        await AppDataSource.initialize();
        this.logger.log('✅ Database connection established');
      }

      if (dropSchema && this.configService.get('NODE_ENV') !== 'production') {
        this.logger.warn('🗑️ Dropping existing schema...');
        await AppDataSource.dropDatabase();
        await AppDataSource.synchronize();
        this.logger.log('✅ Schema dropped and recreated');
      }

      if (runMigrations) {
        this.logger.log('🔄 Running database migrations...');
        const pendingMigrations = await AppDataSource.showMigrations();
        
        if (pendingMigrations) {
          this.logger.log(`📋 Found ${pendingMigrations ? 'pending' : 'no'} migrations to run`);
          await AppDataSource.runMigrations();
          this.logger.log('✅ Database migrations completed');
        } else {
          this.logger.log('✅ Database is up to date');
        }
      }

      if (runSeeds && this.configService.get('ENABLE_SEED_DATA') === 'true') {
        this.logger.log('🌱 Running database seeds...');
        await this.runSeeds();
        this.logger.log('✅ Database seeding completed');
      }

      this.logger.log('🎉 Database initialization completed successfully');

    } catch (error) {
      this.logger.error('❌ Database initialization failed:', error);
      throw error;
    }
  }

  /**
   * Run database migrations
   */
  async runMigrations(): Promise<void> {
    try {
      this.logger.log('🔄 Running database migrations...');
      
      if (!AppDataSource.isInitialized) {
        await AppDataSource.initialize();
      }
      
      await AppDataSource.runMigrations();
      this.logger.log('✅ Migrations completed successfully');
      
    } catch (error) {
      this.logger.error('❌ Migration failed:', error);
      throw error;
    }
  }

  /**
   * Revert last migration
   */
  async revertMigration(): Promise<void> {
    try {
      this.logger.log('🔄 Reverting last migration...');
      
      if (!AppDataSource.isInitialized) {
        await AppDataSource.initialize();
      }
      
      await AppDataSource.undoLastMigration();
      this.logger.log('✅ Migration reverted successfully');
      
    } catch (error) {
      this.logger.error('❌ Migration revert failed:', error);
      throw error;
    }
  }

  /**
   * Show pending migrations
   */
  async showPendingMigrations(): Promise<void> {
    try {
      if (!AppDataSource.isInitialized) {
        await AppDataSource.initialize();
      }
      
      const pendingMigrations = await AppDataSource.showMigrations();
      
      if (pendingMigrations) {
        this.logger.log('📋 Pending migrations found');
      } else {
        this.logger.log('✅ No pending migrations');
      }
      
    } catch (error) {
      this.logger.error('❌ Failed to check migrations:', error);
      throw error;
    }
  }

  /**
   * Run database seeds
   */
  private async runSeeds(): Promise<void> {
    try {
      // This is a placeholder for seeding logic
      // In a real implementation, you would import and run your seeders here
      this.logger.log('🌱 Seeding development data...');
      
      // Example seeding logic would go here
      // await this.developmentSeeder.seed();
      
    } catch (error) {
      this.logger.error('❌ Seeding failed:', error);
      throw error;
    }
  }

  /**
   * Create database backup
   */
  async createBackup(backupName?: string): Promise<string> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFileName = backupName || `backup-${timestamp}.sql`;
    
    try {
      this.logger.log(`💾 Creating database backup: ${backupFileName}`);
      
      // In a production environment, you would use pg_dump or similar tools
      // This is a simplified example
      const dbConfig = {
        host: this.configService.get('DB_HOST'),
        port: this.configService.get('DB_PORT'),
        username: this.configService.get('DB_USERNAME'),
        database: this.configService.get('DB_NAME'),
      };
      
      this.logger.log(`📊 Backup would be created for database: ${dbConfig.database}@${dbConfig.host}:${dbConfig.port}`);
      this.logger.log('✅ Backup creation simulated (implement with pg_dump for production)');
      
      return backupFileName;
      
    } catch (error) {
      this.logger.error('❌ Backup creation failed:', error);
      throw error;
    }
  }

  /**
   * Get database connection status
   */
  async getConnectionStatus(): Promise<{
    connected: boolean;
    database: string;
    host: string;
    port: number;
    migrationsRun: boolean;
  }> {
    try {
      const isConnected = AppDataSource.isInitialized && AppDataSource.isConnected;
      
      let migrationsRun = false;
      if (isConnected) {
        const executedMigrations = await AppDataSource.query(
          'SELECT COUNT(*) as count FROM migrations'
        ).catch(() => [{ count: '0' }]);
        
        migrationsRun = parseInt(executedMigrations[0].count, 10) > 0;
      }
      
      return {
        connected: isConnected,
        database: this.configService.get('DB_NAME'),
        host: this.configService.get('DB_HOST'),
        port: this.configService.get('DB_PORT'),
        migrationsRun,
      };
      
    } catch (error) {
      this.logger.error('❌ Failed to get connection status:', error);
      return {
        connected: false,
        database: this.configService.get('DB_NAME'),
        host: this.configService.get('DB_HOST'),
        port: this.configService.get('DB_PORT'),
        migrationsRun: false,
      };
    }
  }

  /**
   * Close database connection
   */
  async closeConnection(): Promise<void> {
    try {
      if (AppDataSource.isInitialized) {
        await AppDataSource.destroy();
        this.logger.log('✅ Database connection closed');
      }
    } catch (error) {
      this.logger.error('❌ Failed to close database connection:', error);
      throw error;
    }
  }
}