/**
 * @fileoverview 专业Seeder基础抽象类
 * 
 * 提供统一的seeding功能基础实现，包括事务管理、错误处理、性能监控等
 */

import { DataSource, Repository, QueryRunner, EntityTarget, ObjectLiteral } from 'typeorm';
import { ISeeder, ISeederResult, ISeederConfig, IDataFactory } from './interfaces';

/**
 * 专业Seeder基础抽象类
 */
export abstract class BaseSeeder<T extends ObjectLiteral> implements ISeeder<T> {
  protected dataSource!: DataSource;
  protected repository!: Repository<T>;
  protected queryRunner!: QueryRunner;
  protected config!: ISeederConfig;
  protected dataFactory?: IDataFactory<T>;
  
  public abstract readonly entityName: string;
  public abstract readonly dependencies: string[];
  public readonly priority: number = 0;

  constructor(
    protected readonly entityClass: EntityTarget<T>
  ) {}

  /**
 * 初始化seeder
 */
  async initialize(dataSource: DataSource, config: ISeederConfig): Promise<void> {
    this.dataSource = dataSource;
    this.repository = dataSource.getRepository(this.entityClass);
    this.queryRunner = dataSource.createQueryRunner();
    this.config = config;
    
    await this.queryRunner.connect();
    
    // 初始化数据工厂
    this.dataFactory = this.createDataFactory?.();
  }

  /**
   * 执行seeding操作
   */
  async seed(count: number = 50): Promise<ISeederResult<T>> {
    const startTime = Date.now();
    let recordsCreated = 0;
    const errors: string[] = [];
    let data: T[] = [];

    try {
      await this.queryRunner.startTransaction();

      // 检查是否跳过已存在的数据
      if (this.config.skipExisting) {
        const existingCount = await this.repository.count();
        if (existingCount > 0) {
          await this.queryRunner.commitTransaction();
          return this.createResult(recordsCreated, 0, Date.now() - startTime, data, ['Skipped: Data already exists']);
        }
      }

      // 清除现有数据（如果配置要求）
      let recordsCleared = 0;
      if (!this.config.skipExisting) {
        recordsCleared = await this.clearData();
      }

      // 生成种子数据
      data = await this.generateSeedData(count);
      
      // 批量插入数据
      recordsCreated = await this.insertDataInBatches(data);

      // 验证数据（如果配置要求）
      if (this.config.validateData) {
        const validation = await this.validateSeedData(data);
        if (!validation.isValid) {
          errors.push(...validation.issues);
        }
      }

      await this.queryRunner.commitTransaction();
      
      return this.createResult(recordsCreated, recordsCleared, Date.now() - startTime, data, errors);

    } catch (error) {
      await this.queryRunner.rollbackTransaction();
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      errors.push(errorMessage);
      
      return this.createResult(recordsCreated, 0, Date.now() - startTime, data, errors);
    }
  }

  /**
   * 清除数据
   */
  async clear(): Promise<ISeederResult<T>> {
    const startTime = Date.now();
    let recordsCleared = 0;
    const errors: string[] = [];

    try {
      await this.queryRunner.startTransaction();
      recordsCleared = await this.clearData();
      await this.queryRunner.commitTransaction();
      
      return this.createResult(0, recordsCleared, Date.now() - startTime, [], errors);
    } catch (error) {
      await this.queryRunner.rollbackTransaction();
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      errors.push(errorMessage);
      
      return this.createResult(0, 0, Date.now() - startTime, [], errors);
    }
  }

  /**
   * 验证seeded数据
   */
  async validate(): Promise<{ isValid: boolean; issues: string[] }> {
    const issues: string[] = [];
    
    try {
      // 检查基本数据完整性
      const count = await this.repository.count();
      if (count === 0) {
        issues.push(`No ${this.entityName} records found`);
      }

      // 执行自定义验证
      const customValidation = await this.customValidation();
      issues.push(...customValidation);

      return { isValid: issues.length === 0, issues };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Validation error';
      issues.push(errorMessage);
      return { isValid: false, issues };
    }
  }

  /**
   * 清理资源
   */
  async cleanup(): Promise<void> {
    if (this.queryRunner && !this.queryRunner.isReleased) {
      await this.queryRunner.release();
    }
  }

  // ============================================================================
  // 抽象方法 - 子类必须实现
  // ============================================================================

  /**
   * 生成种子数据 - 子类必须实现
   */
  protected abstract generateSeedData(count: number): Promise<T[]>;

  // ============================================================================
  // 可选重写的方法
  // ============================================================================

  /**
   * 创建数据工厂 - 子类可以重写
   */
  protected createDataFactory?(): IDataFactory<T>;

  /**
   * 自定义验证逻辑 - 子类可以重写
   */
  protected async customValidation(): Promise<string[]> {
    return [];
  }

  /**
   * 数据预处理 - 子类可以重写
   */
  protected async preprocessData(data: T[]): Promise<T[]> {
    return data;
  }

  /**
   * 数据后处理 - 子类可以重写
   */
  protected async postprocessData(data: T[]): Promise<void> {
    // 默认不做任何处理
  }

  // ============================================================================
  // 私有辅助方法
  // ============================================================================

  /**
   * 清除现有数据
   */
  private async clearData(): Promise<number> {
    const count = await this.repository.count();
    await this.queryRunner.query(`DELETE FROM ${this.repository.metadata.tableName}`);
    return count;
  }

  /**
   * 批量插入数据
   */
  private async insertDataInBatches(data: T[]): Promise<number> {
    const batchSize = this.config.batchSize;
    let totalInserted = 0;

    // 预处理数据
    const processedData = await this.preprocessData(data);

    for (let i = 0; i < processedData.length; i += batchSize) {
      const batch = processedData.slice(i, i + batchSize);
      const entities = this.repository.create(batch as any[]);
      await this.queryRunner.manager.save(entities);
      totalInserted += batch.length;
    }

    // 后处理数据
    await this.postprocessData(processedData);

    return totalInserted;
  }

  /**
   * 验证种子数据
   */
  private async validateSeedData(data: T[]): Promise<{ isValid: boolean; issues: string[] }> {
    const issues: string[] = [];

    // 在事务中检查数据库中的记录数
    const dbCount = await this.queryRunner.manager.count(this.entityClass);
    if (dbCount !== data.length) {
      issues.push(`Expected ${data.length} records, but found ${dbCount} in database`);
    }

    // 执行自定义验证逻辑
    const customIssues = await this.customValidation();
    issues.push(...customIssues);

    return { isValid: issues.length === 0, issues };
  }

  /**
   * 创建结果对象
   */
  private createResult(
    recordsCreated: number,
    recordsCleared: number,
    executionTime: number,
    data: T[],
    errors: string[] = []
  ): ISeederResult<T> {
    return {
      entityName: this.entityName,
      recordsCreated,
      recordsCleared,
      executionTime,
      data,
      errors: errors.length > 0 ? errors : undefined
    };
  }

  // ============================================================================
  // 实用工具方法
  // ============================================================================

  /**
   * 生成随机数
   */
  protected randomNumber(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  /**
   * 生成随机布尔值
   */
  protected randomBoolean(probability: number = 0.5): boolean {
    return Math.random() < probability;
  }

  /**
   * 随机选择数组元素
   */
  protected randomChoice<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
  }

  /**
   * 生成随机日期
   */
  protected randomDate(start: Date, end: Date): Date {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  }

  /**
   * 生成安全的随机token
   */
  protected generateSecureToken(length: number = 32): string {
    const chars = 'abcdef0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /**
   * 生成UUID
   */
  protected generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /**
   * 基于权重的随机选择
   */
  protected randomWeightedChoice<T>(items: { item: T; weight: number }[]): T {
    const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
    const random = Math.random() * totalWeight;
    
    let currentWeight = 0;
    for (const item of items) {
      currentWeight += item.weight;
      if (random <= currentWeight) {
        return item.item;
      }
    }
    
    // 如果没有选中任何项目，返回第一个
    return items[0].item;
  }
}