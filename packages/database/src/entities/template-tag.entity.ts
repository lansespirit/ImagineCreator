/**
 * @fileoverview Template Tag Entity
 * 
 * Hierarchical tagging system for templates with popularity tracking,
 * trend analysis, and smart tag suggestions.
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
  Index
} from 'typeorm';

import {
  TagType,
  TagStatus,
  EntityStatus
} from '@imagine-creator/shared';

import { Template } from './template.entity';
import { User } from './user.entity';

@Entity('template_tags')
@Index(['name'], { unique: true })
@Index(['type', 'status'])
@Index(['popularity', 'usageCount'])
@Index(['parentId', 'status'])
export class TemplateTag {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  // Basic Tag Information
  @Column({ type: 'varchar', length: 100, unique: true })
  name!: string;

  @Column({ type: 'varchar', length: 120, unique: true })
  slug!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ name: 'display_name', type: 'varchar', length: 100 })
  displayName!: string;

  // Tag Classification
  @Column({ type: 'enum', enum: TagType })
  type!: TagType;

  @Column({ type: 'enum', enum: TagStatus, default: TagStatus.ACTIVE })
  status!: TagStatus;

  @Column({ name: 'is_system_tag', type: 'boolean', default: false })
  isSystemTag!: boolean;

  @Column({ name: 'is_featured', type: 'boolean', default: false })
  isFeatured!: boolean;

  // Hierarchical Structure
  @Column({ name: 'parent_id', type: 'uuid', nullable: true })
  parentId?: string;

  @Column({ type: 'int', default: 0 })
  level!: number;

  @Column({ name: 'hierarchy_path', type: 'text', nullable: true })
  hierarchyPath?: string; // e.g., "art/digital/fantasy"

  @Column({ name: 'child_count', type: 'int', default: 0 })
  childCount!: number;

  // Usage Statistics
  @Column({ name: 'usage_count', type: 'int', default: 0 })
  usageCount!: number;

  @Column({ name: 'template_count', type: 'int', default: 0 })
  templateCount!: number;

  @Column({ type: 'decimal', precision: 8, scale: 6, default: 0 })
  popularity!: number;

  @Column({ name: 'trending_score', type: 'decimal', precision: 8, scale: 6, default: 0 })
  trendingScore!: number;

  // Time-based Analytics
  @Column({ name: 'usage_this_week', type: 'int', default: 0 })
  usageThisWeek!: number;

  @Column({ name: 'usage_this_month', type: 'int', default: 0 })
  usageThisMonth!: number;

  @Column({ name: 'peak_usage_date', type: 'timestamp', nullable: true })
  peakUsageDate?: Date;

  @Column({ name: 'last_used_at', type: 'timestamp', nullable: true })
  lastUsedAt?: Date;

  // Quality and Moderation
  @Column({ name: 'quality_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  qualityScore?: number;

  @Column({ name: 'moderation_status', type: 'enum', enum: EntityStatus, default: EntityStatus.ACTIVE })
  moderationStatus!: EntityStatus;

  @Column({ name: 'created_by', type: 'uuid', nullable: true })
  createdBy?: string;

  @Column({ name: 'approved_by', type: 'uuid', nullable: true })
  approvedBy?: string;

  @Column({ name: 'approved_at', type: 'timestamp', nullable: true })
  approvedAt?: Date;

  // Visual and Display
  @Column({ name: 'color_hex', type: 'varchar', length: 7, nullable: true })
  colorHex?: string;

  @Column({ name: 'icon_name', type: 'varchar', length: 50, nullable: true })
  iconName?: string;

  @Column({ name: 'cover_image_url', type: 'text', nullable: true })
  coverImageUrl?: string;

  @Column({ name: 'emoji', type: 'varchar', length: 10, nullable: true })
  emoji?: string;

  // Search and Discovery
  @Column({ name: 'search_keywords', type: 'jsonb', default: '[]' })
  searchKeywords!: string[];

  @Column({ type: 'jsonb', default: '[]' })
  synonyms!: string[];

  @Column({ name: 'related_tags', type: 'jsonb', default: '[]' })
  relatedTags!: string[];

  @Column({ name: 'search_weight', type: 'decimal', precision: 4, scale: 3, default: 1 })
  searchWeight!: number;

  // AI and Machine Learning
  @Column({ name: 'ai_generated', type: 'boolean', default: false })
  aiGenerated!: boolean;

  @Column({ name: 'embedding_vector', type: 'jsonb', nullable: true })
  embeddingVector?: number[];

  @Column({ name: 'semantic_similarity_tags', type: 'jsonb', default: '[]' })
  semanticSimilarityTags!: Array<{
    tagId: string;
    similarity: number;
  }>;

  // Localization
  @Column({ name: 'translations', type: 'jsonb', default: '{}' })
  translations!: Record<string, {
    name: string;
    displayName: string;
    description?: string;
  }>;

  @Column({ name: 'primary_language', type: 'varchar', length: 5, default: 'en' })
  primaryLanguage!: string;

  // Trend Analysis
  @Column({ name: 'trend_data', type: 'jsonb', default: '{}' })
  trendData!: {
    weeklyUsage?: number[];
    monthlyUsage?: number[];
    seasonalPatterns?: Record<string, number>;
    peakHours?: number[];
    correlatedTags?: Array<{
      tagId: string;
      correlation: number;
    }>;
  };

  // Configuration and Rules
  @Column({ name: 'usage_rules', type: 'jsonb', default: '{}' })
  usageRules!: {
    maxTemplatesPerUser?: number;
    requiresApproval?: boolean;
    restrictedToUserTypes?: string[];
    conflictingTags?: string[];
    impliedTags?: string[];
  };

  @Column({ name: 'auto_suggestion_rules', type: 'jsonb', default: '{}' })
  autoSuggestionRules!: {
    suggestWhenKeywords?: string[];
    suggestWithTags?: string[];
    suggestForCategories?: string[];
    confidence?: number;
  };

  // Metadata
  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    source?: string;
    importedFrom?: string;
    curatedBy?: string;
    industryCategory?: string;
    technicalContext?: string[];
    businessValue?: string;
    maintenanceNotes?: string;
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @ManyToOne(() => TemplateTag, { nullable: true, onDelete: 'CASCADE' })
  @JoinColumn({ name: 'parent_id' })
  parent?: TemplateTag;

  @OneToMany(() => TemplateTag, tag => tag.parent)
  children!: TemplateTag[];

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by' })
  creator?: User;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'approved_by' })
  approver?: User;

  @ManyToMany(() => Template, template => template.tags)
  templates!: Template[];

  // Business Logic Methods
  updatePopularity(): void {
    const recencyWeight = this.calculateRecencyWeight();
    const usageWeight = Math.min(1, this.usageCount / 10000);
    const templateWeight = Math.min(1, this.templateCount / 1000);
    const qualityWeight = this.qualityScore || 0.5;
    
    this.popularity = (
      recencyWeight * 0.25 +
      usageWeight * 0.35 +
      templateWeight * 0.25 +
      qualityWeight * 0.15
    );
  }

  private calculateRecencyWeight(): number {
    if (!this.lastUsedAt) return 0;
    
    const daysSinceLastUse = (Date.now() - this.lastUsedAt.getTime()) / (1000 * 60 * 60 * 24);
    return Math.max(0, 1 - daysSinceLastUse / 90); // Decay over 90 days
  }

  updateTrendingScore(): void {
    const currentWeekUsage = this.usageThisWeek;
    const currentMonthUsage = this.usageThisMonth;
    const historicalAverage = this.usageCount / 52; // Weekly average over year
    
    // Trending score based on recent activity vs historical average
    const weeklyTrend = historicalAverage > 0 ? currentWeekUsage / historicalAverage : 0;
    const monthlyTrend = historicalAverage > 0 ? (currentMonthUsage / 4) / historicalAverage : 0;
    
    this.trendingScore = Math.min(2, (weeklyTrend * 0.7 + monthlyTrend * 0.3));
  }

  incrementUsage(): void {
    this.usageCount++;
    this.usageThisWeek++;
    this.usageThisMonth++;
    this.lastUsedAt = new Date();
    
    this.updatePopularity();
    this.updateTrendingScore();
  }

  incrementTemplateCount(): void {
    this.templateCount++;
    this.updatePopularity();
  }

  decrementTemplateCount(): void {
    this.templateCount = Math.max(0, this.templateCount - 1);
    this.updatePopularity();
  }

  buildHierarchyPath(): void {
    if (!this.parent) {
      this.hierarchyPath = this.slug;
      this.level = 0;
      return;
    }
    
    this.parent.buildHierarchyPath();
    this.hierarchyPath = `${this.parent.hierarchyPath}/${this.slug}`;
    this.level = this.parent.level + 1;
  }

  getAncestors(): string[] {
    if (!this.hierarchyPath) return [];
    return this.hierarchyPath.split('/').slice(0, -1);
  }

  getDescendantTags(tags: TemplateTag[]): TemplateTag[] {
    const descendants: TemplateTag[] = [];
    
    tags.forEach(tag => {
      if (tag.hierarchyPath && tag.hierarchyPath.startsWith(`${this.hierarchyPath}/`)) {
        descendants.push(tag);
      }
    });
    
    return descendants;
  }

  addSynonym(synonym: string): void {
    if (!this.synonyms.includes(synonym.toLowerCase())) {
      this.synonyms.push(synonym.toLowerCase());
    }
  }

  addRelatedTag(tagId: string): void {
    if (!this.relatedTags.includes(tagId)) {
      this.relatedTags.push(tagId);
    }
  }

  addSearchKeyword(keyword: string): void {
    if (!this.searchKeywords.includes(keyword.toLowerCase())) {
      this.searchKeywords.push(keyword.toLowerCase());
    }
  }

  matchesSearchQuery(query: string): boolean {
    const lowerQuery = query.toLowerCase();
    
    // Direct name match
    if (this.name.toLowerCase().includes(lowerQuery) ||
        this.displayName.toLowerCase().includes(lowerQuery)) {
      return true;
    }
    
    // Synonym match
    if (this.synonyms.some(synonym => synonym.includes(lowerQuery))) {
      return true;
    }
    
    // Keyword match
    if (this.searchKeywords.some(keyword => keyword.includes(lowerQuery))) {
      return true;
    }
    
    // Description match
    if (this.description && this.description.toLowerCase().includes(lowerQuery)) {
      return true;
    }
    
    return false;
  }

  calculateSimilarity(other: TemplateTag): number {
    let similarity = 0;
    
    // Hierarchical similarity
    if (this.parentId === other.parentId && this.parentId) {
      similarity += 0.3; // Same parent
    }
    
    if (this.hierarchyPath && other.hierarchyPath) {
      const thisPath = this.hierarchyPath.split('/');
      const otherPath = other.hierarchyPath.split('/');
      const commonLevels = thisPath.filter((level, index) => otherPath[index] === level).length;
      similarity += (commonLevels / Math.max(thisPath.length, otherPath.length)) * 0.2;
    }
    
    // Semantic similarity from embeddings
    if (this.embeddingVector && other.embeddingVector && 
        this.embeddingVector.length === other.embeddingVector.length) {
      similarity += this.cosineSimilarity(this.embeddingVector, other.embeddingVector) * 0.3;
    }
    
    // Keyword overlap
    const commonKeywords = this.searchKeywords.filter(keyword => 
      other.searchKeywords.includes(keyword)
    ).length;
    if (this.searchKeywords.length > 0 && other.searchKeywords.length > 0) {
      similarity += (commonKeywords / Math.max(this.searchKeywords.length, other.searchKeywords.length)) * 0.2;
    }
    
    return Math.min(1, similarity);
  }

  private cosineSimilarity(vecA: number[], vecB: number[]): number {
    const dotProduct = vecA.reduce((sum, a, i) => sum + a * vecB[i], 0);
    const magnitudeA = Math.sqrt(vecA.reduce((sum, a) => sum + a * a, 0));
    const magnitudeB = Math.sqrt(vecB.reduce((sum, b) => sum + b * b, 0));
    
    return magnitudeA && magnitudeB ? dotProduct / (magnitudeA * magnitudeB) : 0;
  }

  suggestForTemplate(template: any): { shouldSuggest: boolean; confidence: number; reason: string } {
    const rules = this.autoSuggestionRules;
    let confidence = 0;
    const reasons: string[] = [];
    
    // Check keyword suggestions
    if (rules.suggestWhenKeywords) {
      const templateText = `${template.title} ${template.description} ${template.basePrompt}`.toLowerCase();
      const matchingKeywords = rules.suggestWhenKeywords.filter(keyword => 
        templateText.includes(keyword.toLowerCase())
      );
      
      if (matchingKeywords.length > 0) {
        confidence += 0.4;
        reasons.push(`Contains keywords: ${matchingKeywords.join(', ')}`);
      }
    }
    
    // Check tag combinations
    if (rules.suggestWithTags && template.tags) {
      const templateTagIds = template.tags.map((t: any) => t.id);
      const matchingTags = rules.suggestWithTags.filter(tagId => 
        templateTagIds.includes(tagId)
      );
      
      if (matchingTags.length > 0) {
        confidence += 0.3;
        reasons.push('Commonly used with existing tags');
      }
    }
    
    // Check category suggestions
    if (rules.suggestForCategories && rules.suggestForCategories.includes(template.category)) {
      confidence += 0.3;
      reasons.push('Relevant for template category');
    }
    
    const shouldSuggest = confidence >= (rules.confidence || 0.5);
    
    return {
      shouldSuggest,
      confidence,
      reason: reasons.join('; ')
    };
  }

  addTranslation(languageCode: string, name: string, displayName: string, description?: string): void {
    this.translations[languageCode] = {
      name,
      displayName,
      description
    };
  }

  getName(languageCode: string = 'en'): string {
    return this.translations[languageCode]?.name || this.name;
  }

  getDisplayName(languageCode: string = 'en'): string {
    return this.translations[languageCode]?.displayName || this.displayName;
  }

  getDescription(languageCode: string = 'en'): string {
    return this.translations[languageCode]?.description || this.description || '';
  }

  canBeUsedBy(userId: string, userPermissions: string[] = []): boolean {
    if (this.status !== TagStatus.ACTIVE) return false;
    if (this.moderationStatus !== EntityStatus.ACTIVE) return false;
    
    if (this.usageRules.restrictedToUserTypes) {
      return this.usageRules.restrictedToUserTypes.some(type => 
        userPermissions.includes(type)
      );
    }
    
    return true;
  }

  generateTagReport(): {
    basic: {
      name: string;
      type: TagType;
      status: TagStatus;
      level: number;
    };
    usage: {
      totalUsage: number;
      templateCount: number;
      popularity: number;
      trendingScore: number;
    };
    performance: {
      weeklyUsage: number;
      monthlyUsage: number;
      lastUsed?: Date;
      qualityScore?: number;
    };
    relationships: {
      parentPath?: string;
      childCount: number;
      relatedTagCount: number;
    };
  } {
    return {
      basic: {
        name: this.name,
        type: this.type,
        status: this.status,
        level: this.level
      },
      usage: {
        totalUsage: this.usageCount,
        templateCount: this.templateCount,
        popularity: this.popularity,
        trendingScore: this.trendingScore
      },
      performance: {
        weeklyUsage: this.usageThisWeek,
        monthlyUsage: this.usageThisMonth,
        lastUsed: this.lastUsedAt,
        qualityScore: this.qualityScore
      },
      relationships: {
        parentPath: this.hierarchyPath,
        childCount: this.childCount,
        relatedTagCount: this.relatedTags.length
      }
    };
  }

  isTrending(): boolean {
    return this.trendingScore > 1.2; // 20% above historical average
  }

  isPopular(): boolean {
    return this.popularity > 0.7 && this.usageCount > 100;
  }

  needsModeration(): boolean {
    return this.moderationStatus === EntityStatus.PENDING ||
           (this.aiGenerated && !this.approvedBy);
  }
}