import { config } from 'dotenv';
import { resolve } from 'path';
import { testDb } from './helpers/test-db.helper';

// Load test environment variables
config({ path: resolve(__dirname, '..', '.env.test') });

// Suppress console logs during tests unless explicitly needed
if (process.env['NODE_ENV'] === 'test') {
  console.log = jest.fn();
  console.warn = jest.fn();
  console.error = jest.fn();
}

// Global test setup
beforeAll(async () => {
  // Initialize test database connection
  await testDb.initialize();
  
  // Check if database is healthy
  const isHealthy = await testDb.healthCheck();
  if (!isHealthy) {
    throw new Error('Test database is not healthy. Please check your database connection.');
  }
}, 30000); // 30 second timeout for database initialization

// Global test cleanup
afterAll(async () => {
  // Close database connection
  await testDb.close();
}, 10000); // 10 second timeout for cleanup