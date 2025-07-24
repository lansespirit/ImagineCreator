/**
 * @fileoverview Progress Tracking Entity
 * 
 * Real-time progress tracking for generation tasks with detailed stage information
 * and WebSocket integration support for live updates.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
  Index
} from 'typeorm';

import { ProcessingStatus } from '@imagine-creator/shared';
import { GenerationTask } from './generation-task.entity';

@Entity('progress_tracking')
@Index(['taskId'], { unique: true })
@Index(['currentStage', 'updatedAt'])
export class ProgressTracking {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'task_id', type: 'uuid', unique: true })
  taskId!: string;

  @Column({ name: 'progress_percentage', type: 'int', default: 0 })
  progressPercentage!: number;

  @Column({ name: 'current_stage', type: 'varchar', length: 50 })
  currentStage!: string;

  @Column({ name: 'current_step', type: 'varchar', length: 100, nullable: true })
  currentStep?: string;

  @Column({ name: 'total_steps', type: 'int', default: 1 })
  totalSteps!: number;

  @Column({ name: 'completed_steps', type: 'int', default: 0 })
  completedSteps!: number;

  // Stage Progress Tracking
  @Column({ type: 'jsonb', default: '{}' })
  stageProgress!: {
    initialization?: {
      started: Date;
      completed?: Date;
      duration?: number;
      status: ProcessingStatus;
    };
    processing?: {
      started: Date;
      completed?: Date;
      duration?: number;
      status: ProcessingStatus;
      modelCalls?: number;
      iterations?: number;
    };
    enhancing?: {
      started: Date;
      completed?: Date;
      duration?: number;
      status: ProcessingStatus;
      enhancementSteps?: string[];
    };
    finalizing?: {
      started: Date;
      completed?: Date;
      duration?: number;
      status: ProcessingStatus;
    };
  };

  // Detailed Progress Information
  @Column({ type: 'jsonb', default: '[]' })
  progressHistory!: Array<{
    timestamp: Date;
    stage: string;
    step?: string;
    percentage: number;
    message?: string;
    metadata?: Record<string, any>;
  }>;

  // Time Estimates
  @Column({ name: 'estimated_total_time', type: 'int', nullable: true })
  estimatedTotalTime?: number;

  @Column({ name: 'estimated_remaining_time', type: 'int', nullable: true })
  estimatedRemainingTime?: number;

  @Column({ name: 'started_at', type: 'timestamp', nullable: true })
  startedAt?: Date;

  @Column({ name: 'last_update_at', type: 'timestamp' })
  lastUpdateAt!: Date;

  // Error Tracking
  @Column({ name: 'error_occurred', type: 'boolean', default: false })
  errorOccurred!: boolean;

  @Column({ name: 'error_stage', type: 'varchar', length: 50, nullable: true })
  errorStage?: string;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage?: string;

  // Performance Metrics
  @Column({ type: 'jsonb', default: '{}' })
  performanceMetrics!: {
    cpuUsage?: number;
    memoryUsage?: number;
    gpuUsage?: number;
    networkLatency?: number;
    apiResponseTime?: number;
  };

  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    batchInfo?: {
      totalImages: number;
      completedImages: number;
      currentImageIndex: number;
    };
    modelInfo?: {
      modelName: string;
      modelVersion: string;
      parameters: Record<string, any>;
    };
    qualityChecks?: {
      checksPerformed: number;
      checksPasseed: number;
      issues: string[];
    };
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @OneToOne(() => GenerationTask, task => task.progressTracking)
  @JoinColumn({ name: 'task_id' })
  task!: GenerationTask;

  // Business Logic Methods
  updateProgress(
    percentage: number,
    stage: string,
    step?: string,
    message?: string,
    metadata?: Record<string, any>
  ): void {
    this.progressPercentage = Math.max(0, Math.min(100, percentage));
    this.currentStage = stage;
    this.currentStep = step;
    this.lastUpdateAt = new Date();

    // Add to history
    this.progressHistory.push({
      timestamp: new Date(),
      stage,
      step,
      percentage,
      message,
      metadata
    });

    // Update estimated remaining time
    this.updateTimeEstimates();
  }

  startStage(stage: string): void {
    if (!this.startedAt) {
      this.startedAt = new Date();
    }

    const stageData = {
      started: new Date(),
      status: ProcessingStatus.IN_PROGRESS as ProcessingStatus
    };

    this.stageProgress = {
      ...this.stageProgress,
      [stage]: stageData
    };

    this.currentStage = stage;
    this.lastUpdateAt = new Date();
  }

  completeStage(stage: string, success: boolean = true): void {
    const stageData = this.stageProgress[stage as keyof typeof this.stageProgress];
    if (stageData) {
      const completed = new Date();
      const duration = completed.getTime() - stageData.started.getTime();

      this.stageProgress = {
        ...this.stageProgress,
        [stage]: {
          ...stageData,
          completed,
          duration,
          status: success ? ProcessingStatus.COMPLETED : ProcessingStatus.FAILED
        }
      };
    }

    this.completedSteps++;
    this.lastUpdateAt = new Date();
  }

  setError(stage: string, message: string): void {
    this.errorOccurred = true;
    this.errorStage = stage;
    this.errorMessage = message;
    this.lastUpdateAt = new Date();

    // Mark current stage as failed
    this.completeStage(stage, false);

    // Add error to history
    this.progressHistory.push({
      timestamp: new Date(),
      stage,
      percentage: this.progressPercentage,
      message: `Error: ${message}`
    });
  }

  updateTimeEstimates(): void {
    if (!this.startedAt || this.progressPercentage === 0) {
      return;
    }

    const elapsed = Date.now() - this.startedAt.getTime();
    const estimatedTotal = (elapsed / this.progressPercentage) * 100;
    const remaining = estimatedTotal - elapsed;

    this.estimatedTotalTime = Math.round(estimatedTotal);
    this.estimatedRemainingTime = Math.max(0, Math.round(remaining));
  }

  updatePerformanceMetrics(metrics: Partial<typeof this.performanceMetrics>): void {
    this.performanceMetrics = {
      ...this.performanceMetrics,
      ...metrics
    };
    this.lastUpdateAt = new Date();
  }

  getStageOrder(): string[] {
    return ['initialization', 'processing', 'enhancing', 'finalizing'];
  }

  getCurrentStageIndex(): number {
    const stages = this.getStageOrder();
    return stages.indexOf(this.currentStage);
  }

  getOverallProgress(): number {
    const stages = this.getStageOrder();
    const currentIndex = this.getCurrentStageIndex();
    
    if (currentIndex === -1) return 0;
    
    // Base progress from completed stages
    const completedStagesProgress = (currentIndex / stages.length) * 100;
    
    // Add progress within current stage
    const currentStageProgress = (this.progressPercentage / stages.length);
    
    return Math.min(100, completedStagesProgress + currentStageProgress);
  }

  getEstimatedCompletionTime(): Date | null {
    if (!this.estimatedRemainingTime) return null;
    return new Date(Date.now() + this.estimatedRemainingTime);
  }

  getStageDuration(stage: string): number | null {
    const stageData = this.stageProgress[stage as keyof typeof this.stageProgress];
    if (!stageData) return null;
    
    if (stageData.duration !== undefined) {
      return stageData.duration;
    }
    
    if (stageData.started) {
      return Date.now() - stageData.started.getTime();
    }
    
    return null;
  }

  getProgressSnapshot(): {
    percentage: number;
    stage: string;
    step?: string;
    estimatedCompletion?: Date;
    stageBreakdown: Record<string, {
      status: ProcessingStatus;
      duration?: number;
      progress: number;
    }>;
  } {
    const stages = this.getStageOrder();
    const stageBreakdown: Record<string, any> = {};

    stages.forEach((stage, index) => {
      const stageData = this.stageProgress[stage as keyof typeof this.stageProgress];
      const isCompleted = stageData?.status === ProcessingStatus.COMPLETED;
      const isCurrent = stage === this.currentStage;
      
      stageBreakdown[stage] = {
        status: stageData?.status || ProcessingStatus.PENDING,
        duration: stageData?.duration,
        progress: isCompleted ? 100 : (isCurrent ? this.progressPercentage : 0)
      };
    });

    return {
      percentage: this.getOverallProgress(),
      stage: this.currentStage,
      step: this.currentStep,
      estimatedCompletion: this.getEstimatedCompletionTime() || undefined,
      stageBreakdown
    };
  }

  isStuck(): boolean {
    const timeSinceLastUpdate = Date.now() - this.lastUpdateAt.getTime();
    const stuckThreshold = 300000; // 5 minutes
    
    return timeSinceLastUpdate > stuckThreshold && 
           this.progressPercentage < 100 && 
           !this.errorOccurred;
  }
}