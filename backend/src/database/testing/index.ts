/**
 * Database Testing Utilities
 *
 * TypeORM-specific testing utilities for ImagineCreator database package.
 *
 * Features:
 * - Database connection management
 * - Test isolation strategies (transaction, truncate, schema)
 * - Entity manager access
 * - Test data seeding
 *
 * @example
 * ```typescript
 * import { DatabaseTestManager } from '../testing';
 * import { User, UserSession } from '../entities';
 *
 * describe('UserService Integration', () => {
 *   beforeAll(async () => {
 *     const dbManager = DatabaseTestManager.getInstance();
 *     dbManager.setEntities([User, UserSession]);
 *     await dbManager.initialize();
 *   });
 *
 *   beforeEach(async () => {
 *     const dbManager = DatabaseTestManager.getInstance();
 *     await dbManager.startIsolation('test-' + Date.now());
 *   });
 * });
 * ```
 */

export * from './database-test-manager';