import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Template, TemplateVersion, TemplateUsage, TemplateTag, Category } from '../../../database/entities';
import { BaseRepository } from '../../../common/repositories/base.repository';

/**
 * Template repository interface with domain-specific methods
 */
export interface ITemplateRepository {
  findByCategory(categoryId: string): Promise<Template[]>;
  findPublicTemplates(): Promise<Template[]>;
  findUserTemplates(userId: string): Promise<Template[]>;
  findPopularTemplates(limit?: number): Promise<Template[]>;
  searchByTags(tags: string[]): Promise<Template[]>;
  findTemplateWithVersions(templateId: string): Promise<Template | null>;
  incrementUsageCount(templateId: string): Promise<Template>;
  findRecentTemplates(limit?: number): Promise<Template[]>;
  findFeaturedTemplates(): Promise<Template[]>;
  findTemplatesByDifficulty(difficulty: string): Promise<Template[]>;
  findTemplatesWithUsageStats(templateId: string): Promise<Template | null>;
}

/**
 * Template repository implementation
 */
@Injectable()
export class TemplateRepository extends BaseRepository<Template> implements ITemplateRepository {
  constructor(
    @InjectRepository(Template)
    private readonly templateRepository: Repository<Template>,
  ) {
    super(templateRepository, Template);
  }

  /**
   * Find templates by category
   */
  async findByCategory(categoryId: string): Promise<Template[]> {
    this.logger.debug(`Finding templates by category: ${categoryId}`);
    
    return this.findMany({
      where: { 
        categoryId,
        isPublic: true,
        isActive: true,
      },
      relations: ['category', 'tags', 'versions'],
      order: { popularity: 'DESC', createdAt: 'DESC' },
    });
  }

  /**
   * Find all public templates
   */
  async findPublicTemplates(): Promise<Template[]> {
    this.logger.debug('Finding public templates');
    
    return this.findMany({
      where: { 
        isPublic: true,
        isActive: true,
      },
      relations: ['category', 'tags', 'creator'],
      order: { popularity: 'DESC', createdAt: 'DESC' },
    });
  }

  /**
   * Find templates created by specific user
   */
  async findUserTemplates(userId: string): Promise<Template[]> {
    this.logger.debug(`Finding templates for user: ${userId}`);
    
    return this.findMany({
      where: { 
        createdBy: userId,
        isActive: true,
      },
      relations: ['category', 'tags', 'versions'],
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Find popular templates based on usage count
   */
  async findPopularTemplates(limit: number = 10): Promise<Template[]> {
    this.logger.debug(`Finding popular templates (limit: ${limit})`);
    
    const queryBuilder = this.createQueryBuilder('template');
    
    queryBuilder
      .leftJoinAndSelect('template.category', 'category')
      .leftJoinAndSelect('template.tags', 'tags')
      .leftJoinAndSelect('template.creator', 'creator')
      .where('template.isPublic = :isPublic', { isPublic: true })
      .andWhere('template.isActive = :isActive', { isActive: true })
      .orderBy('template.usageCount', 'DESC')
      .addOrderBy('template.createdAt', 'DESC')
      .take(limit);
    
    return queryBuilder.getMany();
  }

  /**
   * Search templates by tags
   */
  async searchByTags(tags: string[]): Promise<Template[]> {
    this.logger.debug(`Searching templates by tags: ${tags.join(', ')}`);
    
    const queryBuilder = this.createQueryBuilder('template');
    
    queryBuilder
      .leftJoinAndSelect('template.tags', 'tag')
      .leftJoinAndSelect('template.category', 'category')
      .leftJoinAndSelect('template.creator', 'creator')
      .where('template.isPublic = :isPublic', { isPublic: true })
      .andWhere('template.isActive = :isActive', { isActive: true })
      .andWhere('tag.name IN (:...tags)', { tags })
      .orderBy('template.popularity', 'DESC');
    
    return queryBuilder.getMany();
  }

  /**
   * Find template with all versions loaded
   */
  async findTemplateWithVersions(templateId: string): Promise<Template | null> {
    this.logger.debug(`Finding template with versions: ${templateId}`);
    
    return this.findOne({
      where: { id: templateId },
      relations: [
        'category',
        'tags',
        'versions',
        'creator',
        'usageStats',
      ],
      order: {
        versions: {
          version: 'DESC',
        },
      },
    });
  }

  /**
   * Increment template usage count
   */
  async incrementUsageCount(templateId: string): Promise<Template> {
    this.logger.debug(`Incrementing usage count for template: ${templateId}`);
    
    const template = await this.findByIdOrFail(templateId);
    
    return this.updateById(templateId, {
      usageCount: (template.usageCount || 0) + 1,
      lastUsedAt: new Date(),
      updatedAt: new Date(),
    });
  }

  /**
   * Find recently created templates
   */
  async findRecentTemplates(limit: number = 10): Promise<Template[]> {
    this.logger.debug(`Finding recent templates (limit: ${limit})`);
    
    return this.findMany({
      where: {
        isPublic: true,
        isActive: true,
      },
      relations: ['category', 'tags', 'creator'],
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }

  /**
   * Find featured templates
   */
  async findFeaturedTemplates(): Promise<Template[]> {
    this.logger.debug('Finding featured templates');
    
    return this.findMany({
      where: {
        isFeatured: true,
        isPublic: true,
        isActive: true,
      },
      relations: ['category', 'tags', 'creator'],
      order: { featuredAt: 'DESC' },
    });
  }

  /**
   * Find templates by difficulty level
   */
  async findTemplatesByDifficulty(difficulty: string): Promise<Template[]> {
    this.logger.debug(`Finding templates by difficulty: ${difficulty}`);
    
    return this.findMany({
      where: {
        difficulty,
        isPublic: true,
        isActive: true,
      },
      relations: ['category', 'tags', 'creator'],
      order: { popularity: 'DESC' },
    });
  }

  /**
   * Find template with usage statistics
   */
  async findTemplatesWithUsageStats(templateId: string): Promise<Template | null> {
    this.logger.debug(`Finding template with usage stats: ${templateId}`);
    
    return this.findOne({
      where: { id: templateId },
      relations: [
        'category',
        'tags',
        'creator',
        'usageStats',
        'versions',
      ],
    });
  }

  /**
   * Find templates by search term (title, description, tags)
   */
  async searchTemplates(searchTerm: string): Promise<Template[]> {
    this.logger.debug(`Searching templates with term: ${searchTerm}`);
    
    const queryBuilder = this.createQueryBuilder('template');
    
    queryBuilder
      .leftJoinAndSelect('template.category', 'category')
      .leftJoinAndSelect('template.tags', 'tag')
      .leftJoinAndSelect('template.creator', 'creator')
      .where('template.isPublic = :isPublic', { isPublic: true })
      .andWhere('template.isActive = :isActive', { isActive: true })
      .andWhere(
        '(template.title ILIKE :searchTerm OR template.description ILIKE :searchTerm OR tag.name ILIKE :searchTerm)',
        { searchTerm: `%${searchTerm}%` }
      )
      .orderBy('template.popularity', 'DESC')
      .addOrderBy('template.createdAt', 'DESC');
    
    return queryBuilder.getMany();
  }

  /**
   * Find templates requiring review
   */
  async findTemplatesRequiringReview(): Promise<Template[]> {
    this.logger.debug('Finding templates requiring review');
    
    return this.findMany({
      where: {
        status: 'pending_review',
        isActive: true,
      },
      relations: ['category', 'creator'],
      order: { createdAt: 'ASC' },
    });
  }
}
