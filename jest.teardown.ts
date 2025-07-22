import { globalTestTeardown } from '@imagine-creator/shared/testing';

/**
 * Global Jest teardown
 * 
 * This ensures all database connections are properly closed
 * when the test suite completes.
 */
export default async function teardown(): Promise<void> {
  // Close all database connections
  await globalTestTeardown();
  
  console.log('🧹 Global test teardown completed');
}