import { 
  Repository, 
  DeepPartial, 
  FindManyOptions, 
  FindOneOptions, 
  SelectQueryBuilder,
  EntityTarget,
  ObjectLiteral,
} from 'typeorm';
import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { 
  IBaseRepository, 
  IPaginationResult, 
  ISearchOptions, 
  IQueryFilter 
} from '../interfaces/repository.interface';

/**
 * Base repository implementation providing common CRUD operations
 */
@Injectable()
export abstract class BaseRepository<T extends ObjectLiteral> implements IBaseRepository<T> {
  protected readonly logger = new Logger(this.constructor.name);
  
  constructor(
    protected readonly repository: Repository<T>,
    protected readonly entityTarget: EntityTarget<T>,
  ) {}

  /**
   * Create a new entity
   */
  async create(entityData: DeepPartial<T>): Promise<T> {
    this.logger.debug(`Creating ${this.entityTarget.name} with data: ${JSON.stringify(entityData)}`);
    
    const entity = this.repository.create(entityData);
    const savedEntity = await this.repository.save(entity);
    
    this.logger.debug(`Created ${this.entityTarget.name} with ID: ${(savedEntity as any).id}`);
    return savedEntity;
  }

  /**
   * Create multiple entities
   */
  async createMany(entitiesData: DeepPartial<T>[]): Promise<T[]> {
    this.logger.debug(`Creating ${entitiesData.length} ${this.entityTarget.name} entities`);
    
    const entities = this.repository.create(entitiesData);
    const savedEntities = await this.repository.save(entities);
    
    this.logger.debug(`Created ${savedEntities.length} ${this.entityTarget.name} entities`);
    return savedEntities;
  }

  /**
   * Find entity by ID
   */
  async findById(id: string): Promise<T | null> {
    this.logger.debug(`Finding ${this.entityTarget.name} by ID: ${id}`);
    
    const entity = await this.repository.findOne({ 
      where: { id } as any 
    });
    
    if (entity) {
      this.logger.debug(`Found ${this.entityTarget.name} with ID: ${id}`);
    } else {
      this.logger.debug(`${this.entityTarget.name} with ID: ${id} not found`);
    }
    
    return entity;
  }

  /**
   * Find entity by ID or throw error
   */
  async findByIdOrFail(id: string): Promise<T> {
    const entity = await this.findById(id);
    
    if (!entity) {
      throw new NotFoundException(`${this.entityTarget.name} with ID ${id} not found`);
    }
    
    return entity;
  }

  /**
   * Find one entity by criteria
   */
  async findOne(options: FindOneOptions<T>): Promise<T | null> {
    this.logger.debug(`Finding one ${this.entityTarget.name} with options: ${JSON.stringify(options)}`);
    
    const entity = await this.repository.findOne(options);
    
    if (entity) {
      this.logger.debug(`Found ${this.entityTarget.name}`);
    } else {
      this.logger.debug(`${this.entityTarget.name} not found`);
    }
    
    return entity;
  }

  /**
   * Find one entity by criteria or throw error
   */
  async findOneOrFail(options: FindOneOptions<T>): Promise<T> {
    const entity = await this.findOne(options);
    
    if (!entity) {
      throw new NotFoundException(`${this.entityTarget.name} not found`);
    }
    
    return entity;
  }

  /**
   * Find multiple entities
   */
  async findMany(options?: FindManyOptions<T>): Promise<T[]> {
    this.logger.debug(`Finding multiple ${this.entityTarget.name} entities`);
    
    const entities = await this.repository.find(options);
    
    this.logger.debug(`Found ${entities.length} ${this.entityTarget.name} entities`);
    return entities;
  }

  /**
   * Find entities with pagination
   */
  async findWithPagination(options: FindManyOptions<T> & {
    page: number;
    limit: number;
  }): Promise<IPaginationResult<T>> {
    const { page, limit, ...findOptions } = options;
    
    this.logger.debug(`Finding ${this.entityTarget.name} entities with pagination: page ${page}, limit ${limit}`);
    
    const skip = (page - 1) * limit;
    const take = limit;
    
    const [data, total] = await this.repository.findAndCount({
      ...findOptions,
      skip,
      take,
    });
    
    const totalPages = Math.ceil(total / limit);
    const hasNext = page < totalPages;
    const hasPrevious = page > 1;
    
    this.logger.debug(`Found ${data.length}/${total} ${this.entityTarget.name} entities`);
    
    return {
      data,
      total,
      page,
      limit,
      totalPages,
      hasNext,
      hasPrevious,
    };
  }

  /**
   * Update entity by ID
   */
  async updateById(id: string, updateData: DeepPartial<T>): Promise<T> {
    this.logger.debug(`Updating ${this.entityTarget.name} with ID: ${id}`);
    
    const entity = await this.findByIdOrFail(id);
    const updatedEntity = this.repository.merge(entity, updateData);
    const savedEntity = await this.repository.save(updatedEntity);
    
    this.logger.debug(`Updated ${this.entityTarget.name} with ID: ${id}`);
    return savedEntity;
  }

  /**
   * Update multiple entities by criteria
   */
  async updateMany(criteria: any, updateData: DeepPartial<T>): Promise<number> {
    this.logger.debug(`Updating multiple ${this.entityTarget.name} entities`);
    
    const result = await this.repository.update(criteria, updateData as any);
    const affected = result.affected || 0;
    
    this.logger.debug(`Updated ${affected} ${this.entityTarget.name} entities`);
    return affected;
  }

  /**
   * Soft delete entity by ID
   */
  async softDeleteById(id: string): Promise<boolean> {
    this.logger.debug(`Soft deleting ${this.entityTarget.name} with ID: ${id}`);
    
    await this.findByIdOrFail(id); // Ensure entity exists
    const result = await this.repository.softDelete(id);
    const success = (result.affected || 0) > 0;
    
    if (success) {
      this.logger.debug(`Soft deleted ${this.entityTarget.name} with ID: ${id}`);
    }
    
    return success;
  }

  /**
   * Hard delete entity by ID
   */
  async deleteById(id: string): Promise<boolean> {
    this.logger.debug(`Hard deleting ${this.entityTarget.name} with ID: ${id}`);
    
    await this.findByIdOrFail(id); // Ensure entity exists
    const result = await this.repository.delete(id);
    const success = (result.affected || 0) > 0;
    
    if (success) {
      this.logger.debug(`Hard deleted ${this.entityTarget.name} with ID: ${id}`);
    }
    
    return success;
  }

  /**
   * Delete multiple entities by criteria
   */
  async deleteMany(criteria: any): Promise<number> {
    this.logger.debug(`Deleting multiple ${this.entityTarget.name} entities`);
    
    const result = await this.repository.delete(criteria);
    const affected = result.affected || 0;
    
    this.logger.debug(`Deleted ${affected} ${this.entityTarget.name} entities`);
    return affected;
  }

  /**
   * Count entities by criteria
   */
  async count(options?: FindManyOptions<T>): Promise<number> {
    const count = await this.repository.count(options);
    this.logger.debug(`Counted ${count} ${this.entityTarget.name} entities`);
    return count;
  }

  /**
   * Check if entity exists by criteria
   */
  async exists(criteria: any): Promise<boolean> {
    const count = await this.repository.count({ where: criteria });
    const exists = count > 0;
    
    this.logger.debug(`${this.entityTarget.name} exists: ${exists}`);
    return exists;
  }

  /**
   * Save entity (create or update)
   */
  async save(entity: DeepPartial<T>): Promise<T> {
    this.logger.debug(`Saving ${this.entityTarget.name} entity`);
    
    const savedEntity = await this.repository.save(entity as any);
    
    this.logger.debug(`Saved ${this.entityTarget.name} entity`);
    return savedEntity;
  }

  /**
   * Save multiple entities
   */
  async saveMany(entities: DeepPartial<T>[]): Promise<T[]> {
    this.logger.debug(`Saving ${entities.length} ${this.entityTarget.name} entities`);
    
    const savedEntities = await this.repository.save(entities as any);
    
    this.logger.debug(`Saved ${savedEntities.length} ${this.entityTarget.name} entities`);
    return savedEntities;
  }

  /**
   * Execute raw SQL query
   */
  async query(sql: string, parameters?: any[]): Promise<any> {
    this.logger.debug(`Executing raw query for ${this.entityTarget.name}: ${sql}`);
    
    const result = await this.repository.query(sql, parameters);
    
    this.logger.debug(`Query executed successfully`);
    return result;
  }

  /**
   * Create query builder for complex queries
   */
  createQueryBuilder(alias?: string): SelectQueryBuilder<T> {
    const aliasName = alias || this.entityTarget.name.toLowerCase();
    return this.repository.createQueryBuilder(aliasName);
  }

  /**
   * Restore soft deleted entity
   */
  async restore(id: string): Promise<boolean> {
    this.logger.debug(`Restoring ${this.entityTarget.name} with ID: ${id}`);
    
    const result = await this.repository.restore(id);
    const success = (result.affected || 0) > 0;
    
    if (success) {
      this.logger.debug(`Restored ${this.entityTarget.name} with ID: ${id}`);
    }
    
    return success;
  }

  /**
   * Get entity with relations
   */
  async findWithRelations(id: string, relations: string[]): Promise<T | null> {
    this.logger.debug(`Finding ${this.entityTarget.name} with relations: ${relations.join(', ')}`);
    
    const entity = await this.repository.findOne({
      where: { id } as any,
      relations,
    });
    
    if (entity) {
      this.logger.debug(`Found ${this.entityTarget.name} with relations`);
    } else {
      this.logger.debug(`${this.entityTarget.name} with ID: ${id} not found`);
    }
    
    return entity;
  }

  /**
   * Advanced search with filters, sorting, and pagination
   */
  async advancedSearch(options: ISearchOptions<T>): Promise<IPaginationResult<T>> {
    const { page, limit, sortBy, sortOrder, filters, search, relations } = options;
    
    const queryBuilder = this.createQueryBuilder('entity');
    
    // Apply relations
    if (relations?.length) {
      relations.forEach(relation => {
        queryBuilder.leftJoinAndSelect(`entity.${relation}`, relation);
      });
    }
    
    // Apply filters
    if (filters?.length) {
      filters.forEach((filter, index) => {
        const paramName = `filter${index}`;
        this.applyFilter(queryBuilder, filter, paramName);
      });
    }
    
    // Apply search
    if (search?.term && search?.fields?.length) {
      const searchConditions = search.fields
        .map((field, index) => `entity.${String(field)} ILIKE :searchTerm${index}`)
        .join(' OR ');
      
      queryBuilder.andWhere(`(${searchConditions})`);
      
      search.fields.forEach((_, index) => {
        queryBuilder.setParameter(`searchTerm${index}`, `%${search.term}%`);
      });
    }
    
    // Apply sorting
    if (sortBy) {
      queryBuilder.orderBy(`entity.${sortBy}`, sortOrder || 'ASC');
    }
    
    // Apply pagination
    const skip = (page - 1) * limit;
    queryBuilder.skip(skip).take(limit);
    
    const [data, total] = await queryBuilder.getManyAndCount();
    
    const totalPages = Math.ceil(total / limit);
    
    return {
      data,
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrevious: page > 1,
    };
  }

  /**
   * Apply filter to query builder
   */
  private applyFilter(queryBuilder: SelectQueryBuilder<T>, filter: IQueryFilter, paramName: string): void {
    const { field, operator, value } = filter;
    
    switch (operator) {
      case 'eq':
        queryBuilder.andWhere(`entity.${field} = :${paramName}`, { [paramName]: value });
        break;
      case 'ne':
        queryBuilder.andWhere(`entity.${field} != :${paramName}`, { [paramName]: value });
        break;
      case 'gt':
        queryBuilder.andWhere(`entity.${field} > :${paramName}`, { [paramName]: value });
        break;
      case 'gte':
        queryBuilder.andWhere(`entity.${field} >= :${paramName}`, { [paramName]: value });
        break;
      case 'lt':
        queryBuilder.andWhere(`entity.${field} < :${paramName}`, { [paramName]: value });
        break;
      case 'lte':
        queryBuilder.andWhere(`entity.${field} <= :${paramName}`, { [paramName]: value });
        break;
      case 'like':
        queryBuilder.andWhere(`entity.${field} LIKE :${paramName}`, { [paramName]: `%${value}%` });
        break;
      case 'ilike':
        queryBuilder.andWhere(`entity.${field} ILIKE :${paramName}`, { [paramName]: `%${value}%` });
        break;
      case 'in':
        queryBuilder.andWhere(`entity.${field} IN (:...${paramName})`, { [paramName]: value });
        break;
      case 'not_in':
        queryBuilder.andWhere(`entity.${field} NOT IN (:...${paramName})`, { [paramName]: value });
        break;
      case 'is_null':
        queryBuilder.andWhere(`entity.${field} IS NULL`);
        break;
      case 'is_not_null':
        queryBuilder.andWhere(`entity.${field} IS NOT NULL`);
        break;
    }
  }
}