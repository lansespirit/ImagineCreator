# Template Management System - Data Models

## Overview

This document defines the complete data model structure for the Template
Management System, including TypeScript interfaces, entity definitions, database
relationships, and validation schemas. All models implement the flexible tagging
system, OpenAI embedding integration, and advanced permission controls.

## Core Entities

### Prompt Template Entity

```typescript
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
import { User } from './user.entity';
import { Category } from './category.entity';
import { TemplateVersion } from './template-version.entity';
import { TemplateEmbedding } from './template-embedding.entity';
import { ModerationReview } from './moderation-review.entity';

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
  id: string;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text' })
  promptText: string;

  @Column({ type: 'uuid' })
  creatorId: string;

  @Column({ type: 'uuid', nullable: true })
  categoryId?: string;

  @Column({
    type: 'enum',
    enum: TemplateVisibility,
    default: TemplateVisibility.Private,
  })
  visibility: TemplateVisibility;

  @Column({
    type: 'enum',
    enum: ModerationStatus,
    default: ModerationStatus.Pending,
  })
  moderationStatus: ModerationStatus;

  @Column({ type: 'boolean', default: true })
  isPublic: boolean;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true })
  priceUSD?: number;

  @Column({ type: 'jsonb', default: '[]' })
  modelCompatibility: string[];

  @Column({ type: 'jsonb', default: '{}' })
  parameters: Record<string, any>;

  @Column({ type: 'jsonb', default: '{}' })
  metadata: TemplateMetadata;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  rating: number;

  @Column({ type: 'int', default: 0 })
  ratingCount: number;

  @Column({ type: 'int', default: 0 })
  usageCount: number;

  @Column({ type: 'int', default: 0 })
  purchaseCount: number;

  @Column({ type: 'varchar', length: 50, default: '1.0.0' })
  currentVersion: string;

  @Column({ type: 'text', nullable: true })
  changeLog?: string;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'timestamp', nullable: true })
  lastUsedAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  moderatedAt?: Date;

  @Column({ type: 'uuid', nullable: true })
  moderatedBy?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relationships
  @ManyToOne(() => User, user => user.templates)
  @JoinColumn({ name: 'creatorId' })
  creator: User;

  @ManyToOne(() => Category, category => category.templates, { nullable: true })
  @JoinColumn({ name: 'categoryId' })
  category?: Category;

  @OneToMany(() => TemplateVersion, version => version.template, {
    cascade: true,
  })
  versions: TemplateVersion[];

  @OneToMany(() => TemplateEmbedding, embedding => embedding.template, {
    cascade: true,
  })
  embeddings: TemplateEmbedding[];

  @OneToMany(() => ModerationReview, review => review.template)
  moderationReviews: ModerationReview[];

  @OneToMany(() => TemplateUsage, usage => usage.template)
  usageHistory: TemplateUsage[];

  @OneToMany(() => TemplateRating, rating => rating.template)
  ratings: TemplateRating[];

  // Virtual properties
  get averageRating(): number {
    return this.ratingCount > 0 ? this.rating : 0;
  }

  get tagsDimensions(): TagDimensionsMetadata {
    return this.metadata.tags || {};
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

  get permissions(): TemplatePermissions {
    return this.metadata.permissions || this.getDefaultPermissions();
  }

  private getDefaultPermissions(): TemplatePermissions {
    return {
      canView:
        this.visibility === TemplateVisibility.Public
          ? Object.values(UserRole)
          : [UserRole.User],
      canEdit: [], // Only creator can edit
      canPurchase: this.isPremium,
      requiresSubscription: this.isPremium ? [MembershipTier.Starter] : [],
      priceUSD: this.priceUSD,
    };
  }
}
```

### Template Visibility Enumeration

```typescript
export enum TemplateVisibility {
  Private = 'PRIVATE', // Only creator can access
  TeamOnly = 'TEAM_ONLY', // Organization members only (future feature)
  Organization = 'ORGANIZATION', // Full organization access (future feature)
  Premium = 'PREMIUM', // Paid tier members only
  Public = 'PUBLIC', // All authenticated users
  Marketplace = 'MARKETPLACE', // Available for purchase
}
```

### Moderation Status Enumeration

```typescript
export enum ModerationStatus {
  Pending = 'PENDING', // Awaiting moderation
  AutoApproved = 'AUTO_APPROVED', // Passed AI filters automatically
  ManualReview = 'MANUAL_REVIEW', // Requires human review
  Approved = 'APPROVED', // Human moderator approved
  Rejected = 'REJECTED', // Rejected by moderator
  Flagged = 'FLAGGED', // Community reported, under review
  UnderReview = 'UNDER_REVIEW', // Currently being reviewed
}
```

### Template Metadata Interface

```typescript
export interface TemplateMetadata {
  tags: TagDimensionsMetadata;
  permissions: TemplatePermissions;
  qualityScore: number; // 0-1 AI-generated quality score
  contentFlags: string[]; // Any content warnings or flags
  searchKeywords: string[]; // Additional search terms
  creatorNotes: string; // Private notes for creator
  usageInstructions: string; // How to best use this template
  exampleOutputs: string[]; // URLs to example images
  lastOptimized: Date; // When embeddings were last updated
  embeddingVersion: string; // Version of embedding model used
}

export interface TemplatePermissions {
  canView: UserRole[];
  canEdit: UserRole[];
  canPurchase: boolean;
  requiresSubscription: MembershipTier[];
  priceUSD?: number;
}
```

### Tag Dimensions System

```typescript
export interface TagDimensionsMetadata {
  industryDomain: string[]; // Target industries and sectors
  applicationScenario: string[]; // Specific use cases and applications
  subjectContent: string[]; // Content types and subject matter
  artisticStyle: string[]; // Visual and artistic styles
  technicalParameters: string[]; // Technical specifications and quality
  emotionalAtmosphere: string[]; // Mood, feeling, and atmosphere
  generationModel: string[]; // Compatible AI models and platforms
}

// Validation arrays for tag values
export const VALID_TAG_VALUES = {
  industryDomain: [
    'gaming',
    'marketing',
    'education',
    'entertainment',
    'e-commerce',
    'healthcare',
    'technology',
    'finance',
    'real-estate',
    'fashion',
    'automotive',
    'travel',
    'food-beverage',
    'sports',
    'music',
    'publishing',
    'architecture',
    'interior-design',
    'product-design',
  ],

  applicationScenario: [
    'character-design',
    'landscape',
    'logo-design',
    'product-visualization',
    'concept-art',
    'illustration',
    'portrait',
    'architectural-rendering',
    'social-media',
    'advertisement',
    'book-cover',
    'game-asset',
    'ui-element',
    'pattern-design',
    'texture-creation',
    'background',
  ],

  subjectContent: [
    'person',
    'animal',
    'object',
    'vehicle',
    'building',
    'landscape',
    'abstract',
    'geometric',
    'organic',
    'mechanical',
    'fantasy-creature',
    'sci-fi-element',
    'historical',
    'futuristic',
    'nature',
    'urban',
    'interior',
    'food',
    'clothing',
    'jewelry',
    'weapon',
    'tool',
  ],

  artisticStyle: [
    'realistic',
    'photorealistic',
    'hyperrealistic',
    'stylized',
    'cartoon',
    'anime',
    'manga',
    'comic-book',
    'watercolor',
    'oil-painting',
    'digital-art',
    'pixel-art',
    'vector',
    'minimalist',
    'abstract',
    'surreal',
    'impressionist',
    'expressionist',
    'pop-art',
    'art-nouveau',
    'cyberpunk',
    'steampunk',
    'gothic',
    'baroque',
    'renaissance',
  ],

  technicalParameters: [
    'high-resolution',
    '4k',
    '8k',
    'hdr',
    'ray-tracing',
    'volumetric-lighting',
    'depth-of-field',
    'motion-blur',
    'film-grain',
    'vintage-filter',
    'black-and-white',
    'sepia',
    'high-contrast',
    'soft-lighting',
    'dramatic-lighting',
    'studio-lighting',
    'natural-lighting',
    'neon',
    'holographic',
    'translucent',
    'metallic',
    'matte',
    'glossy',
  ],

  emotionalAtmosphere: [
    'peaceful',
    'energetic',
    'mysterious',
    'dramatic',
    'romantic',
    'melancholic',
    'joyful',
    'intense',
    'calm',
    'chaotic',
    'dark',
    'bright',
    'warm',
    'cool',
    'nostalgic',
    'futuristic',
    'ancient',
    'magical',
    'realistic',
    'dreamy',
    'nightmare',
    'heroic',
    'villainous',
    'innocent',
    'mature',
  ],

  generationModel: [
    'midjourney',
    'dall-e-2',
    'dall-e-3',
    'stable-diffusion',
    'stable-diffusion-xl',
    'adobe-firefly',
    'google-imagen',
    'runwayml',
    'leonardo-ai',
    'artbreeder',
    'nightcafe',
    'craiyon',
    'bluewillow',
    'playground-ai',
    'jasper-art',
  ],
} as const;

// Type for accessing tag dimension keys
export type TagDimensionKey = keyof TagDimensionsMetadata;

// Helper functions for tag operations
export function validateTags(tags: TagDimensionsMetadata): {
  isValid: boolean;
  errors: string[];
} {
  const errors: string[] = [];

  for (const [dimension, values] of Object.entries(tags)) {
    if (!Array.isArray(values)) {
      errors.push(`${dimension} must be an array`);
      continue;
    }

    const validValues = VALID_TAG_VALUES[dimension as TagDimensionKey];
    if (!validValues) {
      errors.push(`Unknown tag dimension: ${dimension}`);
      continue;
    }

    const invalidTags = values.filter(
      tag => !validValues.includes(tag.toLowerCase())
    );
    if (invalidTags.length > 0) {
      errors.push(`Invalid tags in ${dimension}: ${invalidTags.join(', ')}`);
    }
  }

  return { isValid: errors.length === 0, errors };
}

export function normalizeTags(
  tags: TagDimensionsMetadata
): TagDimensionsMetadata {
  const normalized: TagDimensionsMetadata = {};

  for (const [dimension, values] of Object.entries(tags)) {
    if (Array.isArray(values)) {
      normalized[dimension as TagDimensionKey] = values
        .map(tag => tag.toLowerCase().trim())
        .filter((tag, index, arr) => arr.indexOf(tag) === index); // Remove duplicates
    }
  }

  return normalized;
}
```

### Template Version Entity

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { PromptTemplate } from './prompt-template.entity';

@Entity('template_versions')
@Index(['templateId', 'version'])
@Index(['createdAt'])
export class TemplateVersion {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  templateId: string;

  @Column({ type: 'varchar', length: 50 })
  version: string;

  @Column({ type: 'varchar', length: 200 })
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text' })
  promptText: string;

  @Column({ type: 'jsonb', default: '{}' })
  metadata: TemplateMetadata;

  @Column({ type: 'text', nullable: true })
  changeLog?: string;

  @Column({ type: 'varchar', length: 100 })
  changeType: VersionChangeType;

  @Column({ type: 'uuid', nullable: true })
  previousVersionId?: string;

  @Column({ type: 'boolean', default: false })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  // Relationships
  @ManyToOne(() => PromptTemplate, template => template.versions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'templateId' })
  template: PromptTemplate;

  // Helper methods
  get semanticVersion(): { major: number; minor: number; patch: number } {
    const parts = this.version.split('.').map(Number);
    return {
      major: parts[0] || 1,
      minor: parts[1] || 0,
      patch: parts[2] || 0,
    };
  }

  static generateNextVersion(
    currentVersion: string,
    changeType: VersionChangeType
  ): string {
    const current = currentVersion.split('.').map(Number);
    let [major, minor, patch] = current;

    switch (changeType) {
      case VersionChangeType.Major:
        major += 1;
        minor = 0;
        patch = 0;
        break;
      case VersionChangeType.Minor:
        minor += 1;
        patch = 0;
        break;
      case VersionChangeType.Patch:
        patch += 1;
        break;
    }

    return `${major}.${minor}.${patch}`;
  }
}

export enum VersionChangeType {
  Major = 'MAJOR', // Breaking changes, completely new prompt
  Minor = 'MINOR', // New features, significant improvements
  Patch = 'PATCH', // Bug fixes, minor tweaks
}
```

### Template Embedding Entity

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { PromptTemplate } from './prompt-template.entity';

@Entity('template_embeddings')
@Index(['templateId'])
@Index(['embeddingType'])
export class TemplateEmbedding {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  templateId: string;

  @Column({
    type: 'enum',
    enum: EmbeddingType,
    default: EmbeddingType.Title,
  })
  embeddingType: EmbeddingType;

  @Column({ type: 'text' })
  originalText: string;

  @Column({ type: 'vector', length: 1536 }) // OpenAI ada-002 dimensions
  embedding: number[];

  @Column({ type: 'varchar', length: 50, default: 'text-embedding-ada-002' })
  modelVersion: string;

  @Column({ type: 'int' })
  tokenCount: number;

  @Column({ type: 'jsonb', default: '{}' })
  metadata: EmbeddingMetadata;

  @CreateDateColumn()
  createdAt: Date;

  // Relationships
  @ManyToOne(() => PromptTemplate, template => template.embeddings, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'templateId' })
  template: PromptTemplate;

  // Helper methods
  static calculateCosineSimilarity(
    embedding1: number[],
    embedding2: number[]
  ): number {
    if (embedding1.length !== embedding2.length) {
      throw new Error('Embeddings must have the same dimension');
    }

    let dotProduct = 0;
    let norm1 = 0;
    let norm2 = 0;

    for (let i = 0; i < embedding1.length; i++) {
      dotProduct += embedding1[i] * embedding2[i];
      norm1 += embedding1[i] * embedding1[i];
      norm2 += embedding2[i] * embedding2[i];
    }

    return dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
  }
}

export enum EmbeddingType {
  Title = 'TITLE',
  Description = 'DESCRIPTION',
  PromptText = 'PROMPT_TEXT',
  Combined = 'COMBINED', // Title + Description + Prompt
  Tags = 'TAGS', // Tag-based semantic representation
}

export interface EmbeddingMetadata {
  processingTime: number; // Time taken to generate embedding (ms)
  apiCost: number; // Cost in USD for API call
  retryCount: number; // Number of retries if failed
  qualityScore: number; // 0-1 quality assessment
  lastUpdated: Date; // When this embedding was last refreshed
}
```

### Moderation Review Entity

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { PromptTemplate } from './prompt-template.entity';
import { User } from './user.entity';

@Entity('moderation_reviews')
@Index(['templateId'])
@Index(['reviewerId'])
@Index(['status'])
@Index(['createdAt'])
export class ModerationReview {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  templateId: string;

  @Column({ type: 'uuid', nullable: true })
  reviewerId?: string;

  @Column({
    type: 'enum',
    enum: ModerationStatus,
    default: ModerationStatus.Pending,
  })
  status: ModerationStatus;

  @Column({
    type: 'enum',
    enum: ReviewType,
    default: ReviewType.Initial,
  })
  reviewType: ReviewType;

  @Column({ type: 'decimal', precision: 3, scale: 2, nullable: true })
  aiConfidenceScore?: number;

  @Column({ type: 'jsonb', default: '[]' })
  aiFlags: string[];

  @Column({ type: 'jsonb', default: '{}' })
  aiAnalysis: AIAnalysisResult;

  @Column({ type: 'text', nullable: true })
  reviewerNotes?: string;

  @Column({ type: 'text', nullable: true })
  rejectionReason?: string;

  @Column({ type: 'jsonb', default: '[]' })
  flaggedContent: string[];

  @Column({ type: 'boolean', default: false })
  requiresSecondReview: boolean;

  @Column({ type: 'int', default: 0 })
  appealCount: number;

  @Column({ type: 'timestamp', nullable: true })
  reviewedAt?: Date;

  @CreateDateColumn()
  createdAt: Date;

  // Relationships
  @ManyToOne(() => PromptTemplate, template => template.moderationReviews, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'templateId' })
  template: PromptTemplate;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'reviewerId' })
  reviewer?: User;

  // Helper methods
  get isAutoApproved(): boolean {
    return this.status === ModerationStatus.AutoApproved;
  }

  get requiresHumanReview(): boolean {
    return (
      !this.aiConfidenceScore ||
      this.aiConfidenceScore < 0.95 ||
      this.aiFlags.length > 0 ||
      this.requiresSecondReview
    );
  }

  get processingTimeHours(): number {
    if (!this.reviewedAt) return 0;
    return (
      (this.reviewedAt.getTime() - this.createdAt.getTime()) / (1000 * 60 * 60)
    );
  }
}

export enum ReviewType {
  Initial = 'INITIAL', // First review of new template
  Update = 'UPDATE', // Review after template modification
  Appeal = 'APPEAL', // Review after rejection appeal
  Community = 'COMMUNITY', // Review triggered by community report
  Periodic = 'PERIODIC', // Scheduled re-review of approved content
}

export interface AIAnalysisResult {
  contentQuality: number; // 0-1 overall quality score
  appropriateness: number; // 0-1 content appropriateness score
  originalityScore: number; // 0-1 estimated originality
  coherenceScore: number; // 0-1 prompt coherence and clarity
  detectedLanguage: string; // Primary language detected
  readabilityScore: number; // 0-1 readability assessment
  technicalQuality: number; // 0-1 technical specification quality
  commercialViability: number; // 0-1 estimated commercial value
  flaggedTerms: string[]; // Specific terms that triggered flags
  suggestedTags: string[]; // AI-suggested tags for better categorization
  improvementSuggestions: string[]; // Suggestions for content improvement
}
```

### Template Usage Tracking

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { PromptTemplate } from './prompt-template.entity';
import { User } from './user.entity';

@Entity('template_usage')
@Index(['templateId'])
@Index(['userId'])
@Index(['createdAt'])
@Index(['usageType'])
export class TemplateUsage {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  templateId: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({
    type: 'enum',
    enum: UsageType,
    default: UsageType.Generation,
  })
  usageType: UsageType;

  @Column({ type: 'jsonb', default: '{}' })
  parameters: Record<string, any>;

  @Column({ type: 'jsonb', default: '{}' })
  metadata: UsageMetadata;

  @Column({ type: 'boolean', default: true })
  success: boolean;

  @Column({ type: 'text', nullable: true })
  errorMessage?: string;

  @CreateDateColumn()
  createdAt: Date;

  // Relationships
  @ManyToOne(() => PromptTemplate, template => template.usageHistory, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'templateId' })
  template: PromptTemplate;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;
}

export enum UsageType {
  View = 'VIEW', // Template viewed/accessed
  Generation = 'GENERATION', // Used for image generation
  Copy = 'COPY', // Template copied/forked
  Purchase = 'PURCHASE', // Template purchased
  Favorite = 'FAVORITE', // Added to favorites
  Share = 'SHARE', // Template shared
}

export interface UsageMetadata {
  sessionId: string; // User session identifier
  userAgent: string; // Browser/client information
  referrer?: string; // How user found the template
  duration?: number; // Time spent using template (seconds)
  generationParams?: any; // Parameters used for generation
  outputQuality?: number; // User-rated output quality (0-1)
  deviceType: 'desktop' | 'mobile' | 'tablet';
  location?: string; // Geographic location (if available)
}
```

### Template Rating System

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { PromptTemplate } from './prompt-template.entity';
import { User } from './user.entity';

@Entity('template_ratings')
@Index(['templateId'])
@Index(['userId'])
@Index(['rating'])
@Index(['createdAt'])
export class TemplateRating {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  templateId: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'decimal', precision: 2, scale: 1 })
  rating: number; // 1.0 - 5.0

  @Column({ type: 'text', nullable: true })
  review?: string;

  @Column({ type: 'jsonb', default: '{}' })
  criteria: RatingCriteria;

  @Column({ type: 'boolean', default: false })
  isVerifiedPurchase: boolean;

  @Column({ type: 'boolean', default: true })
  isPublic: boolean;

  @Column({ type: 'int', default: 0 })
  helpfulVotes: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relationships
  @ManyToOne(() => PromptTemplate, template => template.ratings, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'templateId' })
  template: PromptTemplate;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;
}

export interface RatingCriteria {
  quality: number; // Output quality (1-5)
  easeOfUse: number; // How easy to use (1-5)
  versatility: number; // How versatile the template is (1-5)
  value: number; // Value for money (1-5)
  originality: number; // How original/unique (1-5)
  documentation: number; // Quality of instructions (1-5)
}
```

### Category Entity

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { PromptTemplate } from './prompt-template.entity';

@Entity('categories')
@Index(['name'], { unique: true })
@Index(['isActive'])
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'varchar', length: 200, nullable: true })
  icon?: string;

  @Column({ type: 'varchar', length: 7, nullable: true })
  color?: string; // Hex color code

  @Column({ type: 'int', default: 0 })
  sortOrder: number;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'int', default: 0 })
  templateCount: number;

  @Column({ type: 'jsonb', default: '{}' })
  metadata: CategoryMetadata;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relationships
  @OneToMany(() => PromptTemplate, template => template.category)
  templates: PromptTemplate[];
}

export interface CategoryMetadata {
  popularTags: string[]; // Most used tags in this category
  averageRating: number; // Average rating of templates in category
  featuredTemplates: string[]; // IDs of featured templates
  relatedCategories: string[]; // IDs of related categories
  searchKeywords: string[]; // Additional search terms
}
```

## Data Transfer Objects (DTOs)

### Template Creation and Update DTOs

```typescript
import {
  IsString,
  IsOptional,
  IsArray,
  IsNumber,
  IsBoolean,
  IsUUID,
  IsEnum,
  ValidateNested,
  IsObject,
  Min,
  Max,
  ArrayMaxSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateTemplateDto {
  @ApiProperty({
    example: 'Cyberpunk Character Portrait',
    description: 'Template title',
  })
  @IsString()
  @Length(5, 200)
  title: string;

  @ApiProperty({
    example:
      'Creates stunning cyberpunk character portraits with neon lighting',
    description: 'Template description',
  })
  @IsString()
  @Length(20, 1000)
  description: string;

  @ApiProperty({
    example:
      'A highly detailed portrait of a [character] in cyberpunk style...',
    description: 'The actual prompt text',
  })
  @IsString()
  @Length(10, 5000)
  promptText: string;

  @ApiPropertyOptional({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiPropertyOptional({
    example: TemplateVisibility.Public,
    enum: TemplateVisibility,
    description: 'Template visibility level',
  })
  @IsOptional()
  @IsEnum(TemplateVisibility)
  visibility?: TemplateVisibility;

  @ApiPropertyOptional({ example: 9.99, description: 'Price in USD' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(999.99)
  priceUSD?: number;

  @ApiPropertyOptional({
    example: ['midjourney', 'dall-e-3'],
    description: 'Compatible AI models',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(10)
  modelCompatibility?: string[];

  @ApiPropertyOptional({
    type: 'object',
    description: 'Generation parameters',
  })
  @IsOptional()
  @IsObject()
  parameters?: Record<string, any>;

  @ApiPropertyOptional({
    type: 'object',
    description: 'Template metadata including tags',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => TemplateMetadataDto)
  metadata?: TemplateMetadataDto;
}

export class TemplateMetadataDto {
  @ApiPropertyOptional({
    type: 'object',
    description: '7-dimensional tag system',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => TagDimensionsDto)
  tags?: TagDimensionsDto;

  @ApiPropertyOptional({
    type: 'object',
    description: 'Permission settings',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => TemplatePermissionsDto)
  permissions?: TemplatePermissionsDto;

  @ApiPropertyOptional({ example: 0.95, description: 'AI quality score' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  qualityScore?: number;

  @ApiPropertyOptional({
    example: ['family-friendly'],
    description: 'Content flags',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  contentFlags?: string[];

  @ApiPropertyOptional({
    example: ['portrait', 'character', 'cyberpunk'],
    description: 'Additional search keywords',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(20)
  searchKeywords?: string[];

  @ApiPropertyOptional({
    example: 'Use high strength settings for best results',
    description: 'Private notes for creator',
  })
  @IsOptional()
  @IsString()
  @Length(0, 1000)
  creatorNotes?: string;

  @ApiPropertyOptional({
    example: 'Works best with strength 0.8-1.0, CFG scale 7-12',
    description: 'Usage instructions for users',
  })
  @IsOptional()
  @IsString()
  @Length(0, 500)
  usageInstructions?: string;

  @ApiPropertyOptional({
    example: ['https://example.com/image1.jpg'],
    description: 'Example output images',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(5)
  exampleOutputs?: string[];
}

export class TagDimensionsDto {
  @ApiPropertyOptional({
    example: ['gaming', 'entertainment'],
    description: 'Industry domains',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(5)
  industryDomain?: string[];

  @ApiPropertyOptional({
    example: ['character-design', 'concept-art'],
    description: 'Application scenarios',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(5)
  applicationScenario?: string[];

  @ApiPropertyOptional({
    example: ['person', 'fantasy-creature'],
    description: 'Subject content types',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(5)
  subjectContent?: string[];

  @ApiPropertyOptional({
    example: ['cyberpunk', 'realistic'],
    description: 'Artistic styles',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(5)
  artisticStyle?: string[];

  @ApiPropertyOptional({
    example: ['4k', 'dramatic-lighting'],
    description: 'Technical parameters',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(5)
  technicalParameters?: string[];

  @ApiPropertyOptional({
    example: ['dramatic', 'futuristic'],
    description: 'Emotional atmosphere',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(5)
  emotionalAtmosphere?: string[];

  @ApiPropertyOptional({
    example: ['midjourney', 'dall-e-3'],
    description: 'Compatible generation models',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  @ArrayMaxSize(5)
  generationModel?: string[];
}

export class TemplatePermissionsDto {
  @ApiPropertyOptional({
    example: [UserRole.User, UserRole.Moderator],
    description: 'Roles that can view this template',
  })
  @IsOptional()
  @IsArray()
  @IsEnum(UserRole, { each: true })
  canView?: UserRole[];

  @ApiPropertyOptional({
    example: [],
    description: 'Roles that can edit this template (empty = creator only)',
  })
  @IsOptional()
  @IsArray()
  @IsEnum(UserRole, { each: true })
  canEdit?: UserRole[];

  @ApiPropertyOptional({
    example: true,
    description: 'Whether template can be purchased',
  })
  @IsOptional()
  @IsBoolean()
  canPurchase?: boolean;

  @ApiPropertyOptional({
    example: [MembershipTier.Professional],
    description: 'Required membership tiers',
  })
  @IsOptional()
  @IsArray()
  @IsEnum(MembershipTier, { each: true })
  requiresSubscription?: MembershipTier[];

  @ApiPropertyOptional({ example: 9.99, description: 'Price in USD' })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(999.99)
  priceUSD?: number;
}
```

### Search and Query DTOs

```typescript
export class TemplateSearchDto {
  @ApiPropertyOptional({
    example: 'cyberpunk character',
    description: 'Search query text',
  })
  @IsOptional()
  @IsString()
  @Length(1, 200)
  query?: string;

  @ApiPropertyOptional({ example: '123e4567-e89b-12d3-a456-426614174000' })
  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @ApiPropertyOptional({
    type: 'object',
    description: 'Tag-based filtering',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => TagDimensionsDto)
  tags?: TagDimensionsDto;

  @ApiPropertyOptional({
    example: ['midjourney', 'dall-e-3'],
    description: 'Compatible models filter',
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  modelCompatibility?: string[];

  @ApiPropertyOptional({ example: 0, description: 'Minimum price' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minPrice?: number;

  @ApiPropertyOptional({ example: 50, description: 'Maximum price' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @ApiPropertyOptional({ example: 4.0, description: 'Minimum rating' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(5)
  minRating?: number;

  @ApiPropertyOptional({
    example: TemplateVisibility.Public,
    enum: TemplateVisibility,
    description: 'Visibility filter',
  })
  @IsOptional()
  @IsEnum(TemplateVisibility)
  visibility?: TemplateVisibility;

  @ApiPropertyOptional({ example: 20, description: 'Results per page' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiPropertyOptional({ example: 0, description: 'Results offset' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  offset?: number;

  @ApiPropertyOptional({
    example: 'relevance',
    enum: ['relevance', 'rating', 'usage', 'created_at', 'updated_at', 'price'],
    description: 'Sort criteria',
  })
  @IsOptional()
  @IsEnum(['relevance', 'rating', 'usage', 'created_at', 'updated_at', 'price'])
  sortBy?: string;

  @ApiPropertyOptional({
    example: 'desc',
    enum: ['asc', 'desc'],
    description: 'Sort order',
  })
  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc';

  @ApiPropertyOptional({
    example: 0.8,
    description: 'Minimum similarity threshold for semantic search',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  similarityThreshold?: number;

  @ApiPropertyOptional({
    example: true,
    description: 'Include embedding-based semantic search',
  })
  @IsOptional()
  @IsBoolean()
  useSemanticSearch?: boolean;
}

export class SimilarTemplatesDto {
  @ApiProperty({
    example: 'A detailed portrait of a cyberpunk character...',
    description: 'Prompt text to find similar templates for',
  })
  @IsString()
  @Length(10, 5000)
  promptText: string;

  @ApiPropertyOptional({
    example: 10,
    description: 'Maximum number of results',
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(50)
  limit?: number;

  @ApiPropertyOptional({
    example: 0.7,
    description: 'Minimum similarity threshold',
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  threshold?: number;

  @ApiPropertyOptional({
    example: true,
    description: 'Include tag-based similarity',
  })
  @IsOptional()
  @IsBoolean()
  includeTagSimilarity?: boolean;
}
```

### Response DTOs

```typescript
export class TemplateResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ example: 'Cyberpunk Character Portrait' })
  title: string;

  @ApiProperty({ example: 'Creates stunning cyberpunk character portraits...' })
  description: string;

  @ApiProperty({ example: 'A highly detailed portrait of a [character]...' })
  promptText: string;

  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  creatorId: string;

  @ApiPropertyOptional({ example: '123e4567-e89b-12d3-a456-426614174000' })
  categoryId?: string;

  @ApiProperty({ enum: TemplateVisibility, example: TemplateVisibility.Public })
  visibility: TemplateVisibility;

  @ApiProperty({ enum: ModerationStatus, example: ModerationStatus.Approved })
  moderationStatus: ModerationStatus;

  @ApiProperty({ example: true })
  isPublic: boolean;

  @ApiPropertyOptional({ example: 9.99 })
  priceUSD?: number;

  @ApiProperty({ example: ['midjourney', 'dall-e-3'] })
  modelCompatibility: string[];

  @ApiProperty({ type: 'object' })
  parameters: Record<string, any>;

  @ApiProperty({ type: 'object' })
  metadata: TemplateMetadata;

  @ApiProperty({ example: 4.5 })
  rating: number;

  @ApiProperty({ example: 42 })
  ratingCount: number;

  @ApiProperty({ example: 150 })
  usageCount: number;

  @ApiProperty({ example: 5 })
  purchaseCount: number;

  @ApiProperty({ example: '1.2.0' })
  currentVersion: string;

  @ApiProperty({ example: true })
  isActive: boolean;

  @ApiPropertyOptional({ example: '2024-01-20T15:30:00Z' })
  lastUsedAt?: Date;

  @ApiProperty({ example: '2024-01-15T10:30:00Z' })
  createdAt: Date;

  @ApiProperty({ example: '2024-01-20T14:20:00Z' })
  updatedAt: Date;

  @ApiPropertyOptional({ type: 'object' })
  creator?: {
    id: string;
    firstName: string;
    lastName: string;
    avatar?: string;
  };

  @ApiPropertyOptional({ type: 'object' })
  category?: {
    id: string;
    name: string;
    icon?: string;
  };
}

export class TemplateSearchResultDto {
  @ApiProperty({ type: [TemplateResponseDto] })
  templates: TemplateResponseDto[];

  @ApiProperty({ example: 150 })
  total: number;

  @ApiProperty({ example: 20 })
  limit: number;

  @ApiProperty({ example: 0 })
  offset: number;

  @ApiPropertyOptional({
    type: 'object',
    description: 'Search performance metrics',
  })
  searchMetrics?: {
    queryTime: number;
    embeddingTime?: number;
    filterTime: number;
    totalTime: number;
  };
}

export class SimilarTemplateDto extends TemplateResponseDto {
  @ApiProperty({ example: 0.92, description: 'Similarity score (0-1)' })
  similarityScore: number;

  @ApiProperty({
    type: 'object',
    description: 'Details about what made this template similar',
  })
  matchDetails: {
    embeddingSimilarity: number;
    tagSimilarity: number;
    textSimilarity: number;
    overallScore: number;
  };
}
```

This comprehensive data model provides the foundation for the Template
Management System with complete TypeScript typing, database relationships,
validation rules, and integration with OpenAI embeddings. All entities follow
NestJS best practices and include proper indexing for optimal performance.
