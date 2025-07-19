import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PromptTemplate, Category, PromptEmbedding } from '@imagine-creator/shared';
import {
  CreateTemplateDto,
  UpdateTemplateDto,
  TemplateSearchDto,
  SimilarTemplatesDto,
} from '../dto/template.dto';
import { EmbeddingService } from './embedding.service';
import { JwtPayload } from '../auth/jwt.strategy';
import {
  TagDimensionsMetadata,
  getTagsFromMetadata,
  setTagsInMetadata,
} from '../types/tag-dimensions.types';

@Injectable()
export class TemplateService {
  constructor(
    @InjectRepository(PromptTemplate)
    private readonly templateRepository: Repository<PromptTemplate>,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
    @InjectRepository(PromptEmbedding)
    private readonly embeddingRepository: Repository<PromptEmbedding>,
    private readonly embeddingService: EmbeddingService
  ) {}

  async create(createTemplateDto: CreateTemplateDto, user: JwtPayload): Promise<PromptTemplate> {
    const template = this.templateRepository.create({
      ...createTemplateDto,
      creatorId: user.sub,
    });

    if (createTemplateDto.categoryId) {
      const category = await this.categoryRepository.findOne({
        where: { id: createTemplateDto.categoryId },
      });
      if (!category) {
        throw new NotFoundException('Category not found');
      }
    }

    const savedTemplate = await this.templateRepository.save(template);

    // Generate embeddings for the template
    await this.embeddingService.generateEmbedding(savedTemplate);

    return savedTemplate;
  }

  async findAll(
    searchDto: TemplateSearchDto
  ): Promise<{ templates: PromptTemplate[]; total: number }> {
    const {
      query,
      categoryId,
      tagsDimensions,
      modelCompatibility,
      minPrice,
      maxPrice,
      isPublic,
      limit = 20,
      offset = 0,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = searchDto;

    const queryBuilder = this.templateRepository
      .createQueryBuilder('template')
      .leftJoinAndSelect('template.category', 'category')
      .leftJoinAndSelect('template.creator', 'creator')
      .select([
        'template.id',
        'template.title',
        'template.description',
        'template.promptText',
        'template.metadata',
        'template.modelCompatibility',
        'template.parameters',
        'template.price',
        'template.rating',
        'template.usageCount',
        'template.isPublic',
        'template.createdAt',
        'template.updatedAt',
        'category.id',
        'category.name',
        'creator.id',
        'creator.username',
      ]);

    // Apply filters
    if (query) {
      queryBuilder.where(
        '(template.title ILIKE :query OR template.description ILIKE :query OR template.promptText ILIKE :query)',
        { query: `%${query}%` }
      );
    }

    if (categoryId) {
      queryBuilder.andWhere('template.categoryId = :categoryId', { categoryId });
    }

    // Apply tag dimension filters using JSONB queries
    if (tagsDimensions) {
      this.applyTagDimensionFilters(queryBuilder, tagsDimensions);
    }

    if (modelCompatibility && modelCompatibility.length > 0) {
      queryBuilder.andWhere('template.modelCompatibility && :modelCompatibility', {
        modelCompatibility,
      });
    }

    if (minPrice !== undefined) {
      queryBuilder.andWhere('template.price >= :minPrice', { minPrice });
    }

    if (maxPrice !== undefined) {
      queryBuilder.andWhere('template.price <= :maxPrice', { maxPrice });
    }

    if (isPublic !== undefined) {
      queryBuilder.andWhere('template.isPublic = :isPublic', { isPublic });
    }

    // Apply sorting
    queryBuilder.orderBy(`template.${sortBy}`, sortOrder);

    // Apply pagination
    queryBuilder.skip(offset).take(limit);

    const [templates, total] = await queryBuilder.getManyAndCount();

    return { templates, total };
  }

  private applyTagDimensionFilters(queryBuilder: any, tagsDimensions: TagDimensionsMetadata): void {
    const dimensions = [
      'industryDomain',
      'applicationScenario',
      'subjectContent',
      'artisticStyle',
      'technicalParameters',
      'emotionalAtmosphere',
      'generationModel',
    ] as const;

    dimensions.forEach(dimension => {
      const tags = tagsDimensions[dimension];
      if (tags && tags.length > 0) {
        const paramName = `${dimension}Tags`;
        queryBuilder.andWhere(`template.metadata->'tags'->>'${dimension}' @> :${paramName}`, {
          [paramName]: JSON.stringify(tags),
        });
      }
    });
  }

  async findOne(id: string): Promise<PromptTemplate> {
    const template = await this.templateRepository.findOne({
      where: { id },
      relations: ['category', 'creator'],
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    return template;
  }

  async update(
    id: string,
    updateTemplateDto: UpdateTemplateDto,
    user: JwtPayload
  ): Promise<PromptTemplate> {
    const template = await this.findOne(id);

    if (template.creatorId !== user.sub && user.role !== 'admin') {
      throw new ForbiddenException('You can only update your own templates');
    }

    if (updateTemplateDto.categoryId) {
      const category = await this.categoryRepository.findOne({
        where: { id: updateTemplateDto.categoryId },
      });
      if (!category) {
        throw new NotFoundException('Category not found');
      }
    }

    Object.assign(template, updateTemplateDto);
    const savedTemplate = await this.templateRepository.save(template);

    // Re-generate embeddings if prompt text changed
    if (updateTemplateDto.promptText) {
      await this.embeddingService.generateEmbedding(savedTemplate);
    }

    return savedTemplate;
  }

  async remove(id: string, user: JwtPayload): Promise<void> {
    const template = await this.findOne(id);

    if (template.creatorId !== user.sub && user.role !== 'admin') {
      throw new ForbiddenException('You can only delete your own templates');
    }

    await this.templateRepository.remove(template);
  }

  async incrementUsage(id: string): Promise<void> {
    await this.templateRepository.increment({ id }, 'usageCount', 1);
  }

  async findSimilar(similarTemplatesDto: SimilarTemplatesDto): Promise<PromptTemplate[]> {
    const { promptText, limit = 10, threshold = 0.7 } = similarTemplatesDto;

    return this.embeddingService.findSimilarTemplates(promptText, limit, threshold);
  }

  async findByCreator(
    creatorId: string,
    limit = 20,
    offset = 0
  ): Promise<{ templates: PromptTemplate[]; total: number }> {
    const [templates, total] = await this.templateRepository.findAndCount({
      where: { creatorId },
      relations: ['category'],
      take: limit,
      skip: offset,
      order: { createdAt: 'DESC' },
    });

    return { templates, total };
  }

  async getPopular(limit = 10): Promise<PromptTemplate[]> {
    return this.templateRepository.find({
      where: { isPublic: true },
      order: { usageCount: 'DESC', rating: 'DESC' },
      take: limit,
      relations: ['category', 'creator'],
    });
  }

  async getLatest(limit = 10): Promise<PromptTemplate[]> {
    return this.templateRepository.find({
      where: { isPublic: true },
      order: { createdAt: 'DESC' },
      take: limit,
      relations: ['category', 'creator'],
    });
  }

  // Tag Management Methods using metadata
  async updateTemplateTags(
    templateId: string,
    tagsDimensions: TagDimensionsMetadata,
    user: JwtPayload
  ): Promise<PromptTemplate> {
    const template = await this.templateRepository.findOne({
      where: { id: templateId },
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    // Check if user owns the template or is admin
    if (template.creatorId !== user.sub && user.role !== 'admin') {
      throw new ForbiddenException('You can only update tags on your own templates');
    }

    // Update metadata with new tags
    template.metadata = setTagsInMetadata(template.metadata, tagsDimensions);

    return await this.templateRepository.save(template);
  }

  async getTemplateTags(templateId: string): Promise<TagDimensionsMetadata> {
    const template = await this.templateRepository.findOne({
      where: { id: templateId },
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    return getTagsFromMetadata(template.metadata);
  }

  async addTagsToTemplate(
    templateId: string,
    dimension: keyof TagDimensionsMetadata,
    tags: string[],
    user: JwtPayload
  ): Promise<PromptTemplate> {
    const template = await this.templateRepository.findOne({
      where: { id: templateId },
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    // Check if user owns the template or is admin
    if (template.creatorId !== user.sub && user.role !== 'admin') {
      throw new ForbiddenException('You can only add tags to your own templates');
    }

    const currentTags = getTagsFromMetadata(template.metadata);
    const existingTags = currentTags[dimension] || [];
    const newTags = [...new Set([...existingTags, ...tags])]; // Remove duplicates

    const updatedTags = { ...currentTags, [dimension]: newTags };
    template.metadata = setTagsInMetadata(template.metadata, updatedTags);

    return await this.templateRepository.save(template);
  }

  async removeTagsFromTemplate(
    templateId: string,
    dimension: keyof TagDimensionsMetadata,
    tags: string[],
    user: JwtPayload
  ): Promise<PromptTemplate> {
    const template = await this.templateRepository.findOne({
      where: { id: templateId },
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    // Check if user owns the template or is admin
    if (template.creatorId !== user.sub && user.role !== 'admin') {
      throw new ForbiddenException('You can only remove tags from your own templates');
    }

    const currentTags = getTagsFromMetadata(template.metadata);
    const existingTags = currentTags[dimension] || [];
    const filteredTags = existingTags.filter(tag => !tags.includes(tag));

    const updatedTags = { ...currentTags, [dimension]: filteredTags };
    template.metadata = setTagsInMetadata(template.metadata, updatedTags);

    return await this.templateRepository.save(template);
  }
}
