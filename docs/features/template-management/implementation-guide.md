# Template Management System - Implementation Guide

## Overview

This guide provides step-by-step instructions for implementing the Template
Management System within the ImagineCreator platform. It covers setup,
development workflow, testing strategies, and deployment procedures following
NestJS best practices and TypeScript strict mode compliance.

## Prerequisites

### System Requirements

- Node.js 22.17.0+
- PostgreSQL 17 with vector extension (pgvector)
- Redis 8 for caching
- OpenAI API key for embeddings
- Docker and Docker Compose

### Development Environment Setup

```bash
# Clone repository and install dependencies
git clone <repository-url>
cd ImagineCreator
npm install

# Setup environment variables
cp .env.example .env.template-service

# Required environment variables
cat > .env.template-service << EOF
# Database Configuration
DB_HOST=localhost
DB_PORT=5442
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=imagine_creator

# OpenAI Integration
OPENAI_API_KEY=sk-your-openai-key-here
OPENAI_EMBEDDING_MODEL=text-embedding-ada-002
EMBEDDING_DIMENSIONS=1536

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# Service Configuration
TEMPLATE_SERVICE_PORT=8093
JWT_SECRET=your-jwt-secret-here
API_PREFIX=api

# Search Configuration
SIMILARITY_THRESHOLD=0.8
MAX_SEARCH_RESULTS=50
CACHE_EMBEDDINGS=true

# Moderation Configuration
AUTO_APPROVE_THRESHOLD=0.95
HUMAN_REVIEW_REQUIRED=true
CONTENT_FILTER_ENABLED=true

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100
EOF
```

### Database Setup

```bash
# Start PostgreSQL with vector extension
docker-compose up -d postgres

# Install pgvector extension
docker exec imagine_creator_postgres psql -U postgres -d imagine_creator -c "CREATE EXTENSION IF NOT EXISTS vector;"

# Run migrations
npm run migration:run --workspace=services/template-service
```

## Implementation Steps

### Step 1: Core Entity Setup

Create the core database entities following the data model specifications:

```typescript
// services/template-service/src/entities/prompt-template.entity.ts
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from '@imagine-creator/shared';

@Entity('prompt_templates')
@Index(['creatorId'])
@Index(['categoryId'])
@Index(['visibility'])
@Index(['moderationStatus'])
@Index(['isPublic'])
@Index(['rating'])
@Index(['usageCount'])
@Index(['createdAt'])
export class PromptTemplate {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'text' })
  promptText!: string;

  @Column({ type: 'uuid' })
  creatorId!: string;

  @Column({ type: 'uuid', nullable: true })
  categoryId?: string;

  @Column({
    type: 'enum',
    enum: TemplateVisibility,
    default: TemplateVisibility.Private,
  })
  visibility!: TemplateVisibility;

  @Column({
    type: 'enum',
    enum: ModerationStatus,
    default: ModerationStatus.Pending,
  })
  moderationStatus!: ModerationStatus;

  @Column({ type: 'boolean', default: true })
  isPublic!: boolean;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  priceUSD?: number;

  @Column({ type: 'jsonb', default: '[]' })
  modelCompatibility!: string[];

  @Column({ type: 'jsonb', default: '{}' })
  parameters!: Record<string, any>;

  @Column({ type: 'jsonb', default: '{}' })
  metadata!: TemplateMetadata;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  rating!: number;

  @Column({ type: 'int', default: 0 })
  ratingCount!: number;

  @Column({ type: 'int', default: 0 })
  usageCount!: number;

  @Column({ type: 'int', default: 0 })
  purchaseCount!: number;

  @Column({ type: 'varchar', length: 50, default: '1.0.0' })
  currentVersion!: string;

  @Column({ type: 'text', nullable: true })
  changeLog?: string;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ type: 'timestamp', nullable: true })
  lastUsedAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  moderatedAt?: Date;

  @Column({ type: 'uuid', nullable: true })
  moderatedBy?: string;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  // Virtual properties with proper typing
  get averageRating(): number {
    return this.ratingCount > 0 ? this.rating : 0;
  }

  get tagsDimensions(): TagDimensionsMetadata {
    return this.metadata?.tags || {};
  }

  get isApproved(): boolean {
    return (
      this.moderationStatus === ModerationStatus.Approved ||
      this.moderationStatus === ModerationStatus.AutoApproved
    );
  }

  get isPremium(): boolean {
    return !!this.priceUSD && this.priceUSD > 0;
  }
}
```

### Step 2: Service Layer Implementation

#### Template Service with Business Logic

```typescript
// services/template-service/src/services/template.service.ts
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PromptTemplate } from '../entities/prompt-template.entity';
import { CreateTemplateDto, UpdateTemplateDto } from '../dto/template.dto';
import { EmbeddingService } from './embedding.service';
import { ModerationService } from './moderation.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class TemplateService {
  constructor(
    @InjectRepository(PromptTemplate)
    private readonly templateRepository: Repository<PromptTemplate>,
    private readonly embeddingService: EmbeddingService,
    private readonly moderationService: ModerationService,
    private readonly eventEmitter: EventEmitter2
  ) {}

  async createTemplate(
    userId: string,
    createDto: CreateTemplateDto
  ): Promise<PromptTemplate> {
    // Validate input data
    await this.validateCreateTemplate(createDto);

    // Create template entity
    const template = this.templateRepository.create({
      ...createDto,
      creatorId: userId,
      metadata: {
        ...createDto.metadata,
        tags: this.normalizeTags(createDto.metadata?.tags),
        permissions: this.getDefaultPermissions(createDto.visibility),
        lastOptimized: new Date(),
        embeddingVersion: 'text-embedding-ada-002',
      },
    });

    // Save to database
    const savedTemplate = await this.templateRepository.save(template);

    // Generate embeddings asynchronously
    this.embeddingService.generateEmbeddings(savedTemplate).catch(error => {
      console.error('Failed to generate embeddings:', error);
    });

    // Submit for moderation
    this.moderationService.submitForModeration(savedTemplate).catch(error => {
      console.error('Failed to submit for moderation:', error);
    });

    // Emit creation event
    this.eventEmitter.emit('template.created', {
      templateId: savedTemplate.id,
      creatorId: userId,
      metadata: savedTemplate.metadata,
    });

    return savedTemplate;
  }

  async updateTemplate(
    id: string,
    userId: string,
    updateDto: UpdateTemplateDto
  ): Promise<PromptTemplate> {
    // Verify ownership
    const template = await this.findTemplateWithOwnership(id, userId);

    // Check if content changes require new version
    const requiresNewVersion = this.doesUpdateRequireNewVersion(
      template,
      updateDto
    );

    if (requiresNewVersion) {
      return this.createNewVersion(template, updateDto);
    } else {
      return this.updateInPlace(template, updateDto);
    }
  }

  async getTemplateWithPermissions(
    id: string,
    user?: { id: string; role: string; membershipTier: string }
  ): Promise<PromptTemplate> {
    const template = await this.templateRepository.findOne({
      where: { id, isActive: true },
      relations: ['creator', 'category'],
    });

    if (!template) {
      throw new NotFoundException('Template not found');
    }

    // Check access permissions
    if (!this.canUserAccessTemplate(template, user)) {
      throw new ForbiddenException(
        'Insufficient permissions to access template'
      );
    }

    // Track usage for analytics
    this.trackTemplateAccess(template.id, user?.id).catch(error => {
      console.error('Failed to track access:', error);
    });

    return template;
  }

  private async validateCreateTemplate(
    createDto: CreateTemplateDto
  ): Promise<void> {
    // Validate tags against predefined values
    if (createDto.metadata?.tags) {
      const validation = this.validateTags(createDto.metadata.tags);
      if (!validation.isValid) {
        throw new BadRequestException(
          `Invalid tags: ${validation.errors.join(', ')}`
        );
      }
    }

    // Validate model compatibility
    if (createDto.modelCompatibility) {
      const validModels = await this.getValidModelList();
      const invalidModels = createDto.modelCompatibility.filter(
        model => !validModels.includes(model)
      );
      if (invalidModels.length > 0) {
        throw new BadRequestException(
          `Invalid models: ${invalidModels.join(', ')}`
        );
      }
    }

    // Validate price range
    if (
      createDto.priceUSD !== undefined &&
      (createDto.priceUSD < 0.99 || createDto.priceUSD > 999.99)
    ) {
      throw new BadRequestException('Price must be between $0.99 and $999.99');
    }
  }

  private canUserAccessTemplate(
    template: PromptTemplate,
    user?: { id: string; role: string; membershipTier: string }
  ): boolean {
    // Owner always has access
    if (user && template.creatorId === user.id) {
      return true;
    }

    // Admin and moderators have full access
    if (user && ['ADMIN', 'MODERATOR'].includes(user.role)) {
      return true;
    }

    // Check template visibility
    switch (template.visibility) {
      case TemplateVisibility.Private:
        return false;
      case TemplateVisibility.Public:
        return template.isApproved;
      case TemplateVisibility.Premium:
        return user && this.hasPremiumAccess(user.membershipTier);
      case TemplateVisibility.Marketplace:
        return template.isApproved;
      default:
        return false;
    }
  }

  private normalizeTags(tags?: TagDimensionsMetadata): TagDimensionsMetadata {
    if (!tags) return {};

    const normalized: TagDimensionsMetadata = {};
    for (const [dimension, values] of Object.entries(tags)) {
      if (Array.isArray(values)) {
        normalized[dimension as keyof TagDimensionsMetadata] = values
          .map(tag => tag.toLowerCase().trim())
          .filter((tag, index, arr) => arr.indexOf(tag) === index)
          .slice(0, 5); // Max 5 tags per dimension
      }
    }
    return normalized;
  }
}
```

#### OpenAI Embedding Integration

```typescript
// services/template-service/src/services/embedding.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TemplateEmbedding } from '../entities/template-embedding.entity';
import { PromptTemplate } from '../entities/prompt-template.entity';
import OpenAI from 'openai';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EmbeddingService {
  private readonly logger = new Logger(EmbeddingService.name);
  private readonly openai: OpenAI;

  constructor(
    @InjectRepository(TemplateEmbedding)
    private readonly embeddingRepository: Repository<TemplateEmbedding>,
    private readonly configService: ConfigService
  ) {
    this.openai = new OpenAI({
      apiKey: this.configService.get<string>('OPENAI_API_KEY')!,
    });
  }

  async generateEmbeddings(
    template: PromptTemplate
  ): Promise<TemplateEmbedding[]> {
    const embeddings: TemplateEmbedding[] = [];

    try {
      // Generate embeddings for different content types
      const embeddingTasks = [
        this.createEmbedding(template, EmbeddingType.Title, template.title),
        this.createEmbedding(
          template,
          EmbeddingType.Description,
          template.description
        ),
        this.createEmbedding(
          template,
          EmbeddingType.PromptText,
          template.promptText
        ),
        this.createEmbedding(
          template,
          EmbeddingType.Combined,
          this.combineContent(template)
        ),
      ];

      // Generate tag-based embedding if tags exist
      if (
        template.tagsDimensions &&
        Object.keys(template.tagsDimensions).length > 0
      ) {
        const tagText = this.tagsToText(template.tagsDimensions);
        embeddingTasks.push(
          this.createEmbedding(template, EmbeddingType.Tags, tagText)
        );
      }

      const results = await Promise.allSettled(embeddingTasks);

      for (const result of results) {
        if (result.status === 'fulfilled' && result.value) {
          embeddings.push(result.value);
        } else {
          this.logger.error('Failed to generate embedding:', result.reason);
        }
      }

      // Save all embeddings
      if (embeddings.length > 0) {
        await this.embeddingRepository.save(embeddings);
        this.logger.log(
          `Generated ${embeddings.length} embeddings for template ${template.id}`
        );
      }

      return embeddings;
    } catch (error) {
      this.logger.error(
        `Failed to generate embeddings for template ${template.id}:`,
        error
      );
      throw error;
    }
  }

  private async createEmbedding(
    template: PromptTemplate,
    type: EmbeddingType,
    text: string
  ): Promise<TemplateEmbedding | null> {
    try {
      // Token count estimation (rough approximation)
      const tokenCount = Math.ceil(text.length / 4);

      if (tokenCount > 8191) {
        this.logger.warn(
          `Text too long for embedding (${tokenCount} tokens), truncating...`
        );
        text = text.substring(0, 32764); // Roughly 8191 tokens
      }

      const startTime = Date.now();

      const response = await this.openai.embeddings.create({
        model: 'text-embedding-ada-002',
        input: text,
      });

      const processingTime = Date.now() - startTime;
      const embedding = response.data[0].embedding;

      return this.embeddingRepository.create({
        templateId: template.id,
        embeddingType: type,
        originalText: text,
        embedding,
        modelVersion: 'text-embedding-ada-002',
        tokenCount,
        metadata: {
          processingTime,
          apiCost: this.calculateCost(tokenCount),
          retryCount: 0,
          qualityScore: 1.0,
          lastUpdated: new Date(),
        },
      });
    } catch (error) {
      this.logger.error(`Failed to create ${type} embedding:`, error);
      return null;
    }
  }

  async findSimilarTemplates(
    queryEmbedding: number[],
    limit: number = 10,
    threshold: number = 0.8
  ): Promise<Array<{ template: PromptTemplate; similarity: number }>> {
    // PostgreSQL vector similarity query using pgvector
    const query = `
      SELECT 
        t.*,
        (1 - (e.embedding <=> $1::vector)) as similarity
      FROM prompt_templates t
      JOIN template_embeddings e ON t.id = e.template_id
      WHERE 
        t.is_public = true 
        AND t.moderation_status IN ('APPROVED', 'AUTO_APPROVED')
        AND e.embedding_type = 'COMBINED'
        AND (1 - (e.embedding <=> $1::vector)) >= $2
      ORDER BY e.embedding <=> $1::vector
      LIMIT $3
    `;

    const results = await this.embeddingRepository.query(query, [
      JSON.stringify(queryEmbedding),
      threshold,
      limit,
    ]);

    return results.map((row: any) => ({
      template: row,
      similarity: parseFloat(row.similarity),
    }));
  }

  private combineContent(template: PromptTemplate): string {
    return `${template.title}\n\n${template.description}\n\n${template.promptText}`;
  }

  private tagsToText(tags: TagDimensionsMetadata): string {
    const tagTexts: string[] = [];

    for (const [dimension, values] of Object.entries(tags)) {
      if (Array.isArray(values) && values.length > 0) {
        tagTexts.push(`${dimension}: ${values.join(', ')}`);
      }
    }

    return tagTexts.join('\n');
  }

  private calculateCost(tokenCount: number): number {
    // OpenAI pricing: $0.0001 per 1K tokens for ada-002
    return (tokenCount / 1000) * 0.0001;
  }
}
```

### Step 3: Controller Implementation

```typescript
// services/template-service/src/controllers/template.controller.ts
import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { TemplateService } from '../services/template.service';
import {
  CreateTemplateDto,
  UpdateTemplateDto,
  TemplateSearchDto,
} from '../dto/template.dto';
import { JwtAuthGuard, OptionalAuthGuard, OwnershipGuard } from '../guards';
import { User } from '../decorators/user.decorator';
import { UserDto } from '../dto/user.dto';

@ApiTags('Templates')
@Controller('api/templates')
export class TemplateController {
  constructor(private readonly templateService: TemplateService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create new template' })
  @ApiResponse({ status: 201, description: 'Template created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid input data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createTemplate(
    @Body() createTemplateDto: CreateTemplateDto,
    @User() user: UserDto
  ) {
    return this.templateService.createTemplate(user.id, createTemplateDto);
  }

  @Get(':id')
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: 'Get template by ID' })
  @ApiResponse({ status: 200, description: 'Template retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  async getTemplate(@Param('id') id: string, @User() user?: UserDto) {
    return this.templateService.getTemplateWithPermissions(id, user);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, OwnershipGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update template' })
  @ApiResponse({ status: 200, description: 'Template updated successfully' })
  @ApiResponse({ status: 403, description: 'Not template owner' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  async updateTemplate(
    @Param('id') id: string,
    @Body() updateTemplateDto: UpdateTemplateDto,
    @User() user: UserDto
  ) {
    return this.templateService.updateTemplate(id, user.id, updateTemplateDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, OwnershipGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete template' })
  @ApiResponse({ status: 204, description: 'Template deleted successfully' })
  @ApiResponse({ status: 403, description: 'Not template owner' })
  @ApiResponse({ status: 404, description: 'Template not found' })
  async deleteTemplate(@Param('id') id: string, @User() user: UserDto) {
    await this.templateService.deleteTemplate(id, user.id);
  }

  @Get()
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: 'List templates with filtering' })
  @ApiResponse({ status: 200, description: 'Templates retrieved successfully' })
  async listTemplates(
    @Query() query: TemplateListQueryDto,
    @User() user?: UserDto
  ) {
    return this.templateService.listTemplates(query, user);
  }
}
```

### Step 4: Advanced Search Implementation

```typescript
// services/template-service/src/controllers/search.controller.ts
import { Controller, Post, Get, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { IntelligentSearchService } from '../services/intelligent-search.service';
import { TemplateSearchDto, SimilarTemplatesDto } from '../dto/search.dto';
import { OptionalAuthGuard } from '../guards';
import { User } from '../decorators/user.decorator';
import { UserDto } from '../dto/user.dto';

@ApiTags('Search')
@Controller('api/templates/search')
export class SearchController {
  constructor(private readonly searchService: IntelligentSearchService) {}

  @Post()
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: 'Advanced search with semantic similarity' })
  @ApiResponse({
    status: 200,
    description: 'Search results retrieved successfully',
  })
  async advancedSearch(
    @Body() searchDto: TemplateSearchDto,
    @User() user?: UserDto
  ) {
    return this.searchService.intelligentSearch(searchDto, user);
  }

  @Post('similar')
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: 'Find similar templates using embeddings' })
  @ApiResponse({ status: 200, description: 'Similar templates found' })
  async findSimilarTemplates(
    @Body() similarDto: SimilarTemplatesDto,
    @User() user?: UserDto
  ) {
    return this.searchService.findSimilarTemplates(similarDto, user);
  }

  @Get('suggestions')
  @ApiOperation({ summary: 'Get search suggestions and auto-complete' })
  @ApiResponse({ status: 200, description: 'Search suggestions retrieved' })
  async getSearchSuggestions(
    @Query('query') query: string,
    @Query('limit') limit: number = 10
  ) {
    return this.searchService.getSearchSuggestions(query, limit);
  }

  @Get('trending')
  @UseGuards(OptionalAuthGuard)
  @ApiOperation({ summary: 'Get trending and popular templates' })
  @ApiResponse({ status: 200, description: 'Trending templates retrieved' })
  async getTrendingTemplates(
    @Query() query: TrendingQueryDto,
    @User() user?: UserDto
  ) {
    return this.searchService.getTrendingTemplates(query, user);
  }
}
```

### Step 5: Testing Implementation

#### Unit Tests

```typescript
// services/template-service/src/__tests__/services/template.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TemplateService } from '../../services/template.service';
import { PromptTemplate } from '../../entities/prompt-template.entity';
import { EmbeddingService } from '../../services/embedding.service';
import { ModerationService } from '../../services/moderation.service';
import { EventEmitter2 } from '@nestjs/event-emitter';

describe('TemplateService', () => {
  let service: TemplateService;
  let templateRepository: Repository<PromptTemplate>;
  let embeddingService: EmbeddingService;
  let moderationService: ModerationService;
  let eventEmitter: EventEmitter2;

  const mockTemplate: PromptTemplate = {
    id: 'template-uuid',
    title: 'Test Template',
    description: 'Test description',
    promptText: 'Test prompt text',
    creatorId: 'user-uuid',
    visibility: TemplateVisibility.Public,
    moderationStatus: ModerationStatus.Pending,
    isPublic: true,
    modelCompatibility: ['midjourney'],
    parameters: {},
    metadata: { tags: {} },
    rating: 0,
    ratingCount: 0,
    usageCount: 0,
    purchaseCount: 0,
    currentVersion: '1.0.0',
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    averageRating: 0,
    tagsDimensions: {},
    isApproved: false,
    isPremium: false,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TemplateService,
        {
          provide: getRepositoryToken(PromptTemplate),
          useClass: Repository,
        },
        {
          provide: EmbeddingService,
          useValue: {
            generateEmbeddings: jest.fn(),
          },
        },
        {
          provide: ModerationService,
          useValue: {
            submitForModeration: jest.fn(),
          },
        },
        {
          provide: EventEmitter2,
          useValue: {
            emit: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<TemplateService>(TemplateService);
    templateRepository = module.get<Repository<PromptTemplate>>(
      getRepositoryToken(PromptTemplate)
    );
    embeddingService = module.get<EmbeddingService>(EmbeddingService);
    moderationService = module.get<ModerationService>(ModerationService);
    eventEmitter = module.get<EventEmitter2>(EventEmitter2);

    // Clear all mocks before each test
    jest.clearAllMocks();
    jest.resetAllMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.resetAllMocks();
  });

  describe('createTemplate', () => {
    it('should create template successfully', async () => {
      const createDto = {
        title: 'Test Template',
        description: 'Test description',
        promptText: 'Test prompt text',
        visibility: TemplateVisibility.Public,
        modelCompatibility: ['midjourney'],
      };

      jest.spyOn(templateRepository, 'create').mockReturnValue(mockTemplate);
      jest.spyOn(templateRepository, 'save').mockResolvedValue(mockTemplate);
      jest.spyOn(embeddingService, 'generateEmbeddings').mockResolvedValue([]);
      jest
        .spyOn(moderationService, 'submitForModeration')
        .mockResolvedValue({} as any);
      jest.spyOn(eventEmitter, 'emit').mockReturnValue(true);

      const result = await service.createTemplate('user-uuid', createDto);

      expect(result).toEqual(mockTemplate);
      expect(templateRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: createDto.title,
          description: createDto.description,
          promptText: createDto.promptText,
          creatorId: 'user-uuid',
        })
      );
      expect(templateRepository.save).toHaveBeenCalledWith(mockTemplate);
      expect(eventEmitter.emit).toHaveBeenCalledWith(
        'template.created',
        expect.any(Object)
      );
    });

    it('should validate tags correctly', async () => {
      const createDto = {
        title: 'Test Template',
        description: 'Test description',
        promptText: 'Test prompt text',
        metadata: {
          tags: {
            industryDomain: ['invalid-tag'],
          },
        },
      };

      await expect(
        service.createTemplate('user-uuid', createDto)
      ).rejects.toThrow('Invalid tags');
    });

    it('should validate price range', async () => {
      const createDto = {
        title: 'Test Template',
        description: 'Test description',
        promptText: 'Test prompt text',
        priceUSD: 1000.0, // Invalid price
      };

      await expect(
        service.createTemplate('user-uuid', createDto)
      ).rejects.toThrow('Price must be between $0.99 and $999.99');
    });
  });

  describe('getTemplateWithPermissions', () => {
    it('should return template for owner', async () => {
      jest.spyOn(templateRepository, 'findOne').mockResolvedValue(mockTemplate);

      const result = await service.getTemplateWithPermissions('template-uuid', {
        id: 'user-uuid',
        role: 'USER',
        membershipTier: 'FREE',
      });

      expect(result).toEqual(mockTemplate);
    });

    it('should throw NotFoundException for non-existent template', async () => {
      jest.spyOn(templateRepository, 'findOne').mockResolvedValue(null);

      await expect(
        service.getTemplateWithPermissions('invalid-uuid')
      ).rejects.toThrow('Template not found');
    });

    it('should throw ForbiddenException for insufficient permissions', async () => {
      const privateTemplate = {
        ...mockTemplate,
        visibility: TemplateVisibility.Private,
      };
      jest
        .spyOn(templateRepository, 'findOne')
        .mockResolvedValue(privateTemplate);

      await expect(
        service.getTemplateWithPermissions('template-uuid', {
          id: 'other-user-uuid',
          role: 'USER',
          membershipTier: 'FREE',
        })
      ).rejects.toThrow('Insufficient permissions');
    });
  });
});
```

#### Integration Tests

```typescript
// services/template-service/src/__tests__/integration/template.integration.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import request from 'supertest';
import { TemplateModule } from '../../template.module';
import { DatabaseTestModule } from '../helpers/database-test.module';
import { AuthTestModule } from '../helpers/auth-test.module';

describe('Template Integration Tests', () => {
  let app: INestApplication;
  let userToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [DatabaseTestModule, AuthTestModule, TemplateModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Get authentication token for tests
    userToken = await getTestUserToken(app);
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /api/templates', () => {
    it('should create template successfully', async () => {
      const createDto = {
        title: 'Integration Test Template',
        description: 'Test description for integration test',
        promptText: 'Test prompt text with sufficient length',
        visibility: 'PUBLIC',
        modelCompatibility: ['midjourney'],
      };

      const response = await request(app.getHttpServer())
        .post('/api/templates')
        .set('Authorization', `Bearer ${userToken}`)
        .send(createDto)
        .expect(201);

      expect(response.body).toMatchObject({
        title: createDto.title,
        description: createDto.description,
        promptText: createDto.promptText,
        visibility: createDto.visibility,
      });

      expect(response.body.id).toBeDefined();
      expect(response.body.createdAt).toBeDefined();
    });

    it('should return validation error for invalid input', async () => {
      const invalidDto = {
        title: 'Hi', // Too short
        description: 'Short', // Too short
        promptText: 'Short', // Too short
      };

      const response = await request(app.getHttpServer())
        .post('/api/templates')
        .set('Authorization', `Bearer ${userToken}`)
        .send(invalidDto)
        .expect(400);

      expect(response.body.message).toBe('Validation failed');
      expect(response.body.errors).toBeInstanceOf(Array);
    });

    it('should return unauthorized for missing token', async () => {
      const createDto = {
        title: 'Test Template',
        description: 'Test description',
        promptText: 'Test prompt text',
      };

      await request(app.getHttpServer())
        .post('/api/templates')
        .send(createDto)
        .expect(401);
    });
  });

  describe('GET /api/templates/:id', () => {
    let templateId: string;

    beforeEach(async () => {
      // Create a template for testing
      const createResponse = await request(app.getHttpServer())
        .post('/api/templates')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title: 'Test Template for GET',
          description: 'Test description for GET endpoint',
          promptText: 'Test prompt text for GET endpoint',
          visibility: 'PUBLIC',
        });

      templateId = createResponse.body.id;
    });

    it('should retrieve template successfully', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/templates/${templateId}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: templateId,
        title: 'Test Template for GET',
        description: 'Test description for GET endpoint',
      });
    });

    it('should return 404 for non-existent template', async () => {
      await request(app.getHttpServer())
        .get('/api/templates/123e4567-e89b-12d3-a456-426614174000')
        .expect(404);
    });
  });

  describe('POST /api/templates/search', () => {
    beforeEach(async () => {
      // Create test templates with different tags
      const templates = [
        {
          title: 'Cyberpunk Character',
          description: 'Futuristic character design',
          promptText: 'A cyberpunk character with neon lighting',
          visibility: 'PUBLIC',
          metadata: {
            tags: {
              artisticStyle: ['cyberpunk'],
              industryDomain: ['gaming'],
            },
          },
        },
        {
          title: 'Fantasy Landscape',
          description: 'Magical landscape art',
          promptText: 'A fantasy landscape with mountains and magic',
          visibility: 'PUBLIC',
          metadata: {
            tags: {
              artisticStyle: ['fantasy'],
              industryDomain: ['entertainment'],
            },
          },
        },
      ];

      for (const template of templates) {
        await request(app.getHttpServer())
          .post('/api/templates')
          .set('Authorization', `Bearer ${userToken}`)
          .send(template);
      }

      // Wait for embeddings to be generated
      await new Promise(resolve => setTimeout(resolve, 2000));
    });

    it('should search templates by query', async () => {
      const searchDto = {
        query: 'cyberpunk',
        limit: 10,
      };

      const response = await request(app.getHttpServer())
        .post('/api/templates/search')
        .send(searchDto)
        .expect(200);

      expect(response.body.templates).toBeInstanceOf(Array);
      expect(response.body.total).toBeGreaterThan(0);

      const cyberpunkTemplate = response.body.templates.find((t: any) =>
        t.title.includes('Cyberpunk')
      );
      expect(cyberpunkTemplate).toBeDefined();
    });

    it('should filter templates by tags', async () => {
      const searchDto = {
        tags: {
          artisticStyle: ['fantasy'],
        },
        limit: 10,
      };

      const response = await request(app.getHttpServer())
        .post('/api/templates/search')
        .send(searchDto)
        .expect(200);

      expect(response.body.templates).toBeInstanceOf(Array);

      if (response.body.templates.length > 0) {
        const fantasyTemplate = response.body.templates.find((t: any) =>
          t.title.includes('Fantasy')
        );
        expect(fantasyTemplate).toBeDefined();
      }
    });
  });
});

async function getTestUserToken(app: INestApplication): Promise<string> {
  // Implementation for getting test user token
  // This would typically involve creating a test user and generating a JWT
  const authResponse = await request(app.getHttpServer())
    .post('/auth/test-login')
    .send({
      userId: 'test-user-id',
      role: 'USER',
      membershipTier: 'FREE',
    });

  return authResponse.body.accessToken;
}
```

### Step 6: Performance Optimization

#### Database Optimization

```sql
-- Performance indexes for template queries
CREATE INDEX CONCURRENTLY idx_templates_creator_id ON prompt_templates(creator_id);
CREATE INDEX CONCURRENTLY idx_templates_category_id ON prompt_templates(category_id);
CREATE INDEX CONCURRENTLY idx_templates_visibility ON prompt_templates(visibility);
CREATE INDEX CONCURRENTLY idx_templates_moderation_status ON prompt_templates(moderation_status);
CREATE INDEX CONCURRENTLY idx_templates_public_approved ON prompt_templates(is_public, moderation_status) WHERE is_public = true;
CREATE INDEX CONCURRENTLY idx_templates_rating_usage ON prompt_templates(rating DESC, usage_count DESC);

-- JSONB indexes for tag queries
CREATE INDEX CONCURRENTLY idx_templates_metadata_tags ON prompt_templates USING GIN ((metadata->'tags'));
CREATE INDEX CONCURRENTLY idx_templates_model_compatibility ON prompt_templates USING GIN (model_compatibility);

-- Partial indexes for active templates
CREATE INDEX CONCURRENTLY idx_templates_active_public ON prompt_templates(created_at DESC)
WHERE is_active = true AND is_public = true;

-- Vector similarity index for embeddings
CREATE INDEX CONCURRENTLY idx_embeddings_vector_cosine ON template_embeddings
USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- Composite index for embedding queries
CREATE INDEX CONCURRENTLY idx_embeddings_template_type ON template_embeddings(template_id, embedding_type);
```

#### Caching Implementation

```typescript
// services/template-service/src/services/cache.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class CacheService {
  private readonly logger = new Logger(CacheService.name);
  private readonly redis: Redis;

  constructor(private readonly configService: ConfigService) {
    this.redis = new Redis({
      host: this.configService.get('REDIS_HOST'),
      port: this.configService.get('REDIS_PORT'),
      password: this.configService.get('REDIS_PASSWORD'),
      retryDelayOnFailover: 100,
      maxRetriesPerRequest: 3,
    });
  }

  // Template caching
  async cacheTemplate(
    templateId: string,
    template: any,
    ttl: number = 3600
  ): Promise<void> {
    try {
      await this.redis.setex(
        `template:${templateId}`,
        ttl,
        JSON.stringify(template)
      );
    } catch (error) {
      this.logger.error(`Failed to cache template ${templateId}:`, error);
    }
  }

  async getCachedTemplate(templateId: string): Promise<any | null> {
    try {
      const cached = await this.redis.get(`template:${templateId}`);
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      this.logger.error(`Failed to get cached template ${templateId}:`, error);
      return null;
    }
  }

  // Search result caching
  async cacheSearchResults(
    queryHash: string,
    results: any,
    ttl: number = 1800
  ): Promise<void> {
    try {
      await this.redis.setex(
        `search:${queryHash}`,
        ttl,
        JSON.stringify(results)
      );
    } catch (error) {
      this.logger.error(`Failed to cache search results:`, error);
    }
  }

  async getCachedSearchResults(queryHash: string): Promise<any | null> {
    try {
      const cached = await this.redis.get(`search:${queryHash}`);
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      this.logger.error(`Failed to get cached search results:`, error);
      return null;
    }
  }

  // Embedding caching
  async cacheEmbedding(
    templateId: string,
    type: string,
    embedding: number[],
    ttl: number = 86400
  ): Promise<void> {
    try {
      await this.redis.setex(
        `embedding:${templateId}:${type}`,
        ttl,
        JSON.stringify(embedding)
      );
    } catch (error) {
      this.logger.error(`Failed to cache embedding:`, error);
    }
  }

  async getCachedEmbedding(
    templateId: string,
    type: string
  ): Promise<number[] | null> {
    try {
      const cached = await this.redis.get(`embedding:${templateId}:${type}`);
      return cached ? JSON.parse(cached) : null;
    } catch (error) {
      this.logger.error(`Failed to get cached embedding:`, error);
      return null;
    }
  }

  // Cache invalidation
  async invalidateTemplate(templateId: string): Promise<void> {
    try {
      const pipeline = this.redis.pipeline();
      pipeline.del(`template:${templateId}`);
      pipeline.del(`embedding:${templateId}:*`);
      await pipeline.exec();
    } catch (error) {
      this.logger.error(`Failed to invalidate template cache:`, error);
    }
  }

  async invalidateSearchCache(): Promise<void> {
    try {
      const keys = await this.redis.keys('search:*');
      if (keys.length > 0) {
        await this.redis.del(...keys);
      }
    } catch (error) {
      this.logger.error(`Failed to invalidate search cache:`, error);
    }
  }
}
```

### Step 7: Deployment Configuration

#### Docker Configuration

```dockerfile
# services/template-service/Dockerfile
FROM node:22.17.0-alpine AS base
WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci --only=production

# Build stage
FROM base AS build
COPY . .
RUN npm run build

# Production stage
FROM node:22.17.0-alpine AS production
WORKDIR /app

# Copy built application and dependencies
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package*.json ./

# Create non-root user
RUN addgroup -g 1001 -S app && \
    adduser -S app -u 1001

# Set ownership and switch to non-root user
RUN chown -R app:app /app
USER app

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8093/health || exit 1

EXPOSE 8093
CMD ["node", "dist/main.js"]
```

#### Environment Configuration

```yaml
# docker-compose.template-service.yml
version: '3.8'

services:
  template-service:
    build:
      context: ./services/template-service
      dockerfile: Dockerfile
    ports:
      - '8093:8093'
    environment:
      - NODE_ENV=production
      - DB_HOST=postgres
      - DB_PORT=5432
      - DB_USERNAME=${DB_USERNAME}
      - DB_PASSWORD=${DB_PASSWORD}
      - DB_NAME=${DB_NAME}
      - REDIS_HOST=redis
      - REDIS_PORT=6379
      - OPENAI_API_KEY=${OPENAI_API_KEY}
      - JWT_SECRET=${JWT_SECRET}
    depends_on:
      - postgres
      - redis
    networks:
      - imagine-creator
    restart: unless-stopped
    deploy:
      resources:
        limits:
          memory: 1G
          cpus: '0.5'
        reservations:
          memory: 512M
          cpus: '0.25'

  postgres:
    image: pgvector/pgvector:pg17
    environment:
      - POSTGRES_DB=${DB_NAME}
      - POSTGRES_USER=${DB_USERNAME}
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - imagine-creator

  redis:
    image: redis:8-alpine
    command: redis-server --requirepass ${REDIS_PASSWORD}
    volumes:
      - redis_data:/data
    networks:
      - imagine-creator

volumes:
  postgres_data:
  redis_data:

networks:
  imagine-creator:
    external: true
```

## Development Workflow

### 1. Local Development Setup

```bash
# Start infrastructure services
npm run dev:services

# Start template service in development mode
npm run dev:template-service

# Run tests
npm run test:template-service

# Run specific test suites
npm run test:unit:template-service
npm run test:integration:template-service
npm run test:e2e:template-service
```

### 2. Code Quality Checks

```bash
# Run linting and formatting
npm run lint && npm run format

# Type checking
npm run type-check

# Full quality check
npm run quality-check
```

### 3. Database Operations

```bash
# Create new migration
npm run migration:create --name=AddTemplateIndexes --workspace=services/template-service

# Run migrations
npm run migration:run --workspace=services/template-service

# Revert migration
npm run migration:revert --workspace=services/template-service

# Generate migration from entity changes
npm run migration:generate --name=UpdateTemplateEntity --workspace=services/template-service
```

## Monitoring and Debugging

### 1. Logging Configuration

```typescript
// services/template-service/src/config/logger.config.ts
import { LoggerModule } from 'nestjs-pino';

export const loggerConfig = LoggerModule.forRoot({
  pinoHttp: {
    level: process.env.LOG_LEVEL || 'info',
    transport:
      process.env.NODE_ENV === 'development'
        ? {
            target: 'pino-pretty',
            options: {
              colorize: true,
              translateTime: 'SYS:standard',
              ignore: 'pid,hostname',
            },
          }
        : undefined,
    serializers: {
      req: (req: any) => ({
        method: req.method,
        url: req.url,
        headers: {
          'user-agent': req.headers['user-agent'],
          authorization: req.headers.authorization ? '[REDACTED]' : undefined,
        },
      }),
      res: (res: any) => ({
        statusCode: res.statusCode,
      }),
    },
  },
});
```

### 2. Metrics Collection

```typescript
// services/template-service/src/metrics/template.metrics.ts
import { Injectable } from '@nestjs/common';
import { Counter, Histogram, Gauge, register } from 'prom-client';

@Injectable()
export class TemplateMetrics {
  private readonly templatesCreated = new Counter({
    name: 'templates_created_total',
    help: 'Total number of templates created',
    labelNames: ['creator_tier', 'category', 'visibility'],
  });

  private readonly searchDuration = new Histogram({
    name: 'template_search_duration_seconds',
    help: 'Template search duration in seconds',
    buckets: [0.1, 0.5, 1.0, 2.0, 5.0],
    labelNames: ['search_type', 'result_count'],
  });

  private readonly embeddingCost = new Gauge({
    name: 'embedding_cost_usd_total',
    help: 'Total cost of OpenAI embeddings in USD',
  });

  private readonly moderationQueue = new Gauge({
    name: 'moderation_queue_size',
    help: 'Number of templates in moderation queue',
    labelNames: ['status'],
  });

  constructor() {
    register.registerMetric(this.templatesCreated);
    register.registerMetric(this.searchDuration);
    register.registerMetric(this.embeddingCost);
    register.registerMetric(this.moderationQueue);
  }

  incrementTemplatesCreated(
    creatorTier: string,
    category: string,
    visibility: string
  ): void {
    this.templatesCreated.inc({
      creator_tier: creatorTier,
      category,
      visibility,
    });
  }

  observeSearchDuration(
    duration: number,
    searchType: string,
    resultCount: number
  ): void {
    this.searchDuration.observe(
      { search_type: searchType, result_count: resultCount.toString() },
      duration
    );
  }

  updateEmbeddingCost(cost: number): void {
    this.embeddingCost.inc(cost);
  }

  updateModerationQueue(status: string, count: number): void {
    this.moderationQueue.set({ status }, count);
  }
}
```

## Troubleshooting

### Common Issues and Solutions

1. **OpenAI API Rate Limits**
   - Implement exponential backoff
   - Use batch processing for embeddings
   - Monitor API usage and costs

2. **Database Performance**
   - Ensure proper indexing for JSONB queries
   - Use EXPLAIN ANALYZE for slow queries
   - Consider read replicas for search operations

3. **Memory Issues**
   - Monitor embedding storage size
   - Implement cache eviction policies
   - Use streaming for large datasets

4. **TypeScript Strict Mode Errors**
   - Use definite assignment assertions (!) for required properties
   - Implement proper type guards for optional properties
   - Handle null/undefined cases explicitly

---

**Implementation Status**: Complete Development Guide **Next Steps**: Begin
implementation following this guide **Support**: Reference architecture and API
documentation for detailed specifications
