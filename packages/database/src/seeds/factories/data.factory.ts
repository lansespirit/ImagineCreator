/**
 * @fileoverview 数据工厂系统
 * 
 * 负责生成各种类型的测试数据，支持自定义和关联数据生成
 */

import { IDataFactory } from '../base/interfaces';

/**
 * 基础数据工厂抽象类
 */
export abstract class BaseDataFactory<T> implements IDataFactory<T> {
  /**
   * 批量创建数据
   */
  create(count: number, overrides: Partial<T> = {}): Partial<T>[] {
    const data: Partial<T>[] = [];
    for (let i = 0; i < count; i++) {
      data.push(this.createOne(overrides));
    }
    return data;
  }

  /**
   * 创建单个数据对象
   */
  abstract createOne(overrides?: Partial<T>): Partial<T>;

  /**
   * 创建带关联关系的数据
   */
  createWithRelations(count: number, relations: Record<string, any[]>): Partial<T>[] {
    return this.create(count).map((item, index) => {
      const relationData: Record<string, any> = {};
      
      // 为每个关联分配数据
      Object.entries(relations).forEach(([key, values]) => {
        if (values.length > 0) {
          relationData[key] = values[index % values.length];
        }
      });

      return { ...item, ...relationData };
    });
  }

  // ============================================================================
  // 实用工具方法
  // ============================================================================

  protected randomNumber(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  protected randomBoolean(probability: number = 0.5): boolean {
    return Math.random() < probability;
  }

  protected randomChoice<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
  }

  protected randomDate(start: Date, end: Date): Date {
    return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
  }

  protected generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /**
   * 生成随机邮箱
   */
  protected generateEmail(name?: string): string {
    const names = name ? [name] : [
      'john', 'jane', 'alex', 'sarah', 'mike', 'lisa', 'david', 'emma',
      'chris', 'anna', 'tom', 'maria', 'kevin', 'laura', 'ryan', 'jenny'
    ];
    const domains = [
      'gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com',
      'company.com', 'example.com', 'test.com'
    ];
    
    const randomName = this.randomChoice(names);
    const randomDomain = this.randomChoice(domains);
    const randomNumber = this.randomNumber(1, 999);
    
    return `${randomName}${randomNumber}@${randomDomain}`;
  }

  /**
   * 生成随机姓名
   */
  protected generateName(): { firstName: string; lastName: string } {
    const firstNames = [
      'James', 'Mary', 'John', 'Patricia', 'Michael', 'Jennifer', 'William', 'Linda',
      'David', 'Elizabeth', 'Richard', 'Barbara', 'Joseph', 'Susan', 'Thomas', 'Jessica',
      'Christopher', 'Sarah', 'Charles', 'Karen', 'Daniel', 'Nancy', 'Matthew', 'Lisa'
    ];
    
    const lastNames = [
      'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
      'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas',
      'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White'
    ];

    return {
      firstName: this.randomChoice(firstNames),
      lastName: this.randomChoice(lastNames)
    };
  }

  /**
   * 生成随机IP地址
   */
  protected generateIPAddress(): string {
    const commonRanges = [
      '192.168.1', '192.168.0', '10.0.0', '172.16.0',
      '8.8.8', '1.1.1', '74.125.224', '172.217.16'
    ];
    
    const range = this.randomChoice(commonRanges);
    const lastOctet = this.randomNumber(1, 254);
    return `${range}.${lastOctet}`;
  }

  /**
   * 生成随机User Agent
   */
  protected generateUserAgent(): string {
    const userAgents = [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:109.0) Gecko/20100101 Firefox/119.0',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
      'Mozilla/5.0 (Linux; Android 14; SM-G998B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Mobile Safari/537.36'
    ];

    return this.randomChoice(userAgents);
  }

  /**
   * 生成安全token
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
   * 基于权重的随机选择
   */
  protected randomWeightedChoice<T>(items: { type?: T; weight: number; item?: T }[]): { type?: T; item?: T } {
    const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
    const random = Math.random() * totalWeight;
    
    let currentWeight = 0;
    for (const item of items) {
      currentWeight += item.weight;
      if (random <= currentWeight) {
        return item;
      }
    }
    
    // 如果没有选中任何项目，返回第一个
    return items[0];
  }
}