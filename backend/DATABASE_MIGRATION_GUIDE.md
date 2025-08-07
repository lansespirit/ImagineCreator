# Database Migration and Seeding Guide

## Overview

The ImagineCreator backend uses TypeORM for database management with a comprehensive migration and seeding system. The consolidated monolith maintains schema isolation for different service domains while using a single PostgreSQL database.

## Architecture

### Database Structure
```
imagine_creator (database)
├── user_service (schema)          # User management tables
├── template_service (schema)      # Template and content tables  
├── generation_service (schema)    # Image generation tables
├── ai_agent_service (schema)      # AI agent tables
├── analytics_service (schema)     # Analytics tables
├── notification_service (schema) # Notification tables
└── public (schema)                # Shared types and functions
```

### Schema Isolation Benefits
- **Service Independence**: Each domain maintains logical separation
- **Easy Migration**: Preserves microservice boundaries during consolidation
- **Clear Ownership**: Each service owns its schema and tables
- **Scalability**: Can split back to microservices if needed

## Migration System

### Migration Files Structure
```
backend/src/database/migrations/
├── 1723000000000-InitialSchemaSetup.ts      # Schemas, types, functions
├── 1723001000000-CreateUserServiceTables.ts # User management tables
├── 1723002000000-CreateTemplateServiceTables.ts # Template tables
├── 1723003000000-CreateGenerationServiceTables.ts # Generation tables
├── 1723004000000-CreateAIAgentServiceTables.ts # AI agent tables
├── 1723005000000-CreateAnalyticsServiceTables.ts # Analytics tables
└── 1723006000000-CreateNotificationServiceTables.ts # Notification tables
```

### Migration Commands
```bash
# Run all pending migrations
npm run db:migrate

# Check migration status
npm run db:migrate:status

# Revert last migration (development only)
npm run db:migrate:revert

# Initialize database (run migrations + optional seeds)
npm run db:init
npm run db:init:seed  # Include development data
```

### Creating New Migrations
```bash
# Generate migration for new changes
npm run migration:generate -- src/database/migrations/MigrationName

# Create empty migration file
typeorm migration:create src/database/migrations/MigrationName
```

## Seeding System

### Seeder Structure
```
backend/src/database/seeders/
├── base.seeder.ts           # Base seeder with utilities
├── development.seeder.ts    # Development data seeder
├── production.seeder.ts     # Production data seeder (if needed)
└── test.seeder.ts          # Test data seeder
```

### Seeding Commands
```bash
# Run development seeds
npm run db:seed

# Clear development data
npm run db:seed:clear

# Database status
npm run db:status
```

### Development Seeder Features
- **Sample Users**: Admin, premium, and regular users with authentication
- **Template Categories**: Pre-defined categories for content organization
- **Test Data**: Consistent data for development and testing
- **Safety Checks**: Prevents accidental production seeding

## Data Source Configuration

### TypeORM Configuration
The `src/database/data-source.ts` file provides:

```typescript
export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  
  // Multi-schema support
  extra: {
    searchPath: [
      'user_service',
      'template_service', 
      'generation_service',
      'ai_agent_service',
      'analytics_service',
      'notification_service',
      'public'
    ].join(','),
  },
  
  // All consolidated entities
  entities: [/* all entities from @packages/database */],
  migrations: ['src/database/migrations/*.ts'],
});
```

## Environment Configuration

### Required Environment Variables
```env
# Database connection
DB_HOST=localhost
DB_PORT=5442
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=imagine_creator

# Migration settings
DB_SYNCHRONIZE=false  # Always use migrations
DB_MIGRATIONS_RUN=false  # Manual migration control

# Seeding settings
ENABLE_SEED_DATA=true  # Enable in development only
NODE_ENV=development
```

### Production Settings
```env
# Production database
DB_SSL=true
DB_SSL_REJECT_UNAUTHORIZED=true

# Disable dangerous operations
DB_SYNCHRONIZE=false
ENABLE_SEED_DATA=false
```

## Migration Best Practices

### 1. Schema Design
```sql
-- Always create schema first
CREATE SCHEMA IF NOT EXISTS "user_service";

-- Use schema-qualified table names
CREATE TABLE "user_service"."users" (
  "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
  ...
);

-- Create indexes for performance
CREATE INDEX "IDX_users_email" ON "user_service"."users" ("email");
```

### 2. Data Types and Constraints
```sql
-- Use PostgreSQL-specific types
"metadata" jsonb DEFAULT '{}'
"ip_address" inet
"search_vector" tsvector

-- Use enum types in public schema for sharing
"status" public.user_status NOT NULL DEFAULT 'pending'

-- Proper foreign key constraints within schema
CONSTRAINT "FK_user_auth_user_id" 
FOREIGN KEY ("user_id") REFERENCES "user_service"."users"("id") 
ON DELETE CASCADE
```

### 3. Cross-Schema References
```sql
-- NO foreign keys across schemas (microservice independence)
-- Store as UUID strings instead
"created_by" uuid NOT NULL,  -- References user_service.users.id

-- Use application-level integrity checks
-- Document cross-service relationships in comments
```

### 4. Triggers and Functions
```sql
-- Create utility functions in public schema
CREATE OR REPLACE FUNCTION public.trigger_set_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers to maintain updated_at columns
CREATE TRIGGER "trigger_users_updated_at" 
BEFORE UPDATE ON "user_service"."users" 
FOR EACH ROW EXECUTE FUNCTION public.trigger_set_timestamp();
```

## Seeding Best Practices

### 1. Environment Safety
```typescript
async shouldSeed(): Promise<boolean> {
  const environment = process.env.NODE_ENV;
  const enableSeedData = process.env.ENABLE_SEED_DATA === 'true';

  if (!enableSeedData) {
    this.logger.log('Seeding disabled');
    return false;
  }

  if (environment === 'production') {
    this.logger.warn('Seeding in production - proceed with caution');
  }

  return true;
}
```

### 2. Data Dependencies
```typescript
async seed(): Promise<void> {
  // Seed in dependency order
  await this.seedCategories();      // No dependencies
  await this.seedUsers();           // No dependencies  
  await this.seedTemplates();       // Depends on categories and users
  await this.seedGenerationTasks(); // Depends on templates and users
}
```

### 3. Idempotent Operations
```typescript
async seedCategories(): Promise<void> {
  const existingCount = await this.countRecords('categories', 'template_service');
  if (existingCount > 0) {
    this.logger.log(`Categories already exist (${existingCount}), skipping...`);
    return;
  }
  
  // Proceed with seeding
  await this.categoryRepository.save(categories);
}
```

## Database Management CLI

### Available Commands
```bash
# Migration management
npm run db:migrate                 # Run pending migrations
npm run db:migrate:revert         # Revert last migration
npm run db:migrate:status         # Show migration status

# Seeding management  
npm run db:seed                   # Run development seeds
npm run db:seed:clear            # Clear development data

# Database operations
npm run db:init                   # Initialize database
npm run db:init:seed             # Initialize with seeds
npm run db:backup                # Create backup
npm run db:status                # Show connection status
```

### CLI Script Features
- **Environment Protection**: Prevents destructive operations in production
- **Progress Logging**: Detailed operation feedback
- **Error Handling**: Comprehensive error reporting
- **Flexible Options**: Command-line flags for customization

## Troubleshooting

### Common Issues

#### Migration Failures
```bash
# Check current migration status
npm run db:migrate:status

# Check database connection
npm run db:status

# View detailed error logs
NODE_ENV=development npm run db:migrate
```

#### Schema Issues
```bash
# Verify schemas exist
psql -h localhost -p 5442 -U postgres -d imagine_creator
\dn  -- List schemas

# Check search path
SHOW search_path;
```

#### Seeding Problems
```bash
# Ensure environment variables are set
echo $ENABLE_SEED_DATA
echo $NODE_ENV

# Clear and re-seed
npm run db:seed:clear
npm run db:seed
```

### Performance Optimization

#### Index Management
```sql
-- Monitor query performance
EXPLAIN ANALYZE SELECT * FROM "user_service"."users" WHERE email = 'test@example.com';

-- Add indexes for frequently queried columns
CREATE INDEX CONCURRENTLY "IDX_templates_popularity" 
ON "template_service"."templates" ("popularity" DESC, "created_at" DESC);
```

#### Connection Pooling
```typescript
// Configure in database config
extra: {
  connectionLimit: 50,
  acquireTimeout: 60000,
  timeout: 60000,
  reconnect: true,
}
```

## Security Considerations

### 1. Migration Security
- Never include sensitive data in migrations
- Use environment variables for configuration
- Validate input in migration scripts
- Test migrations in non-production first

### 2. Seeding Security
- Disable seeding in production
- Use secure default passwords (hashed)
- Don't expose real user data
- Clear sensitive test data regularly

### 3. Database Security
```sql
-- Create application-specific user
CREATE USER imagine_creator_app WITH PASSWORD 'secure_password';

-- Grant schema-specific permissions
GRANT USAGE ON SCHEMA user_service TO imagine_creator_app;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA user_service TO imagine_creator_app;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA user_service TO imagine_creator_app;
```

This migration and seeding system provides a robust foundation for database management while maintaining the benefits of both monolithic simplicity and microservice-style schema isolation.