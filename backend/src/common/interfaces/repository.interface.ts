import { DeepPartial, FindManyOptions, FindOneOptions, SelectQueryBuilder, ObjectLiteral } from 'typeorm';

/**
 * Base repository interface defining common CRUD operations
 */
export interface IBaseRepository<T extends ObjectLiteral> {
  /**
   * Create a new entity
   */
  create(entityData: DeepPartial<T>): Promise<T>;

  /**
   * Create multiple entities
   */
  createMany(entitiesData: DeepPartial<T>[]): Promise<T[]>;

  /**
   * Find entity by ID
   */
  findById(id: string): Promise<T | null>;

  /**
   * Find entity by ID or throw error
   */
  findByIdOrFail(id: string): Promise<T>;

  /**
   * Find one entity by criteria
   */
  findOne(options: FindOneOptions<T>): Promise<T | null>;

  /**
   * Find one entity by criteria or throw error
   */
  findOneOrFail(options: FindOneOptions<T>): Promise<T>;

  /**
   * Find multiple entities
   */
  findMany(options?: FindManyOptions<T>): Promise<T[]>;

  /**
   * Find entities with pagination
   */
  findWithPagination(options: FindManyOptions<T> & {
    page: number;
    limit: number;
  }): Promise<{
    data: T[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  }>;

  /**
   * Update entity by ID
   */
  updateById(id: string, updateData: DeepPartial<T>): Promise<T>;

  /**
   * Update multiple entities by criteria
   */
  updateMany(criteria: any, updateData: DeepPartial<T>): Promise<number>;

  /**
   * Soft delete entity by ID
   */
  softDeleteById(id: string): Promise<boolean>;

  /**
   * Hard delete entity by ID
   */
  deleteById(id: string): Promise<boolean>;

  /**
   * Delete multiple entities by criteria
   */
  deleteMany(criteria: any): Promise<number>;

  /**
   * Count entities by criteria
   */
  count(options?: FindManyOptions<T>): Promise<number>;

  /**
   * Check if entity exists by criteria
   */
  exists(criteria: any): Promise<boolean>;

  /**
   * Save entity (create or update)
   */
  save(entity: DeepPartial<T>): Promise<T>;

  /**
   * Save multiple entities
   */
  saveMany(entities: DeepPartial<T>[]): Promise<T[]>;

  /**
   * Execute raw SQL query
   */
  query(sql: string, parameters?: any[]): Promise<any>;

  /**
   * Create query builder for complex queries
   */
  createQueryBuilder(alias?: string): SelectQueryBuilder<T>;

  /**
   * Restore soft deleted entity
   */
  restore(id: string): Promise<boolean>;

  /**
   * Get entity with relations
   */
  findWithRelations(id: string, relations: string[]): Promise<T | null>;
}

/**
 * Pagination interface
 */
export interface IPaginationOptions {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

/**
 * Pagination result interface
 */
export interface IPaginationResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

/**
 * Query filter interface for advanced filtering
 */
export interface IQueryFilter {
  field: string;
  operator: 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'like' | 'ilike' | 'in' | 'not_in' | 'is_null' | 'is_not_null';
  value: any;
}

/**
 * Advanced search options interface
 */
export interface ISearchOptions<T> extends IPaginationOptions {
  filters?: IQueryFilter[];
  search?: {
    fields: (keyof T)[];
    term: string;
  };
  relations?: string[];
}