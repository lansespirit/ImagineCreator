/**
 * @fileoverview Enhanced Generation Task Entity
 *
 * Comprehensive tracking of image generation tasks with full lifecycle management,
 * progress tracking, cost calculation, and integration with AI models.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  JoinColumn,
  Index,
} from 'typeorm';

import {
  GenerationTaskStatus,
  QueuePriority,
  ImageSize,
  ImageStyle,
  ImageQuality,
  AIModel,
} from '@imagine-creator/shared';

import { User } from './user.entity';
import { PromptTemplate } from './prompt-template.entity';
import { AIModelConfiguration } from './ai-model-configuration.entity';
import { GeneratedImage } from './generated-image.entity';
import { GenerationQueue } from './generation-queue.entity';
import { ProgressTracking } from './progress-tracking.entity';
import { QualityAssessment } from './quality-assessment.entity';
import { GenerationCostTracking } from './generation-cost-tracking.entity';

@Entity('generation_tasks')
@Index(['userId', 'status', 'createdAt']) // User dashboard optimization - PRIMARY
@Index(['status', 'priority', 'createdAt']) // Queue processing optimization
@Index(['modelConfigurationId', 'status']) // Model performance tracking
@Index(['templateId', 'status']) // Template usage analytics
@Index(['queueId', 'status']) // Queue management
@Index(['userId', 'status', 'completedAt']) // User history optimization - NEW
@Index(['priority', 'createdAt']) // Priority queue optimization - NEW
export class GenerationTask {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ name: 'template_id', type: 'uuid', nullable: true })
  templateId?: string;

  @Column({ name: 'model_configuration_id', type: 'uuid' })
  modelConfigurationId!: string;

  @Column({ name: 'queue_id', type: 'uuid', nullable: true })
  queueId?: string;

  @Column({ type: 'enum', enum: GenerationTaskStatus, default: GenerationTaskStatus.PENDING })
  status!: GenerationTaskStatus;

  @Column({ type: 'enum', enum: QueuePriority, default: QueuePriority.NORMAL })
  priority!: QueuePriority;

  // Generation Configuration
  @Column({ type: 'text' })
  prompt!: string;

  @Column({ name: 'negative_prompt', type: 'text', nullable: true })
  negativePrompt?: string;

  @Column({ name: 'revised_prompt', type: 'text', nullable: true })
  revisedPrompt?: string;

  @Column({ type: 'enum', enum: ImageSize, default: ImageSize.SQUARE_1024 })
  size!: ImageSize;

  @Column({ type: 'enum', enum: ImageStyle, nullable: true })
  style?: ImageStyle;

  @Column({ type: 'enum', enum: ImageQuality, default: ImageQuality.STANDARD })
  quality!: ImageQuality;

  @Column({ type: 'int', nullable: true })
  seed?: number;

  @Column({ name: 'batch_size', type: 'int', default: 1 })
  batchSize!: number;

  // Advanced Parameters
  @Column({ type: 'jsonb', default: '{}' })
  parameters!: {
    guidance?: number;
    steps?: number;
    strength?: number;
    cfgScale?: number;
    scheduler?: string;
    sampler?: string;
    aspectRatio?: string;
    customParameters?: Record<string, any>;
  };

  // Processing Information
  @Column({ name: 'estimated_processing_time', type: 'int', nullable: true })
  estimatedProcessingTime?: number;

  @Column({ name: 'actual_processing_time', type: 'int', nullable: true })
  actualProcessingTime?: number;

  @Column({ name: 'estimated_cost', type: 'decimal', precision: 10, scale: 4, nullable: true })
  estimatedCost?: number;

  @Column({ name: 'actual_cost', type: 'decimal', precision: 10, scale: 4, nullable: true })
  actualCost?: number;

  @Column({ name: 'started_at', type: 'timestamp', nullable: true })
  startedAt?: Date;

  @Column({ name: 'completed_at', type: 'timestamp', nullable: true })
  completedAt?: Date;

  // Error Handling
  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage?: string;

  @Column({ name: 'error_code', type: 'varchar', length: 100, nullable: true })
  errorCode?: string;

  @Column({ name: 'retry_count', type: 'int', default: 0 })
  retryCount!: number;

  @Column({ name: 'max_retries', type: 'int', default: 3 })
  maxRetries!: number;

  @Column({ name: 'last_retry_at', type: 'timestamp', nullable: true })
  lastRetryAt?: Date;

  // Quality and Moderation
  @Column({ name: 'requires_moderation', type: 'boolean', default: false })
  requiresModeration!: boolean;

  @Column({ name: 'moderation_completed', type: 'boolean', default: false })
  moderationCompleted!: boolean;

  @Column({ name: 'content_flags', type: 'jsonb', default: '[]' })
  contentFlags!: string[];

  // User Context
  @Column({ name: 'client_info', type: 'jsonb', default: '{}' })
  clientInfo!: {
    userAgent?: string;
    ipAddress?: string;
    sessionId?: string;
    deviceType?: string;
    platform?: string;
  };

  @Column({ name: 'request_source', type: 'varchar', length: 50, default: 'web' })
  requestSource!: string;

  // Metadata and Tracking
  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    workflowId?: string;
    batchId?: string;
    experimentId?: string;
    tags?: string[];
    customData?: Record<string, any>;
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @Column({ name: 'expires_at', type: 'timestamp', nullable: true })
  expiresAt?: Date;

  // Relationships
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @ManyToOne(() => PromptTemplate, template => template.generationTasks, { nullable: true })
  @JoinColumn({ name: 'template_id' })
  template?: PromptTemplate;

  @ManyToOne(() => AIModelConfiguration, config => config.generationTasks)
  @JoinColumn({ name: 'model_configuration_id' })
  modelConfiguration!: AIModelConfiguration;

  @ManyToOne(() => GenerationQueue, queue => queue.tasks, { nullable: true })
  @JoinColumn({ name: 'queue_id' })
  queue?: GenerationQueue;

  @OneToMany(() => GeneratedImage, image => image.task, { cascade: true })
  images!: GeneratedImage[];

  @OneToOne(() => ProgressTracking, progress => progress.task, { cascade: true })
  progressTracking?: ProgressTracking;

  @OneToOne(() => QualityAssessment, assessment => assessment.task, { cascade: true })
  qualityAssessment?: QualityAssessment;

  @OneToOne(() => GenerationCostTracking, cost => cost.task, { cascade: true })
  costTracking?: GenerationCostTracking;

  // Business Logic Methods
  canRetry(): boolean {
    return (
      this.retryCount < this.maxRetries &&
      (this.status === GenerationTaskStatus.FAILED || this.status === GenerationTaskStatus.TIMEOUT)
    );
  }

  shouldExpire(): boolean {
    return this.expiresAt !== undefined && new Date() > this.expiresAt;
  }

  isProcessing(): boolean {
    return [
      GenerationTaskStatus.QUEUED,
      GenerationTaskStatus.INITIALIZING,
      GenerationTaskStatus.PROCESSING,
      GenerationTaskStatus.ENHANCING,
      GenerationTaskStatus.FINALIZING,
    ].includes(this.status);
  }

  isCompleted(): boolean {
    return [
      GenerationTaskStatus.COMPLETED,
      GenerationTaskStatus.FAILED,
      GenerationTaskStatus.CANCELLED,
      GenerationTaskStatus.TIMEOUT,
    ].includes(this.status);
  }

  getProcessingDuration(): number | null {
    if (!this.startedAt) return null;
    const endTime = this.completedAt || new Date();
    return endTime.getTime() - this.startedAt.getTime();
  }

  getQueueWaitTime(): number | null {
    if (!this.startedAt) return null;
    return this.startedAt.getTime() - this.createdAt.getTime();
  }

  getTotalDuration(): number {
    const endTime = this.completedAt || new Date();
    return endTime.getTime() - this.createdAt.getTime();
  }

  updateStatus(
    newStatus: GenerationTaskStatus,
    errorInfo?: { message: string; code?: string }
  ): void {
    this.status = newStatus;

    // Set timestamps based on status
    switch (newStatus) {
      case GenerationTaskStatus.PROCESSING:
        if (!this.startedAt) {
          this.startedAt = new Date();
        }
        break;
      case GenerationTaskStatus.COMPLETED:
      case GenerationTaskStatus.FAILED:
      case GenerationTaskStatus.CANCELLED:
      case GenerationTaskStatus.TIMEOUT:
        if (!this.completedAt) {
          this.completedAt = new Date();
        }
        break;
    }

    // Handle error information
    if (errorInfo && newStatus === GenerationTaskStatus.FAILED) {
      this.errorMessage = errorInfo.message;
      this.errorCode = errorInfo.code;
    }

    // Clear error info on success
    if (newStatus === GenerationTaskStatus.COMPLETED) {
      this.errorMessage = undefined;
      this.errorCode = undefined;
    }

    // Update processing time if completed
    if (this.isCompleted() && this.startedAt) {
      const processingDuration = this.getProcessingDuration();
      if (processingDuration !== null) {
        this.actualProcessingTime = processingDuration;
      }
    }
  }

  incrementRetry(): void {
    this.retryCount++;
    this.lastRetryAt = new Date();
    this.status = GenerationTaskStatus.RETRY_PENDING;
  }

  addContentFlag(flag: string): void {
    if (!this.contentFlags.includes(flag)) {
      this.contentFlags.push(flag);
      this.requiresModeration = true;
    }
  }

  removeContentFlag(flag: string): void {
    const index = this.contentFlags.indexOf(flag);
    if (index > -1) {
      this.contentFlags.splice(index, 1);
      this.requiresModeration = this.contentFlags.length > 0;
    }
  }

  calculatePriorityScore(): number {
    let score = this.priority;

    // Boost priority for retries
    if (this.retryCount > 0) {
      score += 1;
    }

    // Boost priority based on queue wait time
    const waitTime = this.getQueueWaitTime();
    if (waitTime && waitTime > 300000) {
      // 5 minutes
      score += 2;
    } else if (waitTime && waitTime > 60000) {
      // 1 minute
      score += 1;
    }

    return score;
  }

  getEstimatedCompletionTime(): Date | null {
    if (!this.estimatedProcessingTime) return null;

    const now = new Date();
    return new Date(now.getTime() + this.estimatedProcessingTime);
  }

  toSummary(): {
    id: string;
    status: GenerationTaskStatus;
    progress: number;
    estimatedCompletion?: Date;
    error?: string;
  } {
    const progress = this.progressTracking?.progressPercentage || 0;

    return {
      id: this.id,
      status: this.status,
      progress,
      estimatedCompletion: this.getEstimatedCompletionTime() || undefined,
      error: this.errorMessage || undefined,
    };
  }
}
