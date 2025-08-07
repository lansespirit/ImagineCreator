/**
 * Database Module Exports
 * 
 * Centralized export point for all database-related functionality
 */

// Entities
export * from './entities';

// Migrations and Data Source
export { AppDataSource } from './data-source';
export { DatabaseManager } from './database.manager';
export { DatabaseModule } from './database.module';

// Seeders
export { BaseSeeder } from './seeders/base.seeder';
export { DevelopmentSeeder } from './seeders/development.seeder';

// Professional Seeder System (from packages migration)
export * from './seeds/base/interfaces';
export { BaseSeeder as ProfessionalBaseSeeder } from './seeds/base/base.seeder';

// Testing Utilities
export * from './testing';

// Migrations
export type { MigrationInterface, QueryRunner } from 'typeorm';