/**
 * Shared Testing Utilities
 *
 * Generic testing utilities that don't depend on framework-specific libraries.
 * Database-specific testing utilities are provided by individual packages.
 *
 * @example
 * ```typescript
 * // For database testing, import from the database module:
 * import { DatabaseTestManager } from '../../database/testing';
 * 
 * // For generic test utilities:
 * import { TestDataFactory } from '../testing';
 * ```
 */

export * from './test-utilities';

// Note: Services should import testing dependencies from their respective modules:
// - Database testing: '../../database/testing'
// - NestJS testing: '@nestjs/testing'
// - TypeORM testing: 'typeorm'
