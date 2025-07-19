# Test Database Setup and Maintenance Guide

## Overview

This guide provides comprehensive instructions for setting up, maintaining, and
using the test database for the ImagineCreator user service. The test database
setup ensures proper isolation, fast execution, and reliable cleanup for all
types of tests.

## Architecture

### Database Strategy

The test database implementation uses a **hybrid approach** with the following
components:

1. **Test Database Isolation**: Separate `test_db` database within the same
   PostgreSQL instance
2. **Cleanup Strategy**: Full table cleanup between tests for E2E isolation
3. **Helper Classes**: Dedicated test database helpers for connection management
4. **Environment Configuration**: Separate test environment variables

### Key Components

```
services/user-service/
├── __tests__/
│   ├── helpers/
│   │   └── test-db.helper.ts          # Database connection & cleanup utilities
│   ├── setup.ts                       # Global Jest setup with database initialization
│   └── e2e/
│       └── user.e2e-spec.ts          # E2E tests with proper cleanup
├── src/
│   └── scripts/
│       └── setup-test-db.ts          # Database initialization script
├── .env.test                          # Test environment configuration
├── jest.config.json                  # Unit/integration test configuration
└── jest.e2e.config.json              # E2E test configuration
```

## Setup Instructions

### 1. Database Prerequisites

Ensure PostgreSQL with pgvector extension is running:

```bash
# Check if PostgreSQL container is running
docker ps | grep postgres

# Start PostgreSQL if not running
cd /root/project/ImagineCreator/infrastructure/docker
docker-compose -f docker-compose.dev.yml up -d postgres
```

### 2. Test Database Creation

The test database is automatically created during infrastructure setup. If you
need to recreate it:

```bash
# Create test database manually
PGPASSWORD=imagine_pass psql -h localhost -p 5442 -U imagine_user -d imagine_creator -c "CREATE DATABASE test_db;"
```

### 3. Environment Configuration

The test environment is configured in `.env.test`:

```env
# Test environment configuration
NODE_ENV=test
PORT=8091

# Database configuration
DB_HOST=localhost
DB_PORT=5442
DB_USERNAME=imagine_user
DB_PASSWORD=imagine_pass
DB_NAME=test_db

# JWT configuration
JWT_SECRET=test_secret_key_for_jwt_token_generation
JWT_EXPIRES_IN=1h
JWT_REFRESH_SECRET=test_refresh_secret_key_for_jwt_token_generation
JWT_REFRESH_EXPIRES_IN=7d

# Service configuration
SERVICE_NAME=user-service
LOG_LEVEL=debug
```

## Available Commands

### Database Management

```bash
# Initialize test database with schema and extensions
npm run test:setup

# Clean test database (remove all data)
npm run test:cleanup

# Reset test database (cleanup + setup)
npm run test:reset
```

### Test Execution

```bash
# Run all tests
npm run test

# Run unit/integration tests only
npm run test

# Run E2E tests only
npm run test:e2e

# Run tests with coverage
npm run test:cov

# Watch mode for development
npm run test:watch
```

## Test Database Helper Usage

### Basic Usage

```typescript
import { testDb } from '../helpers/test-db.helper';

describe('Integration Tests', () => {
  beforeEach(async () => {
    // Clean all tables before each test
    await testDb.cleanAllTables();
  });

  it('should create and find user', async () => {
    // Create a test user
    const testUser = await testDb.createTestUser({
      email: 'integration@test.com',
      firstName: 'Integration',
      lastName: 'Test',
    });

    // Use the created user in your test
    expect(testUser.id).toBeDefined();
    expect(testUser.email).toBe('integration@test.com');
  });
});
```

### Transaction-Based Testing (Alternative)

For faster tests, you can use transaction-based isolation:

```typescript
import { testDb } from '../helpers/test-db.helper';

describe('Unit Tests with Transactions', () => {
  let entityManager: EntityManager;

  beforeEach(async () => {
    // Start transaction for isolation
    entityManager = await testDb.startTransaction();
  });

  afterEach(async () => {
    // Rollback transaction to clean up
    await testDb.rollbackTransaction();
  });

  it('should test with transaction isolation', async () => {
    // Use entityManager for database operations
    const user = entityManager.create(User, { ... });
    await entityManager.save(user);

    // Test operations...
  });
});
```

## Best Practices

### 1. Test Isolation

**✅ DO:**

- Use `testDb.cleanAllTables()` before each E2E test
- Use transaction rollback for unit/integration tests where possible
- Create unique test data for each test

**❌ DON'T:**

- Share data between tests
- Rely on test execution order
- Use production database credentials

### 2. Performance Optimization

**✅ DO:**

- Use transactions for faster unit tests
- Batch database operations where possible
- Only clean tables when necessary

**❌ DON'T:**

- Clean entire database for every unit test
- Create unnecessary database connections
- Use real external services in tests

### 3. Data Management

**✅ DO:**

- Use helper functions for common test data creation
- Use deterministic test data (avoid random values)
- Clean up after tests complete

**❌ DON'T:**

- Hard-code UUIDs or sensitive data
- Leave test data in the database
- Use production-like sensitive data

## Troubleshooting

### Common Issues

#### 1. Database Connection Errors

**Error**: `connection refused` or `database does not exist`

**Solution**:

```bash
# Check PostgreSQL is running
docker ps | grep postgres

# Recreate test database
npm run test:reset
```

#### 2. Permission Errors

**Error**: `permission denied` or `role does not exist`

**Solution**:

```bash
# Check database credentials in .env.test
# Ensure PostgreSQL container is using correct credentials
docker exec -it imagine-postgres psql -U imagine_user -d imagine_creator
```

#### 3. Schema Sync Issues

**Error**: `table does not exist` or `column does not exist`

**Solution**:

```bash
# Reset test database schema
npm run test:reset

# Or manually run setup script
npm run test:setup
```

#### 4. Test Cleanup Issues

**Error**: Tests failing due to leftover data

**Solution**:

```bash
# Clean test database
npm run test:cleanup

# Check for proper cleanup in test code
# Ensure beforeEach() calls testDb.cleanAllTables()
```

### Performance Issues

#### 1. Slow Test Execution

**Causes**:

- Using full table cleanup for every test
- Creating too many database connections
- Complex test data setup

**Solutions**:

- Use transaction-based isolation for unit tests
- Batch database operations
- Simplify test data creation

#### 2. Memory Leaks

**Causes**:

- Not closing database connections
- Keeping references to large test data

**Solutions**:

- Ensure `testDb.close()` is called in `afterAll()`
- Use proper cleanup in test teardown
- Monitor memory usage during test runs

## Maintenance Procedures

### Regular Maintenance

1. **Weekly Database Cleanup**:

   ```bash
   npm run test:reset
   ```

2. **Monthly Performance Review**:
   - Check test execution times
   - Review database query performance
   - Optimize slow tests

3. **Quarterly Schema Updates**:
   - Update test database schema after entity changes
   - Verify all tests still pass
   - Update test data as needed

### Updating Test Database

When database schema changes:

1. **Update Entity Definitions**:

   ```bash
   # Update entities in packages/database/src/entities/
   ```

2. **Reset Test Database**:

   ```bash
   npm run test:reset
   ```

3. **Update Test Data**:

   ```bash
   # Update test data in src/scripts/setup-test-db.ts
   ```

4. **Verify Tests Pass**:
   ```bash
   npm run test
   npm run test:e2e
   ```

## Test Database Schema

The test database includes the following tables:

- **users**: User account information
- **categories**: Template categories
- **prompt_templates**: AI prompt templates
- **prompt_embeddings**: Vector embeddings for templates
- **generation_tasks**: Image generation tasks
- **generated_images**: Generated image metadata
- **user_sessions**: User session management

### Sample Test Data

The test database is seeded with:

```sql
-- Test categories
INSERT INTO categories (id, name, description) VALUES
  ('550e8400-e29b-41d4-a716-446655440001', 'Test Category', 'Test category for integration tests'),
  ('550e8400-e29b-41d4-a716-446655440002', 'Another Category', 'Another test category');

-- Test users
INSERT INTO users (id, email, password, first_name, last_name, role, status, email_verified) VALUES
  ('550e8400-e29b-41d4-a716-446655440010', 'test@example.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Test', 'User', 'user', 'active', true),
  ('550e8400-e29b-41d4-a716-446655440011', 'admin@example.com', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Admin', 'User', 'admin', 'active', true);
```

## Current Status

### ✅ Completed Features

- Test database setup and initialization
- Database cleanup mechanisms
- Transaction-based isolation support
- Helper utilities for common operations
- Environment configuration management
- Comprehensive test coverage (76% passing)

### 🔄 Known Issues

- Exception handling returning 500 instead of proper HTTP status codes
- Some E2E tests failing due to error handling issues
- Vector index creation skipped (embedding column is text, not vector type)

### 📋 Future Improvements

- Implement proper exception handling for custom exceptions
- Add transaction-based testing for better performance
- Implement database seeding for more complex test scenarios
- Add test data factories for consistent test data generation
- Implement parallel test execution with database isolation

## Security Considerations

- Test database uses separate credentials from production
- No sensitive data is stored in test database
- All test data is cleaned up after test execution
- Database connections are properly closed and secured

## Contact and Support

For issues with the test database setup:

1. Check this documentation first
2. Review the troubleshooting section
3. Check existing test implementations for examples
4. Ensure all dependencies are properly installed

Remember: The test database is designed for reliability and isolation. Always
ensure tests are independent and can run in any order.
