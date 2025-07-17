import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, IsNull } from 'typeorm';
import { Category } from '@imagine-creator/shared';
import { CreateCategoryDto, UpdateCategoryDto } from '../dto/category.dto';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  async create(createCategoryDto: CreateCategoryDto): Promise<Category> {
    const { name, description, parentId, sortOrder } = createCategoryDto;

    // Check if category with same name already exists
    const existingCategory = await this.categoryRepository.findOne({
      where: { name },
    });

    if (existingCategory) {
      throw new ConflictException('Category with this name already exists');
    }

    let parent: Category | null = null;
    if (parentId) {
      parent = await this.categoryRepository.findOne({
        where: { id: parentId },
      });
      if (!parent) {
        throw new NotFoundException('Parent category not found');
      }
    }

    const category = this.categoryRepository.create({
      name,
      ...(description && { description }),
      ...(sortOrder !== undefined && { sortOrder }),
      ...(parent && { parent }),
    });

    return this.categoryRepository.save(category);
  }

  async findAll(): Promise<Category[]> {
    return this.categoryRepository.find({
      relations: ['parent', 'children'],
      order: { sortOrder: 'ASC' },
    });
  }

  async findRoots(): Promise<Category[]> {
    return this.categoryRepository.find({
      where: { parent: IsNull() },
      relations: ['children'],
      order: { sortOrder: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['parent', 'children'],
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async findWithTemplates(id: string): Promise<Category> {
    const category = await this.categoryRepository.findOne({
      where: { id },
      relations: ['templates', 'children'],
    });

    if (!category) {
      throw new NotFoundException('Category not found');
    }

    return category;
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOne(id);
    const { name, description, parentId, sortOrder } = updateCategoryDto;

    if (name && name !== category.name) {
      const existingCategory = await this.categoryRepository.findOne({
        where: { name },
      });
      if (existingCategory) {
        throw new ConflictException('Category with this name already exists');
      }
    }

    if (parentId && parentId !== category.parent?.id) {
      const parent = await this.categoryRepository.findOne({
        where: { id: parentId },
      });
      if (!parent) {
        throw new NotFoundException('Parent category not found');
      }
      category.parent = parent;
    }

    if (name) category.name = name;
    if (description !== undefined) category.description = description;
    if (sortOrder !== undefined) category.sortOrder = sortOrder;

    return this.categoryRepository.save(category);
  }

  async remove(id: string): Promise<void> {
    const category = await this.findOne(id);
    
    // Check if category has children
    const childrenCount = await this.categoryRepository.count({
      where: { parent: { id } },
    });
    if (childrenCount > 0) {
      throw new ConflictException('Cannot delete category with subcategories');
    }

    // Check if category has templates
    const categoryWithTemplates = await this.categoryRepository.findOne({
      where: { id },
      relations: ['templates'],
    });

    if (categoryWithTemplates?.templates && categoryWithTemplates.templates.length > 0) {
      throw new ConflictException('Cannot delete category with templates');
    }

    await this.categoryRepository.remove(category);
  }

  async getChildren(id: string): Promise<Category[]> {
    return this.categoryRepository.find({
      where: { parent: { id } },
      relations: ['children'],
      order: { sortOrder: 'ASC' },
    });
  }

  async getAncestors(id: string): Promise<Category[]> {
    const ancestors: Category[] = [];
    let current = await this.findOne(id);
    
    while (current.parent) {
      ancestors.unshift(current.parent);
      current = await this.findOne(current.parent.id);
    }
    
    return ancestors;
  }

  async reorder(categoryIds: string[]): Promise<void> {
    for (let i = 0; i < categoryIds.length; i++) {
      await this.categoryRepository.update(
        { id: categoryIds[i] },
        { sortOrder: i + 1 }
      );
    }
  }
}