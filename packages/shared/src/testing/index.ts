/**
 * Database Test Manager
 * 
 * Centralized database testing utilities for ImagineCreator services.
 * 
 * Features:
 * - Unified database configuration
 * - Multiple isolation strategies (transaction, truncate, schema)
 * - Automatic resource cleanup
 * - Connection pooling and reuse
 * - Test data seeding utilities
 * 
 * @example
 * ```typescript
 * // Integration Test
 * import { setupIntegrationTest } from '@imagine-creator/shared/testing';
 * 
 * describe('UserService Integration', () => {
 *   let testSetup: any;
 * 
 *   beforeAll(async () => {
 *     testSetup = await setupIntegrationTest('user-service-test');
 *   });
 * 
 *   afterAll(async () => {
 *     await testSetup.cleanup();
 *   });
 * 
 *   it('should create user', async () => {
 *     const userRepo = testSetup.dataSource.getRepository(User);
 *     // Test logic here - automatically isolated
 *   });
 * });
 * ```
 */

export * from './database-test-manager';
export * from './test-utilities';

// Re-export common testing utilities
export { Test, TestingModule } from '@nestjs/testing';
export { DataSource, EntityManager, Repository } from 'typeorm';
export { TypeOrmModule } from '@nestjs/typeorm';