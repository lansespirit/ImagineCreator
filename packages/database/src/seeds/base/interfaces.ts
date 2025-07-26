/**
 * @fileoverview Seeder系统核心接口定义
 * 
 * 定义专业seeder系统的接口契约和类型定义
 */

import { DataSource, Repository, QueryRunner } from 'typeorm';

/**
 * Seeder执行结果接口
 */
export interface ISeederResult<T = any> {
  entityName: string;
  recordsCreated: number;
  recordsCleared: number;
  executionTime: number;
  data: T[];
  errors?: string[];
}

/**
 * Seeder配置接口
 */
export interface ISeederConfig {
  batchSize: number;
  retries: number;
  timeout: number;
  validateData: boolean;
  skipExisting: boolean;
  environment: 'development' | 'test' | 'staging' | 'production';
}

/**
 * 数据工厂接口
 */
export interface IDataFactory<T> {
  create(count: number, overrides?: Partial<T>): Partial<T>[];
  createOne(overrides?: Partial<T>): Partial<T>;
  createWithRelations(count: number, relations: Record<string, any[]>): Partial<T>[];
}

/**
 * Seeder核心接口
 */
export interface ISeeder<T = any> {
  readonly entityName: string;
  readonly dependencies: string[];
  readonly priority: number;
  
  initialize(dataSource: DataSource, config: ISeederConfig): Promise<void>;
  seed(count?: number): Promise<ISeederResult<T>>;
  clear(): Promise<ISeederResult<T>>;
  validate(): Promise<{ isValid: boolean; issues: string[] }>;
  cleanup(): Promise<void>;
}

/**
 * Seeder工厂接口
 */
export interface ISeederFactory {
  createSeeder<T>(entityName: string): ISeeder<T>;
  registerSeeder<T>(entityName: string, seederClass: new (dataSource: DataSource) => ISeeder<T>): void;
  getRegisteredSeeders(): Map<string, new (dataSource: DataSource) => ISeeder>;
  createAllSeeders(): ISeeder[];
}

/**
 * Seeder编排器接口
 */
export interface ISeederOrchestrator {
  registerSeeder(seeder: ISeeder): void;
  seedAll(config?: Partial<ISeederConfig>): Promise<ISeederResult[]>;
  clearAll(config?: Partial<ISeederConfig>): Promise<ISeederResult[]>;
  seedByDependency(): Promise<ISeederResult[]>;
  validateAll(): Promise<{ isValid: boolean; results: Array<{ entityName: string; issues: string[] }> }>;
}

/**
 * 数据库管理器接口
 */
export interface IDatabaseManager {
  initialize(): Promise<DataSource>;
  createQueryRunner(): Promise<QueryRunner>;
  startTransaction(queryRunner: QueryRunner): Promise<void>;
  commitTransaction(queryRunner: QueryRunner): Promise<void>;
  rollbackTransaction(queryRunner: QueryRunner): Promise<void>;
  cleanup(): Promise<void>;
}

/**
 * Seeder统计信息接口
 */
export interface ISeederStats {
  totalEntities: number;
  totalRecords: number;
  executionTime: number;
  successCount: number;
  errorCount: number;
  entityStats: Record<string, {
    recordsCreated: number;
    executionTime: number;
    status: 'success' | 'error' | 'skipped';
  }>;
}

/**
 * Seeder命令接口
 */
export interface ISeederCommand {
  name: string;
  description: string;
  execute(args: string[]): Promise<void>;
}

/**
 * 数据库配置接口
 */
export interface IDatabaseConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  database: string;
  synchronize: boolean;
  dropSchema: boolean;
  logging: boolean;
  maxConnections: number;
  connectionTimeout: number;
  acquireTimeout: number;
  idleTimeout: number;
}

/**
 * 环境配置接口
 */
export interface IEnvironmentConfig {
  database: IDatabaseConfig;
  seeder: ISeederConfig;
}