/**
 * @fileoverview Seeder工厂管理系统
 * 
 * 负责创建、注册和管理所有seeders，实现依赖注入和生命周期管理
 */

import { DataSource } from 'typeorm';
import { ISeeder, ISeederFactory, ISeederConfig } from '../base/interfaces';

/**
 * Seeder工厂类
 * 
 * 使用工厂模式管理seeder的创建和注册
 */
export class SeederFactory implements ISeederFactory {
  private static instance: SeederFactory;
  private readonly seederRegistry = new Map<string, new (dataSource: DataSource) => ISeeder>();
  private readonly seederInstances = new Map<string, ISeeder>();

  private constructor() {}

  /**
   * 获取工厂单例实例
   */
  static getInstance(): SeederFactory {
    if (!SeederFactory.instance) {
      SeederFactory.instance = new SeederFactory();
    }
    return SeederFactory.instance;
  }

  /**
   * 注册seeder类
   */
  registerSeeder<T>(
    entityName: string, 
    seederClass: new (dataSource: DataSource) => ISeeder<T>
  ): void {
    if (this.seederRegistry.has(entityName)) {
      throw new Error(`Seeder for entity '${entityName}' is already registered`);
    }
    
    this.seederRegistry.set(entityName, seederClass as any);
    console.log(`✅ Registered seeder for entity: ${entityName}`);
  }

  /**
   * 创建单个seeder实例
   */
  createSeeder<T>(entityName: string): ISeeder<T> {
    const SeederClass = this.seederRegistry.get(entityName);
    if (!SeederClass) {
      throw new Error(`No seeder registered for entity: ${entityName}`);
    }

    // 检查是否已有实例（单例模式）
    if (this.seederInstances.has(entityName)) {
      return this.seederInstances.get(entityName) as ISeeder<T>;
    }

    // 创建新实例（这里需要dataSource，但我们先创建类结构）
    // 实际的dataSource会在initialize时传入
    const seeder = new SeederClass(null as any);
    this.seederInstances.set(entityName, seeder);
    
    return seeder;
  }

  /**
   * 创建所有已注册的seeders
   */
  createAllSeeders(): ISeeder[] {
    const seeders: ISeeder[] = [];
    
    for (const entityName of this.seederRegistry.keys()) {
      seeders.push(this.createSeeder(entityName));
    }

    // 按优先级排序
    return seeders.sort((a, b) => a.priority - b.priority);
  }

  /**
   * 获取所有已注册的seeder类
   */
  getRegisteredSeeders(): Map<string, new (dataSource: DataSource) => ISeeder> {
    return new Map(this.seederRegistry);
  }

  /**
   * 按依赖关系排序seeders
   */
  sortSeedersByDependencies(seeders: ISeeder[]): ISeeder[] {
    const sorted: ISeeder[] = [];
    const visited = new Set<string>();
    const visiting = new Set<string>();

    const visit = (seeder: ISeeder) => {
      if (visiting.has(seeder.entityName)) {
        throw new Error(`Circular dependency detected: ${seeder.entityName}`);
      }
      
      if (visited.has(seeder.entityName)) {
        return;
      }

      visiting.add(seeder.entityName);

      // 处理依赖项
      for (const dependency of seeder.dependencies) {
        const dependentSeeder = seeders.find(s => s.entityName === dependency);
        if (dependentSeeder) {
          visit(dependentSeeder);
        }
      }

      visiting.delete(seeder.entityName);
      visited.add(seeder.entityName);
      sorted.push(seeder);
    };

    for (const seeder of seeders) {
      visit(seeder);
    }

    return sorted;
  }

  /**
   * 清理所有seeder实例
   */
  async cleanup(): Promise<void> {
    for (const seeder of this.seederInstances.values()) {
      await seeder.cleanup();
    }
    this.seederInstances.clear();
  }

  /**
   * 获取seeder统计信息
   */
  getStats(): {
    totalRegistered: number;
    totalInstances: number;
    registeredEntities: string[];
  } {
    return {
      totalRegistered: this.seederRegistry.size,
      totalInstances: this.seederInstances.size,
      registeredEntities: Array.from(this.seederRegistry.keys())
    };
  }
}