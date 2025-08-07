/**
 * @fileoverview 数据库工厂管理系统
 * 
 * 负责数据库连接、事务管理和环境配置
 */

import { DataSource, QueryRunner } from 'typeorm';
import { IDatabaseManager, IEnvironmentConfig } from '../base/interfaces';
import { DatabaseConfigManager } from '../config/database.config';

/**
 * 数据库管理器
 */
export class DatabaseManager implements IDatabaseManager {
  private static instance: DatabaseManager;
  private dataSource?: DataSource;
  private queryRunners: Set<QueryRunner> = new Set();

  private constructor() {}

  /**
   * 获取数据库管理器单例
   */
  static getInstance(): DatabaseManager {
    if (!DatabaseManager.instance) {
      DatabaseManager.instance = new DatabaseManager();
    }
    return DatabaseManager.instance;
  }

  /**
   * 初始化数据库连接
   */
  async initialize(config?: Partial<IEnvironmentConfig>): Promise<DataSource> {
    if (this.dataSource?.isInitialized) {
      return this.dataSource;
    }

    // 使用统一的数据库配置管理器
    const dbConfigManager = DatabaseConfigManager.getInstance();
    
    // 如果传入了配置，更新配置管理器
    if (config?.database) {
      dbConfigManager.updateDatabaseConfig(config.database);
    }
    
    const dbConfig = dbConfigManager.getTypeORMConfig();
    
    this.dataSource = new DataSource(dbConfig);
    
    try {
      await this.dataSource.initialize();
      console.log('✅ Database connection established successfully');
      
      // 显示配置摘要（开发环境）
      if (process.env.NODE_ENV === 'development') {
        console.log(dbConfigManager.getConfigSummary());
      }
      
      return this.dataSource;
    } catch (error) {
      console.error('❌ Database connection failed:', error);
      throw error;
    }
  }

  /**
   * 获取当前数据源
   */
  getDataSource(): DataSource {
    if (!this.dataSource?.isInitialized) {
      throw new Error('Database not initialized. Call initialize() first.');
    }
    return this.dataSource;
  }

  /**
   * 创建查询运行器
   */
  async createQueryRunner(): Promise<QueryRunner> {
    const queryRunner = this.getDataSource().createQueryRunner();
    await queryRunner.connect();
    this.queryRunners.add(queryRunner);
    return queryRunner;
  }

  /**
   * 开始事务
   */
  async startTransaction(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.startTransaction();
  }

  /**
   * 提交事务
   */
  async commitTransaction(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.commitTransaction();
  }

  /**
   * 回滚事务
   */
  async rollbackTransaction(queryRunner: QueryRunner): Promise<void> {
    if (queryRunner.isTransactionActive) {
      await queryRunner.rollbackTransaction();
    }
  }

  /**
   * 清理资源
   */
  async cleanup(): Promise<void> {
    // 清理所有查询运行器
    for (const queryRunner of this.queryRunners) {
      try {
        if (queryRunner.isTransactionActive) {
          await this.rollbackTransaction(queryRunner);
        }
        if (!queryRunner.isReleased) {
          await queryRunner.release();
        }
      } catch (error) {
        console.warn('Warning: Failed to cleanup query runner:', error);
      }
    }
    this.queryRunners.clear();

    // 关闭数据库连接
    if (this.dataSource?.isInitialized) {
      await this.dataSource.destroy();
      console.log('🔌 Database connection closed');
    }
  }
}