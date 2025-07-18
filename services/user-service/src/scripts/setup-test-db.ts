import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { resolve } from 'path';
import { 
  User, 
  Category, 
  PromptTemplate, 
  PromptEmbedding, 
  GenerationTask, 
  GeneratedImage, 
  UserSession
} from '@imagine-creator/database';

// Load test environment variables
config({ path: resolve(__dirname, '../../.env.test') });

/**
 * Test Database Setup Script
 * 
 * This script creates and initializes the test database with proper schema and extensions.
 * It ensures the test database is properly configured with:
 * - pgvector extension for vector operations
 * - All necessary tables based on TypeORM entities
 * - Proper constraints and indexes
 * - Clean state for testing
 */
export class TestDatabaseSetup {
  private dataSource: DataSource;

  constructor() {
    this.dataSource = new DataSource({
      type: 'postgres',
      host: process.env['DB_HOST'] || 'localhost',
      port: parseInt(process.env['DB_PORT'] || '5442', 10),
      username: process.env['DB_USER'] || 'imagine_user',
      password: process.env['DB_PASSWORD'] || 'imagine_pass',
      database: process.env['DB_NAME'] || 'test_db',
      entities: [
        User,
        Category,
        PromptTemplate,
        PromptEmbedding,
        GenerationTask,
        GeneratedImage,
        UserSession,
      ],
      synchronize: true, // Enable synchronize for test database
      logging: process.env['LOG_LEVEL'] === 'debug',
      dropSchema: true, // Drop and recreate schema for clean state
    });
  }

  /**
   * Initialize the test database
   * Drops existing schema and recreates everything fresh
   */
  async initialize(): Promise<void> {
    console.log('🚀 Initializing test database...');
    
    try {
      // Initialize the data source
      await this.dataSource.initialize();
      
      // Enable pgvector extension
      await this.enableExtensions();
      
      // Create database schema (handled by synchronize: true)
      console.log('✅ Database schema synchronized');
      
      // Create indexes for better performance
      await this.createIndexes();
      
      console.log('✅ Test database initialized successfully');
      
    } catch (error) {
      console.error('❌ Failed to initialize test database:', error);
      throw error;
    }
  }

  /**
   * Enable required PostgreSQL extensions
   */
  private async enableExtensions(): Promise<void> {
    console.log('🔧 Enabling PostgreSQL extensions...');
    
    try {
      // Enable pgvector extension for vector operations
      await this.dataSource.query('CREATE EXTENSION IF NOT EXISTS vector;');
      
      // Enable uuid-ossp extension for UUID generation
      await this.dataSource.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');
      
      console.log('✅ Extensions enabled successfully');
    } catch (error) {
      console.error('❌ Failed to enable extensions:', error);
      throw error;
    }
  }

  /**
   * Create performance indexes for test database
   */
  private async createIndexes(): Promise<void> {
    console.log('📊 Creating database indexes...');
    
    try {
      // User table indexes
      await this.dataSource.query(`
        CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
        CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
        CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);
      `);
      
      // Check if embeddings table exists and has vector column
      const hasEmbeddingsTable = await this.dataSource.query(`
        SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = 'prompt_embeddings'
        );
      `);
      
      if (hasEmbeddingsTable[0].exists) {
        // Check if embedding column is actually a vector type
        const columnInfo = await this.dataSource.query(`
          SELECT data_type FROM information_schema.columns 
          WHERE table_schema = 'public' 
          AND table_name = 'prompt_embeddings' 
          AND column_name = 'embedding';
        `);
        
        // Only create vector index if column is actually of vector type
        if (columnInfo[0]?.data_type === 'USER-DEFINED') {
          try {
            await this.dataSource.query(`
              CREATE INDEX IF NOT EXISTS prompt_embeddings_vector_idx ON prompt_embeddings 
              USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
            `);
          } catch (error) {
            console.log('⚠️  Skipping vector index creation - column not vector type');
          }
        } else {
          console.log('⚠️  Skipping vector index creation - embedding column is not vector type');
        }
      }
      
      console.log('✅ Database indexes created successfully');
    } catch (error) {
      console.error('❌ Failed to create indexes:', error);
      throw error;
    }
  }

  /**
   * Clean up test database
   * Truncates all tables to ensure clean state
   */
  async cleanup(): Promise<void> {
    console.log('🧹 Cleaning up test database...');
    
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
      
      console.log('✅ Test database cleaned successfully');
    } catch (error) {
      console.error('❌ Failed to clean test database:', error);
      throw error;
    }
  }

  /**
   * Seed test database with sample data
   */
  async seedTestData(): Promise<void> {
    console.log('🌱 Seeding test database with sample data...');
    
    try {
      // Insert test categories
      await this.dataSource.query(`
        INSERT INTO categories (id, name, description) VALUES 
          ('550e8400-e29b-41d4-a716-446655440001', 'Test Category', 'Test category for integration tests'),
          ('550e8400-e29b-41d4-a716-446655440002', 'Another Category', 'Another test category')
        ON CONFLICT (id) DO NOTHING;
      `);
      
      // Insert test users
      await this.dataSource.query(`
        INSERT INTO users (id, email, password, first_name, last_name, role, status, email_verified) VALUES 
          ('550e8400-e29b-41d4-a716-446655440010', 'test@example.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Test', 'User', 'user', 'active', true),
          ('550e8400-e29b-41d4-a716-446655440011', 'admin@example.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin', 'User', 'admin', 'active', true)
        ON CONFLICT (email) DO NOTHING;
      `);
      
      console.log('✅ Test data seeded successfully');
    } catch (error) {
      console.error('❌ Failed to seed test data:', error);
      throw error;
    }
  }

  /**
   * Close database connection
   */
  async close(): Promise<void> {
    if (this.dataSource.isInitialized) {
      await this.dataSource.destroy();
    }
  }

  /**
   * Get data source instance for testing
   */
  getDataSource(): DataSource {
    return this.dataSource;
  }
}

// Export singleton instance
export const testDatabaseSetup = new TestDatabaseSetup();

// Main execution for standalone script
if (require.main === module) {
  (async () => {
    try {
      await testDatabaseSetup.initialize();
      await testDatabaseSetup.seedTestData();
      console.log('🎉 Test database setup completed successfully!');
      await testDatabaseSetup.close();
      process.exit(0);
    } catch (error) {
      console.error('💥 Test database setup failed:', error);
      process.exit(1);
    }
  })();
}