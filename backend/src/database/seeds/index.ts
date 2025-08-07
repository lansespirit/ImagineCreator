/**
 * @fileoverview Seeder系统主入口文件
 * 
 * 统一导出seeder系统的所有核心组件，提供简洁的API接口
 */

// 核心接口和类型
export * from './base/interfaces';
export * from './base/base.seeder';

// 工厂组件
export * from './factories/seeder.factory';
export * from './factories/data.factory';
export * from './factories/database.factory';

// 配置管理
export * from './config/seeder.config';

// 核心seeders（只导出已创建的）
export * from './core/user.seeder';
export * from './core/user-auth.seeder';
export * from './core/user-preferences.seeder';
export * from './core/user-session.seeder';
export * from './core/email-verification.seeder';

// 便捷导入
import { SeederFactory } from './factories/seeder.factory';
import { DatabaseManager } from './factories/database.factory';
import { ConfigManager } from './config/seeder.config';

/**
 * Seeder系统主管理类
 * 
 * 提供统一的API来管理整个seeder系统
 */
export class SeederManager {
  private static instance: SeederManager;
  
  private readonly seederFactory: SeederFactory;
  private readonly databaseManager: DatabaseManager;
  private readonly configManager: ConfigManager;

  private constructor() {
    this.seederFactory = SeederFactory.getInstance();
    this.databaseManager = DatabaseManager.getInstance();
    this.configManager = ConfigManager.getInstance();
  }

  /**
   * 获取Seeder管理器单例
   */
  static getInstance(): SeederManager {
    if (!SeederManager.instance) {
      SeederManager.instance = new SeederManager();
    }
    return SeederManager.instance;
  }

  /**
   * 初始化seeder系统
   */
  async initialize(): Promise<void> {
    console.log('🚀 Initializing Seeder System...');
    
    // 显示配置信息
    console.log(this.configManager.getConfigSummary());
    
    // 初始化数据库连接
    const envConfig = this.configManager.getEnvironmentConfig();
    await this.databaseManager.initialize(envConfig);
    
    console.log('✅ Seeder System initialized successfully');
  }

  /**
   * 执行所有seeders
   */
  async seedAll(): Promise<void> {
    console.log('🌱 Starting comprehensive database seeding...');
    
    const seeders = this.seederFactory.createAllSeeders();
    const sortedSeeders = this.seederFactory.sortSeedersByDependencies(seeders);
    
    const config = this.configManager.getConfig();
    const dataSource = this.databaseManager.getDataSource();
    
    // 初始化所有seeders
    for (const seeder of sortedSeeders) {
      await seeder.initialize(dataSource, config);
    }
    
    // 按依赖顺序执行seeding
    for (const seeder of sortedSeeders) {
      console.log(`📍 Seeding ${seeder.entityName}...`);
      const result = await seeder.seed();
      
      if (result.errors && result.errors.length > 0) {
        console.error(`❌ ${seeder.entityName} seeding failed:`, result.errors);
        throw new Error(`Seeding failed for ${seeder.entityName}`);
      }
      
      console.log(`✅ ${seeder.entityName}: ${result.recordsCreated} records created in ${result.executionTime}ms`);
    }
    
    console.log('🎉 All seeding completed successfully!');
  }

  /**
   * 清除所有数据
   */
  async clearAll(): Promise<void> {
    console.log('🗑️ Clearing all seeded data...');
    
    const seeders = this.seederFactory.createAllSeeders();
    const reversedSeeders = seeders.reverse(); // 反向清除
    
    const config = this.configManager.getConfig();
    const dataSource = this.databaseManager.getDataSource();
    
    // 初始化所有seeders
    for (const seeder of reversedSeeders) {
      await seeder.initialize(dataSource, config);
    }
    
    // 反向清除数据
    for (const seeder of reversedSeeders) {
      console.log(`🗑️ Clearing ${seeder.entityName}...`);
      const result = await seeder.clear();
      console.log(`✅ ${seeder.entityName}: ${result.recordsCleared} records cleared`);
    }
    
    console.log('🎉 All data cleared successfully!');
  }

  /**
   * 验证所有数据
   */
  async validateAll(): Promise<boolean> {
    console.log('🧪 Validating all seeded data...');
    
    const seeders = this.seederFactory.createAllSeeders();
    const config = this.configManager.getConfig();
    const dataSource = this.databaseManager.getDataSource();
    
    let allValid = true;
    const validationResults: Array<{ entityName: string; issues: string[] }> = [];
    
    // 初始化并验证所有seeders
    for (const seeder of seeders) {
      await seeder.initialize(dataSource, config);
      const validation = await seeder.validate();
      
      if (!validation.isValid) {
        allValid = false;
        validationResults.push({
          entityName: seeder.entityName,
          issues: validation.issues
        });
      }
    }
    
    if (!allValid) {
      console.error('❌ Data validation failed:');
      validationResults.forEach(result => {
        console.error(`   ${result.entityName}:`, result.issues);
      });
    } else {
      console.log('✅ All data validation passed!');
    }
    
    return allValid;
  }

  /**
   * 清理系统资源
   */
  async cleanup(): Promise<void> {
    console.log('🧹 Cleaning up Seeder System...');
    
    await this.seederFactory.cleanup();
    await this.databaseManager.cleanup();
    
    console.log('✅ Cleanup completed');
  }

  /**
   * 获取系统统计信息
   */
  getStats(): any {
    return {
      seederFactory: this.seederFactory.getStats(),
      config: this.configManager.getConfig()
    };
  }
}