/**
 * @fileoverview Image Enhancement Entity
 * 
 * Tracks enhancement operations applied to generated images including
 * upscaling, style transfer, quality improvements, and post-processing.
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
  EnhancementType,
  ProcessingStatus,
  ImageQuality,
  AIModel
} from '@imagine-creator/shared';

import { GeneratedImage } from './generated-image.entity';

@Entity('image_enhancements')
@Index(['imageId', 'createdAt'])
@Index(['enhancementType', 'status'])
@Index(['status', 'priority'])
export class ImageEnhancement {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'image_id', type: 'uuid' })
  imageId!: string;

  // Enhancement Configuration
  @Column({ name: 'enhancement_type', type: 'enum', enum: EnhancementType })
  enhancementType!: EnhancementType;

  @Column({ name: 'ai_model', type: 'enum', enum: AIModel })
  aiModel!: AIModel;

  @Column({ name: 'model_version', type: 'varchar', length: 50 })
  modelVersion!: string;

  @Column({ type: 'jsonb' })
  parameters!: {
    scaleFactor?: number;
    targetResolution?: { width: number; height: number };
    qualityLevel?: ImageQuality;
    styleReference?: string;
    strength?: number;
    denoisingStrength?: number;
    preserveDetails?: boolean;
    enhanceColors?: boolean;
    sharpenAmount?: number;
    customPrompt?: string;
  };

  // Processing Information
  @Column({ type: 'enum', enum: ProcessingStatus, default: ProcessingStatus.PENDING })
  status!: ProcessingStatus;

  @Column({ type: 'int', default: 5 })
  priority!: number;

  @Column({ name: 'processing_started_at', type: 'timestamp', nullable: true })
  processingStartedAt?: Date;

  @Column({ name: 'processing_completed_at', type: 'timestamp', nullable: true })
  processingCompletedAt?: Date;

  @Column({ name: 'processing_duration_ms', type: 'int', nullable: true })
  processingDurationMs?: number;

  // Results
  @Column({ name: 'enhanced_image_url', type: 'text', nullable: true })
  enhancedImageUrl?: string;

  @Column({ name: 'enhanced_image_path', type: 'text', nullable: true })
  enhancedImagePath?: string;

  @Column({ name: 'before_size', type: 'jsonb', nullable: true })
  beforeSize?: { width: number; height: number; fileSize: number };

  @Column({ name: 'after_size', type: 'jsonb', nullable: true })
  afterSize?: { width: number; height: number; fileSize: number };

  // Quality Metrics
  @Column({ name: 'quality_improvement', type: 'decimal', precision: 4, scale: 3, nullable: true })
  qualityImprovement?: number;

  @Column({ name: 'before_quality_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  beforeQualityScore?: number;

  @Column({ name: 'after_quality_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  afterQualityScore?: number;

  @Column({ name: 'enhancement_confidence', type: 'decimal', precision: 4, scale: 3, nullable: true })
  enhancementConfidence?: number;

  // Cost and Performance
  @Column({ name: 'processing_cost', type: 'decimal', precision: 10, scale: 6, nullable: true })
  processingCost?: number;

  @Column({ name: 'compute_units_used', type: 'int', nullable: true })
  computeUnitsUsed?: number;

  @Column({ type: 'jsonb', default: '{}' })
  performanceMetrics!: {
    cpuUsage?: number;
    memoryUsage?: number;
    gpuUsage?: number;
    networkLatency?: number;
    diskIO?: number;
  };

  // Comparison and Analysis
  @Column({ type: 'jsonb', default: '{}' })
  comparisonMetrics!: {
    ssimScore?: number; // Structural Similarity Index
    psnrScore?: number; // Peak Signal-to-Noise Ratio
    mseScore?: number;  // Mean Squared Error
    perceptualDistance?: number;
    colorAccuracy?: number;
    sharpnessGain?: number;
    noiseReduction?: number;
  };

  // User Feedback
  @Column({ name: 'user_rating', type: 'int', nullable: true })
  userRating?: number; // 1-5 scale

  @Column({ name: 'user_feedback', type: 'text', nullable: true })
  userFeedback?: string;

  @Column({ name: 'is_approved', type: 'boolean', nullable: true })
  isApproved?: boolean;

  // Error Tracking
  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage?: string;

  @Column({ name: 'error_code', type: 'varchar', length: 50, nullable: true })
  errorCode?: string;

  @Column({ name: 'retry_count', type: 'int', default: 0 })
  retryCount!: number;

  @Column({ name: 'max_retries', type: 'int', default: 3 })
  maxRetries!: number;

  // Configuration and Settings
  @Column({ name: 'auto_enhancement', type: 'boolean', default: false })
  autoEnhancement!: boolean;

  @Column({ name: 'batch_id', type: 'uuid', nullable: true })
  batchId?: string;

  @Column({ name: 'request_source', type: 'varchar', length: 50, default: 'user' })
  requestSource!: string; // 'user', 'auto', 'admin', 'api'

  // Versioning
  @Column({ type: 'int', default: 1 })
  version!: number;

  @Column({ name: 'parent_enhancement_id', type: 'uuid', nullable: true })
  parentEnhancementId?: string;

  // Metadata
  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    originalPrompt?: string;
    enhancementPrompt?: string;
    modelCapabilities?: string[];
    experimentalFeatures?: string[];
    processingNode?: string;
    sessionInfo?: Record<string, any>;
    tags?: string[];
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @ManyToOne(() => GeneratedImage, image => image.enhancements, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'image_id' })
  image!: GeneratedImage;

  @ManyToOne(() => ImageEnhancement, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'parent_enhancement_id' })
  parentEnhancement?: ImageEnhancement;

  // Business Logic Methods
  startProcessing(): void {
    this.status = ProcessingStatus.IN_PROGRESS;
    this.processingStartedAt = new Date();
  }

  completeProcessing(
    enhancedImageUrl: string,
    enhancedImagePath: string,
    afterSize: { width: number; height: number; fileSize: number },
    qualityScores?: { before: number; after: number }
  ): void {
    this.status = ProcessingStatus.COMPLETED;
    this.processingCompletedAt = new Date();
    this.enhancedImageUrl = enhancedImageUrl;
    this.enhancedImagePath = enhancedImagePath;
    this.afterSize = afterSize;

    if (this.processingStartedAt) {
      this.processingDurationMs = Date.now() - this.processingStartedAt.getTime();
    }

    if (qualityScores) {
      this.beforeQualityScore = qualityScores.before;
      this.afterQualityScore = qualityScores.after;
      this.qualityImprovement = qualityScores.after - qualityScores.before;
    }
  }

  failProcessing(errorMessage: string, errorCode?: string): void {
    this.status = ProcessingStatus.FAILED;
    this.errorMessage = errorMessage;
    this.errorCode = errorCode;
    
    if (this.processingStartedAt) {
      this.processingDurationMs = Date.now() - this.processingStartedAt.getTime();
    }
  }

  canRetry(): boolean {
    return this.retryCount < this.maxRetries && 
           this.status === ProcessingStatus.FAILED;
  }

  retry(): void {
    if (!this.canRetry()) {
      throw new Error('Enhancement cannot be retried');
    }
    
    this.retryCount++;
    this.status = ProcessingStatus.PENDING;
    this.errorMessage = undefined;
    this.errorCode = undefined;
    this.processingStartedAt = undefined;
    this.processingCompletedAt = undefined;
    this.processingDurationMs = undefined;
  }

  calculateSizeIncrease(): number {
    if (!this.beforeSize || !this.afterSize) return 0;
    return ((this.afterSize.fileSize - this.beforeSize.fileSize) / this.beforeSize.fileSize) * 100;
  }

  calculateResolutionIncrease(): number {
    if (!this.beforeSize || !this.afterSize) return 0;
    
    const beforePixels = this.beforeSize.width * this.beforeSize.height;
    const afterPixels = this.afterSize.width * this.afterSize.height;
    
    return ((afterPixels - beforePixels) / beforePixels) * 100;
  }

  getEfficiencyScore(): number {
    if (!this.qualityImprovement || !this.processingDurationMs) return 0;
    
    // Score based on quality improvement per processing time
    const timeInSeconds = this.processingDurationMs / 1000;
    const efficiency = this.qualityImprovement / timeInSeconds;
    
    // Normalize to 0-1 scale (assuming max efficiency of 0.1 quality/second)
    return Math.min(1, efficiency / 0.1);
  }

  isSuccessful(): boolean {
    return this.status === ProcessingStatus.COMPLETED && 
           this.enhancedImageUrl !== undefined &&
           (this.qualityImprovement === undefined || this.qualityImprovement > 0);
  }

  isWorthwhile(): boolean {
    if (!this.qualityImprovement) return false;
    
    // Consider worthwhile if quality improved by at least 5%
    return this.qualityImprovement > 0.05;
  }

  updateComparisonMetrics(metrics: Partial<typeof this.comparisonMetrics>): void {
    this.comparisonMetrics = {
      ...this.comparisonMetrics,
      ...metrics
    };
  }

  updatePerformanceMetrics(metrics: Partial<typeof this.performanceMetrics>): void {
    this.performanceMetrics = {
      ...this.performanceMetrics,
      ...metrics
    };
  }

  addUserFeedback(rating: number, feedback?: string, approved?: boolean): void {
    this.userRating = Math.max(1, Math.min(5, rating));
    this.userFeedback = feedback;
    this.isApproved = approved;
  }

  getProcessingTimeString(): string {
    if (!this.processingDurationMs) return 'Unknown';
    
    const seconds = Math.floor(this.processingDurationMs / 1000);
    const minutes = Math.floor(seconds / 60);
    
    if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    }
    
    return `${seconds}s`;
  }

  generateEnhancementReport(): {
    summary: {
      type: EnhancementType;
      status: ProcessingStatus;
      successful: boolean;
      worthwhile: boolean;
    };
    performance: {
      processingTime: string;
      efficiency: number;
      cost?: number;
    };
    quality: {
      improvement?: number;
      beforeScore?: number;
      afterScore?: number;
      confidence?: number;
    };
    technical: {
      sizeIncrease: number;
      resolutionIncrease: number;
      comparisonMetrics: typeof this.comparisonMetrics;
    };
    feedback?: {
      userRating?: number;
      approved?: boolean;
      feedback?: string;
    };
  } {
    const report = {
      summary: {
        type: this.enhancementType,
        status: this.status,
        successful: this.isSuccessful(),
        worthwhile: this.isWorthwhile()
      },
      performance: {
        processingTime: this.getProcessingTimeString(),
        efficiency: this.getEfficiencyScore(),
        cost: this.processingCost
      },
      quality: {
        improvement: this.qualityImprovement,
        beforeScore: this.beforeQualityScore,
        afterScore: this.afterQualityScore,
        confidence: this.enhancementConfidence
      },
      technical: {
        sizeIncrease: this.calculateSizeIncrease(),
        resolutionIncrease: this.calculateResolutionIncrease(),
        comparisonMetrics: this.comparisonMetrics
      }
    };

    if (this.userRating || this.userFeedback || this.isApproved !== undefined) {
      (report as any).feedback = {
        userRating: this.userRating,
        approved: this.isApproved,
        feedback: this.userFeedback
      };
    }

    return report;
  }
}