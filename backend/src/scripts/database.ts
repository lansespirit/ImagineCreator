#!/usr/bin/env ts-node

import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from '../app.module';
import { DatabaseManager } from '../database/database.manager';
import { DevelopmentSeeder } from '../database/seeders/development.seeder';

const logger = new Logger('DatabaseScript');

/**
 * Database management CLI script
 * Usage: npm run db:migrate, npm run db:seed, etc.
 */
async function main() {
  const command = process.argv[2];
  const options = process.argv.slice(3);

  if (!command) {
    logger.error('❌ No command specified');
    showUsage();
    process.exit(1);
  }

  let app;
  
  try {
    // Create NestJS application context
    app = await NestFactory.createApplicationContext(AppModule, {
      logger: ['error', 'warn', 'log'],
    });

    const databaseManager = app.get(DatabaseManager);
    const developmentSeeder = app.get(DevelopmentSeeder);

    switch (command) {
      case 'migrate':
        await handleMigrate(databaseManager, options);
        break;
        
      case 'migrate:revert':
        await handleMigrateRevert(databaseManager);
        break;
        
      case 'migrate:status':
        await handleMigrateStatus(databaseManager);
        break;
        
      case 'seed':
        await handleSeed(developmentSeeder, options);
        break;
        
      case 'seed:clear':
        await handleSeedClear(developmentSeeder);
        break;
        
      case 'init':
        await handleInit(databaseManager, options);
        break;
        
      case 'backup':
        await handleBackup(databaseManager, options);
        break;
        
      case 'status':
        await handleStatus(databaseManager);
        break;
        
      default:
        logger.error(`❌ Unknown command: ${command}`);
        showUsage();
        process.exit(1);
    }

    logger.log('✅ Database operation completed successfully');
    process.exit(0);

  } catch (error) {
    logger.error('❌ Database operation failed:', error.message);
    if (process.env.NODE_ENV === 'development') {
      logger.error(error.stack);
    }
    process.exit(1);
  } finally {
    if (app) {
      await app.close();
    }
  }
}

async function handleMigrate(databaseManager: DatabaseManager, options: string[]) {
  const force = options.includes('--force');
  
  if (process.env.NODE_ENV === 'production' && !force) {
    logger.warn('⚠️  Running migrations in production. Use --force flag to confirm.');
    return;
  }
  
  await databaseManager.runMigrations();
}

async function handleMigrateRevert(databaseManager: DatabaseManager) {
  if (process.env.NODE_ENV === 'production') {
    logger.error('❌ Cannot revert migrations in production');
    process.exit(1);
  }
  
  await databaseManager.revertMigration();
}

async function handleMigrateStatus(databaseManager: DatabaseManager) {
  await databaseManager.showPendingMigrations();
}

async function handleSeed(developmentSeeder: DevelopmentSeeder, options: string[]) {
  if (process.env.NODE_ENV === 'production') {
    logger.error('❌ Cannot run development seeds in production');
    process.exit(1);
  }
  
  if (process.env.ENABLE_SEED_DATA !== 'true') {
    logger.error('❌ Seeding is disabled. Set ENABLE_SEED_DATA=true to enable.');
    process.exit(1);
  }
  
  await developmentSeeder.seed();
}

async function handleSeedClear(developmentSeeder: DevelopmentSeeder) {
  if (process.env.NODE_ENV === 'production') {
    logger.error('❌ Cannot clear data in production');
    process.exit(1);
  }
  
  await developmentSeeder.clearDevelopmentData();
}

async function handleInit(databaseManager: DatabaseManager, options: string[]) {
  const dropSchema = options.includes('--drop');
  const runSeeds = options.includes('--seed');
  
  if (dropSchema && process.env.NODE_ENV === 'production') {
    logger.error('❌ Cannot drop schema in production');
    process.exit(1);
  }
  
  await databaseManager.initializeDatabase({
    runMigrations: true,
    runSeeds,
    dropSchema,
  });
}

async function handleBackup(databaseManager: DatabaseManager, options: string[]) {
  const backupName = options.find(opt => opt.startsWith('--name='))?.split('=')[1];
  const filename = await databaseManager.createBackup(backupName);
  logger.log(`💾 Backup created: ${filename}`);
}

async function handleStatus(databaseManager: DatabaseManager) {
  const status = await databaseManager.getConnectionStatus();
  
  logger.log('📊 Database Status:');
  logger.log(`   Connected: ${status.connected ? '✅' : '❌'}`);
  logger.log(`   Database: ${status.database}`);
  logger.log(`   Host: ${status.host}:${status.port}`);
  logger.log(`   Migrations: ${status.migrationsRun ? '✅' : '❌'}`);
}

function showUsage() {
  logger.log(`
📚 Database Management CLI

Usage: npm run db:<command> [options]

Commands:
  migrate              Run pending migrations
  migrate:revert       Revert last migration
  migrate:status       Show migration status
  seed                 Run development seeds
  seed:clear           Clear development data
  init                 Initialize database (migrate + optional seed)
  backup               Create database backup
  status               Show database connection status

Options:
  --force              Force operation in production
  --drop               Drop schema before init
  --seed               Run seeds after init
  --name=<name>        Specify backup name

Examples:
  npm run db:migrate
  npm run db:init --seed
  npm run db:seed
  npm run db:backup --name=before-update
  npm run db:status
  `);
}

// Run the script
if (require.main === module) {
  main();
}