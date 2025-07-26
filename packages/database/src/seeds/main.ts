#!/usr/bin/env node

/**
 * @fileoverview 专业Seeder系统CLI主程序
 * 
 * 提供命令行接口来管理数据库seeding操作，使用现代化的架构设计
 */

import 'reflect-metadata';
import { SeederManager } from './index';
import { SeederFactory } from './factories/seeder.factory';
import { UserSeeder } from './core/user.seeder';
import { UserAuthSeeder } from './core/user-auth.seeder';
import { UserPreferencesSeeder } from './core/user-preferences.seeder';
import { UserSessionSeeder } from './core/user-session.seeder';
import { EmailVerificationSeeder } from './core/email-verification.seeder';

/**
 * CLI命令处理器
 */
class SeederCLI {
  private seederManager: SeederManager;
  private isInitialized = false;

  constructor() {
    this.seederManager = SeederManager.getInstance();
  }

  /**
   * 初始化系统
   */
  private async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      console.log('🚀 Initializing Professional Seeder System...\n');
      
      // 注册所有seeders
      this.registerSeeders();
      
      // 初始化seeder管理器
      await this.seederManager.initialize();
      
      this.isInitialized = true;
      console.log('');
    } catch (error) {
      console.error('❌ Initialization failed:', error);
      throw error;
    }
  }

  /**
   * 注册所有seeders
   */
  private registerSeeders(): void {
    const factory = SeederFactory.getInstance();
    
    // 注册核心seeders（按依赖顺序）
    factory.registerSeeder('User', UserSeeder);
    factory.registerSeeder('UserAuth', UserAuthSeeder);
    factory.registerSeeder('UserPreferences', UserPreferencesSeeder);
    factory.registerSeeder('UserSession', UserSessionSeeder);
    factory.registerSeeder('EmailVerification', EmailVerificationSeeder);
    
    console.log('📝 All user-related seeders registered successfully');
  }

  /**
   * 执行命令
   */
  async executeCommand(args: string[]): Promise<void> {
    const command = args[0] || 'help';
    const flags = args.slice(1);

    try {
      switch (command) {
        case 'seed':
        case 'all':
          await this.handleSeedCommand(flags);
          break;

        case 'clear':
          await this.handleClearCommand(flags);
          break;

        case 'reset':
          await this.handleResetCommand(flags);
          break;

        case 'validate':
          await this.handleValidateCommand();
          break;

        case 'stats':
          await this.handleStatsCommand();
          break;

        case 'test':
          await this.handleTestCommand();
          break;

        case 'help':
        default:
          this.showHelp();
          break;
      }
    } catch (error) {
      console.error(`❌ Command '${command}' failed:`, error);
      process.exit(1);
    } finally {
      if (this.isInitialized) {
        await this.seederManager.cleanup();
      }
    }
  }

  /**
   * 处理seed命令
   */
  private async handleSeedCommand(flags: string[]): Promise<void> {
    await this.initialize();
    
    console.log('🌱 Starting database seeding...\n');
    const startTime = Date.now();
    
    await this.seederManager.seedAll();
    
    const duration = Date.now() - startTime;
    console.log(`\n🎉 Seeding completed in ${duration}ms`);
  }

  /**
   * 处理clear命令
   */
  private async handleClearCommand(flags: string[]): Promise<void> {
    const confirmed = flags.includes('--confirm');
    if (!confirmed) {
      console.log('⚠️  This will delete all seeded data!');
      console.log('   Add --confirm flag to proceed: npm run seed clear --confirm');
      process.exit(1);
    }

    await this.initialize();
    
    console.log('🗑️ Starting data clearing...\n');
    await this.seederManager.clearAll();
    console.log('\n🎉 All data cleared successfully');
  }

  /**
   * 处理reset命令
   */
  private async handleResetCommand(flags: string[]): Promise<void> {
    const confirmed = flags.includes('--confirm');
    if (!confirmed) {
      console.log('⚠️  This will delete all data and reseed the database!');
      console.log('   Add --confirm flag to proceed: npm run seed reset --confirm');
      process.exit(1);
    }

    await this.initialize();
    
    console.log('🔄 Starting database reset...\n');
    
    // 清除数据
    await this.seederManager.clearAll();
    console.log('');
    
    // 重新seeding
    await this.seederManager.seedAll();
    
    console.log('\n🎉 Database reset completed successfully');
  }

  /**
   * 处理validate命令
   */
  private async handleValidateCommand(): Promise<void> {
    await this.initialize();
    
    console.log('🧪 Validating seeded data...\n');
    const isValid = await this.seederManager.validateAll();
    
    if (isValid) {
      console.log('\n✅ All data validation passed!');
    } else {
      console.log('\n❌ Data validation failed!');
      process.exit(1);
    }
  }

  /**
   * 处理stats命令
   */
  private async handleStatsCommand(): Promise<void> {
    await this.initialize();
    
    console.log('📊 System Statistics:\n');
    const stats = this.seederManager.getStats();
    
    console.log('Seeder Factory Stats:');
    console.log(`   Registered Seeders: ${stats.seederFactory.totalRegistered}`);
    console.log(`   Active Instances: ${stats.seederFactory.totalInstances}`);
    console.log(`   Entities: ${stats.seederFactory.registeredEntities.join(', ')}`);
    
    console.log('\nConfiguration:');
    console.log(`   Environment: ${stats.config.environment}`);
    console.log(`   Batch Size: ${stats.config.batchSize}`);
    console.log(`   Validate Data: ${stats.config.validateData}`);
    console.log(`   Skip Existing: ${stats.config.skipExisting}`);
  }

  /**
   * 处理test命令
   */
  private async handleTestCommand(): Promise<void> {
    console.log('🧪 Running comprehensive seeder test...\n');
    
    const testStartTime = Date.now();
    
    try {
      await this.initialize();
      
      // 步骤1: 清除现有数据
      console.log('📝 Step 1: Clearing existing data...');
      await this.seederManager.clearAll();
      
      // 步骤2: 执行seeding
      console.log('\n📝 Step 2: Seeding fresh data...');
      await this.seederManager.seedAll();
      
      // 步骤3: 验证数据
      console.log('\n📝 Step 3: Validating data integrity...');
      const isValid = await this.seederManager.validateAll();
      
      if (!isValid) {
        throw new Error('Data validation failed');
      }
      
      // 步骤4: 显示统计信息
      console.log('\n📝 Step 4: Generating test report...');
      await this.handleStatsCommand();
      
      const testDuration = Date.now() - testStartTime;
      console.log(`\n✅ Seeder test completed successfully in ${testDuration}ms`);
      
    } catch (error) {
      const testDuration = Date.now() - testStartTime;
      console.error(`\n❌ Seeder test failed after ${testDuration}ms:`, error);
      process.exit(1);
    }
  }

  /**
   * 显示帮助信息
   */
  private showHelp(): void {
    console.log(`
🌱 Professional Database Seeder CLI

USAGE:
  npm run seed [COMMAND] [FLAGS]

COMMANDS:
  seed, all           Execute all registered seeders
  clear --confirm     Clear all seeded data (requires confirmation)
  reset --confirm     Clear and reseed all data (requires confirmation)
  validate            Validate data integrity
  stats               Show system statistics
  test                Run comprehensive test (clear + seed + validate)
  help                Show this help message

FLAGS:
  --confirm           Confirm destructive operations

EXAMPLES:
  npm run seed                    # Show help
  npm run seed all                # Run all seeders
  npm run seed clear --confirm    # Clear all data
  npm run seed reset --confirm    # Reset database
  npm run seed validate           # Validate data
  npm run seed test               # Run full test suite
  npm run seed stats              # Show statistics

ENVIRONMENT VARIABLES:
  NODE_ENV                        # Environment (development|test|staging|production)
  DB_HOST                         # Database host (default: localhost)
  DB_PORT                         # Database port (default: 5442)
  DB_USERNAME                     # Database username (default: imagine_user)
  DB_PASSWORD                     # Database password (default: imagine_pass)
  DB_NAME                         # Database name (default: imagine_creator)
  SEEDER_BATCH_SIZE              # Batch size for inserts (default: 100)
  SEEDER_VALIDATE_DATA           # Enable data validation (default: true)
  SEEDER_SKIP_EXISTING           # Skip if data exists (default: false)

For more information, visit: https://github.com/imaginecreator/database
    `);
  }
}

/**
 * 程序入口点
 */
async function main(): Promise<void> {
  const cli = new SeederCLI();
  const args = process.argv.slice(2);
  
  // 处理进程信号
  process.on('SIGINT', () => {
    console.log('\n⚠️ Process interrupted');
    process.exit(0);
  });

  process.on('SIGTERM', () => {
    console.log('\n⚠️ Process terminated');
    process.exit(0);
  });

  try {
    await cli.executeCommand(args);
  } catch (error) {
    console.error('❌ Fatal error:', error);
    process.exit(1);
  }
}

// 执行主程序
if (require.main === module) {
  main();
}