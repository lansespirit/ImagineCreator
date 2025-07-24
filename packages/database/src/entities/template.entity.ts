/**
 * @fileoverview Template Entity
 * 
 * Comprehensive template management system with versioning, categorization,
 * customization options, and usage analytics for AI image generation.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  ManyToMany,
  JoinColumn,
  JoinTable,
  Index
} from 'typeorm';

import {
  TemplateCategory,
  TemplateStatus,
  TemplateType,
  ImageQuality,
  EntityStatus,
  ContentRating,
  AIModel
} from '@imagine-creator/shared';

import { User } from './user.entity';
import { TemplateVersion } from './template-version.entity';
import { TemplateUsage } from './template-usage.entity';
import { TemplateTag } from './template-tag.entity';
import { GenerationTask } from './generation-task.entity';

@Entity('templates')
@Index(['category', 'status', 'isPublic'])
@Index(['createdBy', 'status'])
@Index(['slug'], { unique: true })
@Index(['popularity', 'createdAt'])
@Index(['status', 'isPublic', 'contentRating'])
export class Template {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  // Basic Information
  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'varchar', length: 250, unique: true })
  slug!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ name: 'short_description', type: 'varchar', length: 500, nullable: true })
  shortDescription?: string;

  // Template Configuration
  @Column({ type: 'enum', enum: TemplateCategory })
  category!: TemplateCategory;

  @Column({ type: 'enum', enum: TemplateType })
  type!: TemplateType;

  @Column({ type: 'enum', enum: TemplateStatus, default: TemplateStatus.DRAFT })
  status!: TemplateStatus;

  @Column({ name: 'content_rating', type: 'enum', enum: ContentRating, default: ContentRating.GENERAL })
  contentRating!: ContentRating;

  // Prompt and Generation Settings
  @Column({ name: 'base_prompt', type: 'text' })
  basePrompt!: string;

  @Column({ name: 'negative_prompt', type: 'text', nullable: true })
  negativePrompt?: string;

  @Column({ name: 'style_modifiers', type: 'jsonb', default: '[]' })
  styleModifiers!: string[];

  @Column({ name: 'recommended_models', type: 'jsonb', default: '[]' })
  recommendedModels!: AIModel[];

  @Column({ name: 'default_parameters', type: 'jsonb' })
  defaultParameters!: {
    width: number;
    height: number;
    quality: ImageQuality;
    steps?: number;
    guidance?: number;
    seed?: number;
    scheduler?: string;
    strength?: number;
  };

  // Customization Options
  @Column({ name: 'customizable_fields', type: 'jsonb', default: '[]' })
  customizableFields!: Array<{
    name: string;
    label: string;
    type: 'text' | 'select' | 'number' | 'boolean' | 'color' | 'slider';
    placeholder?: string;
    defaultValue?: any;
    options?: Array<{ label: string; value: any }>;
    required: boolean;
    validation?: {
      min?: number;
      max?: number;
      pattern?: string;
      minLength?: number;
      maxLength?: number;
    };
    description?: string;
  }>;

  @Column({ name: 'variable_placeholders', type: 'jsonb', default: '{}' })
  variablePlaceholders!: Record<string, {
    label: string;
    description: string;
    examples: string[];
    required: boolean;
    defaultValue?: string;
  }>;

  // Visual Assets
  @Column({ name: 'preview_image_url', type: 'text', nullable: true })
  previewImageUrl?: string;

  @Column({ name: 'thumbnail_url', type: 'text', nullable: true })
  thumbnailUrl?: string;

  @Column({ name: 'example_images', type: 'jsonb', default: '[]' })
  exampleImages!: Array<{
    url: string;
    alt: string;
    parameters?: Record<string, any>;
    generatedWith?: string;
  }>;

  @Column({ name: 'gallery_images', type: 'jsonb', default: '[]' })
  galleryImages!: Array<{
    url: string;
    thumbnailUrl: string;
    title?: string;
    description?: string;
    likes: number;
    createdBy?: string;
    createdAt: Date;
  }>;

  // Publication and Access
  @Column({ name: 'is_public', type: 'boolean', default: false })
  isPublic!: boolean;

  @Column({ name: 'is_featured', type: 'boolean', default: false })
  isFeatured!: boolean;

  @Column({ name: 'is_premium', type: 'boolean', default: false })
  isPremium!: boolean;

  @Column({ name: 'price', type: 'decimal', precision: 10, scale: 2, nullable: true })
  price?: number;

  @Column({ name: 'license_type', type: 'varchar', length: 50, default: 'standard' })
  licenseType!: string;

  @Column({ name: 'usage_restrictions', type: 'jsonb', default: '{}' })
  usageRestrictions!: {
    commercial?: boolean;
    attribution?: boolean;
    modification?: boolean;
    distribution?: boolean;
    maxUsagePerMonth?: number;
  };

  // User and Social
  @Column({ name: 'created_by', type: 'uuid' })
  createdBy!: string;

  @Column({ name: 'verified_by', type: 'uuid', nullable: true })
  verifiedBy?: string;

  @Column({ name: 'verified_at', type: 'timestamp', nullable: true })
  verifiedAt?: Date;

  @Column({ name: 'likes_count', type: 'int', default: 0 })
  likesCount!: number;

  @Column({ name: 'usage_count', type: 'int', default: 0 })
  usageCount!: number;

  @Column({ name: 'views_count', type: 'int', default: 0 })
  viewsCount!: number;

  @Column({ name: 'downloads_count', type: 'int', default: 0 })
  downloadsCount!: number;

  @Column({ name: 'rating_average', type: 'decimal', precision: 3, scale: 2, default: 0 })
  ratingAverage!: number;

  @Column({ name: 'rating_count', type: 'int', default: 0 })
  ratingCount!: number;

  @Column({ type: 'decimal', precision: 8, scale: 6, default: 0 })
  popularity!: number;

  // Versioning
  @Column({ name: 'current_version', type: 'varchar', length: 20, default: '1.0.0' })
  currentVersion!: string;

  @Column({ name: 'version_notes', type: 'text', nullable: true })
  versionNotes?: string;

  @Column({ name: 'parent_template_id', type: 'uuid', nullable: true })
  parentTemplateId?: string;

  @Column({ name: 'is_fork', type: 'boolean', default: false })
  isFork!: boolean;

  @Column({ name: 'fork_source_id', type: 'uuid', nullable: true })
  forkSourceId?: string;

  // SEO and Discovery
  @Column({ name: 'seo_title', type: 'varchar', length: 200, nullable: true })
  seoTitle?: string;

  @Column({ name: 'seo_description', type: 'text', nullable: true })
  seoDescription?: string;

  @Column({ name: 'search_keywords', type: 'jsonb', default: '[]' })
  searchKeywords!: string[];

  @Column({ name: 'suggested_tags', type: 'jsonb', default: '[]' })
  suggestedTags!: string[];

  // Quality and Moderation
  @Column({ name: 'quality_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  qualityScore?: number;

  @Column({ name: 'moderation_status', type: 'enum', enum: EntityStatus, default: EntityStatus.PENDING })
  moderationStatus!: EntityStatus;

  @Column({ name: 'moderation_notes', type: 'text', nullable: true })
  moderationNotes?: string;

  @Column({ name: 'content_warnings', type: 'jsonb', default: '[]' })
  contentWarnings!: string[];

  // Analytics and Performance
  @Column({ name: 'performance_metrics', type: 'jsonb', default: '{}' })
  performanceMetrics!: {
    averageGenerationTime?: number;
    successRate?: number;
    userSatisfactionScore?: number;
    averageRating?: number;
    conversionRate?: number;
    revenueGenerated?: number;
  };

  @Column({ name: 'last_used_at', type: 'timestamp', nullable: true })
  lastUsedAt?: Date;

  @Column({ name: 'last_updated_by', type: 'uuid', nullable: true })
  lastUpdatedBy?: string;

  // Metadata
  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    sourceInfo?: {
      originalAuthor?: string;
      originalUrl?: string;
      adaptedFrom?: string;
    };
    technicalInfo?: {
      optimalModels?: string[];
      recommendedSettings?: Record<string, any>;
      compatibility?: string[];
    };
    marketingInfo?: {
      targetAudience?: string[];
      useCases?: string[];
      industryCategories?: string[];
    };
    experimentalFeatures?: string[];
    aiGeneratedContent?: boolean;
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @ManyToOne(() => User, user => user.templates, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'created_by' })
  creator!: User;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'verified_by' })
  verifier?: User;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'last_updated_by' })
  lastUpdater?: User;

  @ManyToOne(() => Template, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'parent_template_id' })
  parentTemplate?: Template;

  @ManyToOne(() => Template, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'fork_source_id' })
  forkSource?: Template;

  @OneToMany(() => TemplateVersion, version => version.template, { cascade: true })
  versions!: TemplateVersion[];

  @OneToMany(() => TemplateUsage, usage => usage.template, { cascade: true })
  usageHistory!: TemplateUsage[];

  @OneToMany(() => GenerationTask, task => task.template)
  generationTasks!: GenerationTask[];

  @ManyToMany(() => TemplateTag, tag => tag.templates, { cascade: true })
  @JoinTable({
    name: 'template_tag_relations',
    joinColumn: { name: 'template_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'tag_id', referencedColumnName: 'id' }
  })
  tags!: TemplateTag[];

  // Business Logic Methods
  updatePopularity(): void {
    // Complex popularity algorithm considering multiple factors
    const recencyWeight = this.calculateRecencyWeight();
    const engagementScore = this.calculateEngagementScore();
    const qualityScore = this.qualityScore || 0.5;
    const usageScore = Math.min(1, this.usageCount / 1000);
    
    this.popularity = (
      recencyWeight * 0.2 +
      engagementScore * 0.3 +
      qualityScore * 0.25 +
      usageScore * 0.25
    );
  }

  private calculateRecencyWeight(): number {
    const daysSinceCreation = (Date.now() - this.createdAt.getTime()) / (1000 * 60 * 60 * 24);
    const daysSinceUpdate = (Date.now() - this.updatedAt.getTime()) / (1000 * 60 * 60 * 24);
    
    // Newer templates get higher scores, with diminishing returns
    const creationScore = Math.max(0, 1 - daysSinceCreation / 365);
    const updateScore = Math.max(0, 1 - daysSinceUpdate / 180);
    
    return Math.max(creationScore, updateScore * 0.5);
  }

  private calculateEngagementScore(): number {
    const totalEngagements = this.likesCount + this.viewsCount * 0.1 + this.downloadsCount * 0.5;
    const engagementRate = this.viewsCount > 0 ? totalEngagements / this.viewsCount : 0;
    
    return Math.min(1, engagementRate);
  }

  incrementUsage(): void {
    this.usageCount++;
    this.lastUsedAt = new Date();
    this.updatePopularity();
  }

  incrementViews(): void {
    this.viewsCount++;
    this.updatePopularity();
  }

  incrementDownloads(): void {
    this.downloadsCount++;
    this.updatePopularity();
  }

  addRating(rating: number): void {
    const newTotal = (this.ratingAverage * this.ratingCount) + rating;
    this.ratingCount++;
    this.ratingAverage = newTotal / this.ratingCount;
    this.updatePopularity();
  }

  addLike(): void {
    this.likesCount++;
    this.updatePopularity();
  }

  removeLike(): void {
    this.likesCount = Math.max(0, this.likesCount - 1);
    this.updatePopularity();
  }

  canBeUsedByUser(userId: string, isPremiumUser: boolean = false): boolean {
    if (!this.isPublic && this.createdBy !== userId) return false;
    if (this.status !== TemplateStatus.PUBLISHED) return false;
    if (this.moderationStatus !== EntityStatus.ACTIVE) return false;
    if (this.isPremium && !isPremiumUser) return false;
    
    return true;
  }

  generatePromptWithVariables(variables: Record<string, any>): string {
    let prompt = this.basePrompt;
    
    // Replace variable placeholders
    Object.entries(variables).forEach(([key, value]) => {
      const placeholder = `{{${key}}}`;
      prompt = prompt.replace(new RegExp(placeholder, 'g'), String(value));
    });
    
    // Add style modifiers if specified
    if (this.styleModifiers.length > 0) {
      prompt += `, ${this.styleModifiers.join(', ')}`;
    }
    
    return prompt;
  }

  validateCustomFields(data: Record<string, any>): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    this.customizableFields.forEach(field => {
      const value = data[field.name];
      
      if (field.required && (value === undefined || value === null || value === '')) {
        errors.push(`${field.label} is required`);
        return;
      }
      
      if (value !== undefined && field.validation) {
        const validation = field.validation;
        
        if (field.type === 'text' || field.type === 'select') {
          const strValue = String(value);
          if (validation.minLength && strValue.length < validation.minLength) {
            errors.push(`${field.label} must be at least ${validation.minLength} characters`);
          }
          if (validation.maxLength && strValue.length > validation.maxLength) {
            errors.push(`${field.label} must be no more than ${validation.maxLength} characters`);
          }
          if (validation.pattern && !new RegExp(validation.pattern).test(strValue)) {
            errors.push(`${field.label} format is invalid`);
          }
        }
        
        if (field.type === 'number' || field.type === 'slider') {
          const numValue = Number(value);
          if (validation.min !== undefined && numValue < validation.min) {
            errors.push(`${field.label} must be at least ${validation.min}`);
          }
          if (validation.max !== undefined && numValue > validation.max) {
            errors.push(`${field.label} must be no more than ${validation.max}`);
          }
        }
      }
    });
    
    return { isValid: errors.length === 0, errors };
  }

  createFork(userId: string, title: string, description?: string): Partial<Template> {
    return {
      title,
      description: description || `Fork of ${this.title}`,
      slug: `${this.slug}-fork-${Date.now()}`,
      category: this.category,
      type: this.type,
      basePrompt: this.basePrompt,
      negativePrompt: this.negativePrompt,
      styleModifiers: [...this.styleModifiers],
      recommendedModels: [...this.recommendedModels],
      defaultParameters: { ...this.defaultParameters },
      customizableFields: JSON.parse(JSON.stringify(this.customizableFields)),
      variablePlaceholders: { ...this.variablePlaceholders },
      createdBy: userId,
      isFork: true,
      forkSourceId: this.id,
      status: TemplateStatus.DRAFT,
      isPublic: false,
      contentRating: this.contentRating
    };
  }

  updateVersion(newVersion: string, notes?: string): void {
    this.currentVersion = newVersion;
    this.versionNotes = notes;
  }

  addExampleImage(url: string, alt: string, parameters?: Record<string, any>): void {
    this.exampleImages.push({
      url,
      alt,
      parameters,
      generatedWith: parameters?.model || 'unknown'
    });
  }

  addGalleryImage(
    url: string,
    thumbnailUrl: string,
    title?: string,
    description?: string,
    createdBy?: string
  ): void {
    this.galleryImages.push({
      url,
      thumbnailUrl,
      title,
      description,
      likes: 0,
      createdBy,
      createdAt: new Date()
    });
  }

  getUsageThisMonth(): number {
    // This would typically query the usage history
    // For now, return a calculated estimate
    return Math.floor(this.usageCount / 12); // Rough monthly average
  }

  canBeModified(userId: string, isAdmin: boolean = false): boolean {
    return this.createdBy === userId || isAdmin;
  }

  getTemplateStats(): {
    usage: { total: number; thisMonth: number; trend: string };
    engagement: { likes: number; views: number; downloads: number; rating: number };
    performance: { successRate: number; avgGenerationTime: number; satisfaction: number };
    revenue?: { total: number; thisMonth: number };
  } {
    const thisMonth = this.getUsageThisMonth();
    const lastMonth = Math.floor(thisMonth * 0.8); // Simplified trend calculation
    const trend = thisMonth > lastMonth ? 'up' : thisMonth < lastMonth ? 'down' : 'stable';
    
    const stats = {
      usage: {
        total: this.usageCount,
        thisMonth,
        trend
      },
      engagement: {
        likes: this.likesCount,
        views: this.viewsCount,
        downloads: this.downloadsCount,
        rating: this.ratingAverage
      },
      performance: {
        successRate: this.performanceMetrics.successRate || 0.95,
        avgGenerationTime: this.performanceMetrics.averageGenerationTime || 30,
        satisfaction: this.performanceMetrics.userSatisfactionScore || 0.8
      }
    };

    if (this.isPremium && this.price) {
      (stats as any).revenue = {
        total: this.performanceMetrics.revenueGenerated || 0,
        thisMonth: (this.performanceMetrics.revenueGenerated || 0) / 12
      };
    }

    return stats;
  }
}