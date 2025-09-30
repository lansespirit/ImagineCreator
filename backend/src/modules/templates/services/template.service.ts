import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindManyOptions } from 'typeorm';
import { PromptTemplate } from '../../../database/entities/content/prompt-template.entity';
import { Category } from '../../../database/entities/content/category.entity';
import { CreateTemplateDto, UpdateTemplateDto } from '../dto/create-template.dto';

@Injectable()
export class TemplateService {
  constructor(
    @InjectRepository(PromptTemplate)
    private templateRepository: Repository<PromptTemplate>,
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  async create(createTemplateDto: CreateTemplateDto & { userId: string }): Promise<PromptTemplate> {
    const template = this.templateRepository.create({
      ...createTemplateDto,
      userId: createTemplateDto.userId,
      isActive: true,
      usageCount: 0,
    });

    return this.templateRepository.save(template);
  }

  async findAll(options: {
    page: number;
    limit: number;
    category?: string;
    search?: string;
    userId?: string;
  }) {
    const { page, limit, category, search, userId } = options;
    const skip = (page - 1) * limit;

    const where: any = {
      isActive: true,
    };

    // Show public templates or user's own templates
    if (userId) {
      where.OR = [
        { isPublic: true },
        { userId: userId },
      ];
    } else {
      where.isPublic = true;
    }

    if (category) {
      where.category = { name: category };
    }

    if (search) {
      where.OR = [
        { name: Like(`%${search}%`) },
        { description: Like(`%${search}%`) },
        { promptText: Like(`%${search}%`) },
      ];
    }

    const [templates, total] = await this.templateRepository.findAndCount({
      where,
      relations: ['category'],
      skip,
      take: limit,
      order: {
        usageCount: 'DESC',
        createdAt: 'DESC',
      },
    });

    return {
      items: templates,
      total,
      page,
      pageSize: limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findByUser(userId: string): Promise<PromptTemplate[]> {
    return this.templateRepository.find({
      where: {
        userId,
        isActive: true,
      },
      relations: ['category'],
      order: {
        createdAt: 'DESC',
      },
    });
  }

  async findOne(id: string, userId?: string): Promise<PromptTemplate> {
    const template = await this.templateRepository.findOne({
      where: { id, isActive: true },
      relations: ['category'],
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    // Check if template is public or belongs to the user
    if (!template.isPublic && template.userId !== userId) {
      throw new ForbiddenException('Access denied to this template');
    }

    // Increment usage count
    await this.templateRepository.increment({ id }, 'usageCount', 1);

    return template;
  }

  async update(
    id: string,
    updateTemplateDto: UpdateTemplateDto,
    userId: string,
  ): Promise<PromptTemplate> {
    const template = await this.templateRepository.findOne({
      where: { id, isActive: true },
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    if (template.userId !== userId) {
      throw new ForbiddenException('You can only update your own templates');
    }

    Object.assign(template, updateTemplateDto);
    return this.templateRepository.save(template);
  }

  async remove(id: string, userId: string): Promise<void> {
    const template = await this.templateRepository.findOne({
      where: { id, isActive: true },
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    if (template.userId !== userId) {
      throw new ForbiddenException('You can only delete your own templates');
    }

    // Soft delete by marking as inactive
    template.isActive = false;
    await this.templateRepository.save(template);
  }

  async duplicate(id: string, userId: string): Promise<PromptTemplate> {
    const original = await this.templateRepository.findOne({
      where: { id, isActive: true },
      relations: ['category'],
    });

    if (!original) {
      throw new NotFoundException('Template not found');
    }

    // Check if template is public or belongs to the user
    if (!original.isPublic && original.userId !== userId) {
      throw new ForbiddenException('Cannot duplicate private templates from other users');
    }

    const duplicate = this.templateRepository.create({
      ...original,
      id: undefined,
      name: `${original.name} (Copy)`,
      userId,
      isPublic: false,
      usageCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    return this.templateRepository.save(duplicate);
  }

  async getCategories(): Promise<Category[]> {
    return this.categoryRepository.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
  }
}