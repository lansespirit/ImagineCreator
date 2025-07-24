/**
 * @fileoverview Template Usage Entity
 * 
 * Comprehensive usage tracking for templates with detailed analytics,
 * user behavior insights, and performance metrics.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index
} from 'typeorm';

import {
  UsageType,
  UsageOutcome,
  AIModel,
  ImageQuality
} from '@imagine-creator/shared';

import { Template } from './template.entity';
import { User } from './user.entity';
import { GenerationTask } from './generation-task.entity';

@Entity('template_usage')
@Index(['templateId', 'createdAt'])
@Index(['userId', 'createdAt'])
@Index(['usageType', 'outcome'])
@Index(['createdAt', 'outcome'])
export class TemplateUsage {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'template_id', type: 'uuid' })
  templateId!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ name: 'generation_task_id', type: 'uuid', nullable: true })
  generationTaskId?: string;

  // Usage Context
  @Column({ name: 'usage_type', type: 'enum', enum: UsageType })
  usageType!: UsageType;

  @Column({ type: 'enum', enum: UsageOutcome })
  outcome!: UsageOutcome;

  @Column({ name: 'session_id', type: 'varchar', length: 100, nullable: true })
  sessionId?: string;

  @Column({ name: 'request_id', type: 'varchar', length: 100, nullable: true })
  requestId?: string;

  // Template Configuration Used
  @Column({ name: 'template_version', type: 'varchar', length: 20 })
  templateVersion!: string;

  @Column({ name: 'ai_model_used', type: 'enum', enum: AIModel })
  aiModelUsed!: AIModel;

  @Column({ name: 'generation_parameters', type: 'jsonb' })
  generationParameters!: {
    width: number;
    height: number;
    quality: ImageQuality;
    steps?: number;
    guidance?: number;
    seed?: number;
    scheduler?: string;
    strength?: number;
    customParameters?: Record<string, any>;
  };

  // User Customizations
  @Column({ name: 'user_prompt_modifications', type: 'text', nullable: true })
  userPromptModifications?: string;

  @Column({ name: 'final_prompt_used', type: 'text' })
  finalPromptUsed!: string;

  @Column({ name: 'variable_values', type: 'jsonb', default: '{}' })
  variableValues!: Record<string, any>;

  @Column({ name: 'custom_field_values', type: 'jsonb', default: '{}' })
  customFieldValues!: Record<string, any>;

  // Performance Metrics
  @Column({ name: 'generation_time_ms', type: 'int', nullable: true })
  generationTimeMs?: number;

  @Column({ name: 'queue_wait_time_ms', type: 'int', nullable: true })
  queueWaitTimeMs?: number;

  @Column({ name: 'total_processing_time_ms', type: 'int', nullable: true })
  totalProcessingTimeMs?: number;

  @Column({ name: 'memory_usage_mb', type: 'int', nullable: true })
  memoryUsageMb?: number;

  @Column({ name: 'compute_cost', type: 'decimal', precision: 10, scale: 6, nullable: true })
  computeCost?: number;

  // Quality and Results
  @Column({ name: 'generated_image_count', type: 'int', default: 1 })
  generatedImageCount!: number;

  @Column({ name: 'successful_generations', type: 'int', default: 0 })
  successfulGenerations!: number;

  @Column({ name: 'quality_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  qualityScore?: number;

  @Column({ name: 'user_satisfaction_rating', type: 'int', nullable: true })
  userSatisfactionRating?: number; // 1-5 scale

  @Column({ name: 'user_kept_result', type: 'boolean', nullable: true })
  userKeptResult?: boolean;

  // Error and Issue Tracking
  @Column({ name: 'error_occurred', type: 'boolean', default: false })
  errorOccurred!: boolean;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage?: string;

  @Column({ name: 'error_code', type: 'varchar', length: 50, nullable: true })
  errorCode?: string;

  @Column({ name: 'retry_count', type: 'int', default: 0 })
  retryCount!: number;

  @Column({ name: 'fallback_used', type: 'boolean', default: false })
  fallbackUsed!: boolean;

  // User Behavior Analytics
  @Column({ name: 'time_spent_customizing_ms', type: 'int', nullable: true })
  timeSpentCustomizingMs?: number;

  @Column({ name: 'customization_iterations', type: 'int', default: 0 })
  customizationIterations!: number;

  @Column({ name: 'preview_requests', type: 'int', default: 0 })
  previewRequests!: number;

  @Column({ name: 'parameter_changes', type: 'jsonb', default: '[]' })
  parameterChanges!: Array<{
    parameter: string;
    oldValue: any;
    newValue: any;
    timestamp: Date;
  }>;

  // Context and Environment
  @Column({ name: 'user_agent', type: 'text', nullable: true })
  userAgent?: string;

  @Column({ name: 'ip_address', type: 'varchar', length: 45, nullable: true })
  ipAddress?: string;

  @Column({ name: 'referrer_url', type: 'text', nullable: true })
  referrerUrl?: string;

  @Column({ name: 'platform', type: 'varchar', length: 50, nullable: true })
  platform?: string;

  @Column({ name: 'device_type', type: 'varchar', length: 50, nullable: true })
  deviceType?: string;

  // Subscription and Payment Context
  @Column({ name: 'user_subscription_tier', type: 'varchar', length: 50, nullable: true })
  userSubscriptionTier?: string;

  @Column({ name: 'credits_consumed', type: 'int', nullable: true })
  creditsConsumed?: number;

  @Column({ name: 'is_premium_feature', type: 'boolean', default: false })
  isPremiumFeature!: boolean;

  @Column({ name: 'cost_to_user', type: 'decimal', precision: 8, scale: 4, nullable: true })
  costToUser?: number;

  // A/B Testing and Experiments
  @Column({ name: 'experiment_groups', type: 'jsonb', default: '[]' })
  experimentGroups!: Array<{
    experimentId: string;
    groupName: string;
    variant: string;
  }>;

  @Column({ name: 'feature_flags', type: 'jsonb', default: '{}' })
  featureFlags!: Record<string, boolean>;

  // Social and Sharing
  @Column({ name: 'shared_result', type: 'boolean', default: false })
  sharedResult!: boolean;

  @Column({ name: 'download_requested', type: 'boolean', default: false })
  downloadRequested!: boolean;

  @Column({ name: 'added_to_favorites', type: 'boolean', default: false })
  addedToFavorites!: boolean;

  @Column({ name: 'reported_issue', type: 'boolean', default: false })
  reportedIssue!: boolean;

  // Geographic and Temporal Context
  @Column({ name: 'timezone', type: 'varchar', length: 50, nullable: true })
  timezone?: string;

  @Column({ name: 'country_code', type: 'varchar', length: 2, nullable: true })
  countryCode?: string;

  @Column({ name: 'hour_of_day', type: 'int', nullable: true })
  hourOfDay?: number;

  @Column({ name: 'day_of_week', type: 'int', nullable: true })
  dayOfWeek?: number;

  // Metadata
  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    templateDiscoveryMethod?: string; // search, featured, recommended, etc.
    previousTemplatesUsed?: string[];
    userExperienceLevel?: 'beginner' | 'intermediate' | 'advanced';
    projectContext?: string;
    collaborationInfo?: {
      isCollaborative: boolean;
      teamSize?: number;
      role?: string;
    };
    feedbackProvided?: {
      rating?: number;
      comment?: string;
      categories?: string[];
    };
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @ManyToOne(() => Template, template => template.usageHistory, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'template_id' })
  template!: Template;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @ManyToOne(() => GenerationTask, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'generation_task_id' })
  generationTask?: GenerationTask;

  // Business Logic Methods
  calculateSuccessRate(): number {
    return this.generatedImageCount > 0 ? 
      (this.successfulGenerations / this.generatedImageCount) * 100 : 0;
  }

  getTotalProcessingTime(): number {
    return (this.totalProcessingTimeMs || 0) + 
           (this.queueWaitTimeMs || 0) + 
           (this.generationTimeMs || 0);
  }

  wasSuccessful(): boolean {
    return this.outcome === UsageOutcome.SUCCESS && 
           this.successfulGenerations > 0 &&
           !this.errorOccurred;
  }

  updatePerformanceMetrics(
    generationTime: number,
    queueWaitTime: number,
    memoryUsage?: number,
    computeCost?: number
  ): void {
    this.generationTimeMs = generationTime;
    this.queueWaitTimeMs = queueWaitTime;
    this.totalProcessingTimeMs = generationTime + queueWaitTime;
    this.memoryUsageMb = memoryUsage;
    this.computeCost = computeCost;
  }

  addParameterChange(parameter: string, oldValue: any, newValue: any): void {
    this.parameterChanges.push({
      parameter,
      oldValue,
      newValue,
      timestamp: new Date()
    });
    this.customizationIterations++;
  }

  recordError(errorMessage: string, errorCode?: string): void {
    this.errorOccurred = true;
    this.errorMessage = errorMessage;
    this.errorCode = errorCode;
    this.outcome = UsageOutcome.ERROR;
  }

  recordSuccess(
    generatedCount: number,
    successfulCount: number,
    qualityScore?: number
  ): void {
    this.generatedImageCount = generatedCount;
    this.successfulGenerations = successfulCount;
    this.qualityScore = qualityScore;
    this.outcome = successfulCount > 0 ? UsageOutcome.SUCCESS : UsageOutcome.PARTIAL_SUCCESS;
  }

  addUserFeedback(
    rating: number,
    keptResult: boolean,
    comment?: string,
    categories?: string[]
  ): void {
    this.userSatisfactionRating = Math.max(1, Math.min(5, rating));
    this.userKeptResult = keptResult;
    
    if (comment || categories) {
      this.metadata = {
        ...this.metadata,
        feedbackProvided: {
          rating,
          comment,
          categories
        }
      };
    }
  }

  setExperimentContext(experiments: Array<{ id: string; group: string; variant: string }>): void {
    this.experimentGroups = experiments.map(exp => ({
      experimentId: exp.id,
      groupName: exp.group,
      variant: exp.variant
    }));
  }

  setGeolocationContext(
    countryCode: string,
    timezone: string,
    hourOfDay: number,
    dayOfWeek: number
  ): void {
    this.countryCode = countryCode;
    this.timezone = timezone;
    this.hourOfDay = hourOfDay;
    this.dayOfWeek = dayOfWeek;
  }

  getEfficiencyScore(): number {
    if (!this.qualityScore || !this.totalProcessingTimeMs) return 0;
    
    // Efficiency = Quality achieved per unit of processing time
    const timeInSeconds = this.totalProcessingTimeMs / 1000;
    const efficiency = this.qualityScore / timeInSeconds;
    
    // Normalize to 0-1 scale (assuming max efficiency of 0.01 quality/second)
    return Math.min(1, efficiency / 0.01);
  }

  getCostEffectiveness(): number {
    if (!this.qualityScore || !this.computeCost) return 0;
    
    // Cost effectiveness = Quality achieved per dollar spent
    return this.qualityScore / this.computeCost;
  }

  getUserEngagementScore(): number {
    let score = 0;
    let maxScore = 0;

    // Time spent customizing (normalized)
    if (this.timeSpentCustomizingMs) {
      const timeInMinutes = this.timeSpentCustomizingMs / (1000 * 60);
      score += Math.min(1, timeInMinutes / 10) * 0.3; // Max 10 minutes = full score
    }
    maxScore += 0.3;

    // Customization iterations
    score += Math.min(1, this.customizationIterations / 5) * 0.2; // Max 5 iterations
    maxScore += 0.2;

    // Result satisfaction
    if (this.userSatisfactionRating) {
      score += (this.userSatisfactionRating / 5) * 0.3;
    }
    maxScore += 0.3;

    // Social engagement
    if (this.sharedResult) score += 0.1;
    if (this.addedToFavorites) score += 0.1;
    maxScore += 0.2;

    return maxScore > 0 ? score / maxScore : 0;
  }

  generateUsageInsights(): {
    performance: {
      totalTime: number;
      efficiency: number;
      successRate: number;
      qualityAchieved?: number;
    };
    userBehavior: {
      engagementScore: number;
      customizationLevel: 'low' | 'medium' | 'high';
      timeInvested: number;
      satisfaction?: number;
    };
    cost: {
      computeCost?: number;
      costEffectiveness?: number;
      creditsUsed?: number;
    };
    context: {
      platform?: string;
      deviceType?: string;
      discoveryMethod?: string;
      experienceLevel?: string;
    };
  } {
    const engagementScore = this.getUserEngagementScore();
    const customizationLevel = this.customizationIterations <= 1 ? 'low' :
                              this.customizationIterations <= 3 ? 'medium' : 'high';

    return {
      performance: {
        totalTime: this.getTotalProcessingTime(),
        efficiency: this.getEfficiencyScore(),
        successRate: this.calculateSuccessRate(),
        qualityAchieved: this.qualityScore
      },
      userBehavior: {
        engagementScore,
        customizationLevel,
        timeInvested: this.timeSpentCustomizingMs || 0,
        satisfaction: this.userSatisfactionRating
      },
      cost: {
        computeCost: this.computeCost,
        costEffectiveness: this.getCostEffectiveness(),
        creditsUsed: this.creditsConsumed
      },
      context: {
        platform: this.platform,
        deviceType: this.deviceType,
        discoveryMethod: this.metadata.templateDiscoveryMethod,
        experienceLevel: this.metadata.userExperienceLevel
      }
    };
  }

  isSimilarUsage(other: TemplateUsage): boolean {
    // Check if two usage records represent similar usage patterns
    return this.templateId === other.templateId &&
           this.aiModelUsed === other.aiModelUsed &&
           Math.abs((this.generationTimeMs || 0) - (other.generationTimeMs || 0)) < 5000 &&
           this.outcome === other.outcome;
  }

  getUsagePattern(): {
    type: 'exploration' | 'production' | 'experimentation' | 'quick_use';
    confidence: number;
  } {
    // Determine usage pattern based on behavior
    if (this.customizationIterations >= 3 && (this.timeSpentCustomizingMs || 0) > 300000) {
      return { type: 'experimentation', confidence: 0.8 };
    }
    
    if (this.customizationIterations <= 1 && (this.timeSpentCustomizingMs || 0) < 60000) {
      return { type: 'quick_use', confidence: 0.9 };
    }
    
    if (this.userKeptResult && this.sharedResult) {
      return { type: 'production', confidence: 0.7 };
    }
    
    return { type: 'exploration', confidence: 0.6 };
  }
}