/**
 * @fileoverview Generation Queue Entity
 * 
 * Manages priority-based queuing system for image generation tasks
 * with load balancing and resource management capabilities.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index
} from 'typeorm';

import {
  QueuePriority,
  EntityStatus,
  ProcessingStatus
} from '@imagine-creator/shared';

import { GenerationTask } from './generation-task.entity';

@Entity('generation_queues')
@Index(['name'], { unique: true })
@Index(['status', 'priority'])
@Index(['isActive', 'status'])
export class GenerationQueue {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'enum', enum: QueuePriority })
  priority!: QueuePriority;

  @Column({ type: 'enum', enum: ProcessingStatus, default: ProcessingStatus.PENDING })
  status!: ProcessingStatus;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  // Queue Configuration
  @Column({ name: 'max_concurrent_tasks', type: 'int', default: 10 })
  maxConcurrentTasks!: number;

  @Column({ name: 'max_queue_size', type: 'int', default: 1000 })
  maxQueueSize!: number;

  @Column({ name: 'task_timeout_minutes', type: 'int', default: 30 })
  taskTimeoutMinutes!: number;

  @Column({ name: 'retry_attempts', type: 'int', default: 3 })
  retryAttempts!: number;

  // Resource Constraints
  @Column({ type: 'jsonb', default: '{}' })
  resourceLimits!: {
    cpuLimit?: number;
    memoryLimit?: number;
    gpuLimit?: number;
    diskLimit?: number;
  };

  @Column({ type: 'jsonb', default: '[]' })
  allowedModels!: string[];

  @Column({ type: 'jsonb', default: '[]' })
  supportedSizes!: string[];

  // Queue Statistics
  @Column({ name: 'current_task_count', type: 'int', default: 0 })
  currentTaskCount!: number;

  @Column({ name: 'processing_task_count', type: 'int', default: 0 })
  processingTaskCount!: number;

  @Column({ name: 'total_processed', type: 'int', default: 0 })
  totalProcessed!: number;

  @Column({ name: 'total_failed', type: 'int', default: 0 })
  totalFailed!: number;

  @Column({ name: 'average_processing_time', type: 'int', default: 0 })
  averageProcessingTime!: number;

  // Health and Performance
  @Column({ name: 'last_processed_at', type: 'timestamp', nullable: true })
  lastProcessedAt?: Date;

  @Column({ name: 'last_health_check', type: 'timestamp', nullable: true })
  lastHealthCheck?: Date;

  @Column({ type: 'boolean', default: true })
  isHealthy!: boolean;

  @Column({ name: 'error_rate', type: 'decimal', precision: 5, scale: 4, default: 0 })
  errorRate!: number;

  @Column({ name: 'throughput_per_hour', type: 'decimal', precision: 10, scale: 2, default: 0 })
  throughputPerHour!: number;

  @Column({ type: 'jsonb', default: '{}' })
  metadata!: Record<string, any>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @OneToMany(() => GenerationTask, task => task.queue)
  tasks!: GenerationTask[];

  // Business Logic Methods
  canAcceptTask(task?: GenerationTask): boolean {
    if (!this.isActive || !this.isHealthy) {
      return false;
    }

    if (this.currentTaskCount >= this.maxQueueSize) {
      return false;
    }

    if (this.processingTaskCount >= this.maxConcurrentTasks) {
      return false;
    }

    // Check model compatibility
    if (task && this.allowedModels.length > 0) {
      const taskModel = task.modelConfiguration?.model;
      if (taskModel && !this.allowedModels.includes(taskModel)) {
        return false;
      }
    }

    // Check size compatibility
    if (task && this.supportedSizes.length > 0) {
      if (!this.supportedSizes.includes(task.size)) {
        return false;
      }
    }

    return true;
  }

  calculatePriorityScore(task: GenerationTask): number {
    let score = task.priority * 1000; // Base priority
    
    // Add queue priority bonus
    score += this.priority * 100;
    
    // Add retry bonus
    score += task.retryCount * 50;
    
    // Add wait time bonus
    const waitTime = Date.now() - task.createdAt.getTime();
    score += Math.floor(waitTime / 60000); // 1 point per minute
    
    return score;
  }

  updateStatistics(processingTime: number, success: boolean): void {
    this.totalProcessed++;
    
    if (!success) {
      this.totalFailed++;
    }

    // Update average processing time
    if (this.totalProcessed === 1) {
      this.averageProcessingTime = processingTime;
    } else {
      this.averageProcessingTime = Math.round(
        (this.averageProcessingTime * (this.totalProcessed - 1) + processingTime) / this.totalProcessed
      );
    }

    // Update error rate
    this.errorRate = this.totalFailed / this.totalProcessed;

    // Update throughput (tasks per hour)
    const hoursActive = (Date.now() - this.createdAt.getTime()) / (1000 * 60 * 60);
    this.throughputPerHour = this.totalProcessed / Math.max(hoursActive, 0.1);

    this.lastProcessedAt = new Date();
  }

  updateTaskCounts(currentCount: number, processingCount: number): void {
    this.currentTaskCount = currentCount;
    this.processingTaskCount = processingCount;
  }

  getCapacityUtilization(): number {
    return (this.processingTaskCount / this.maxConcurrentTasks) * 100;
  }

  getQueueUtilization(): number {
    return (this.currentTaskCount / this.maxQueueSize) * 100;
  }

  getAverageWaitTime(): number {
    if (this.throughputPerHour === 0) return 0;
    return (this.currentTaskCount / this.throughputPerHour) * 60; // minutes
  }

  isOverloaded(): boolean {
    return this.getCapacityUtilization() > 90 || 
           this.getQueueUtilization() > 80 ||
           this.errorRate > 0.1;
  }

  shouldScale(): boolean {
    return this.getCapacityUtilization() > 75 && 
           this.currentTaskCount > this.maxConcurrentTasks * 2;
  }

  getHealthStatus(): {
    status: 'healthy' | 'degraded' | 'unhealthy';
    issues: string[];
    metrics: Record<string, number>;
  } {
    const issues: string[] = [];
    let status: 'healthy' | 'degraded' | 'unhealthy' = 'healthy';

    // Check error rate
    if (this.errorRate > 0.2) {
      issues.push('High error rate');
      status = 'unhealthy';
    } else if (this.errorRate > 0.1) {
      issues.push('Elevated error rate');
      status = 'degraded';
    }

    // Check capacity utilization
    const capacityUtil = this.getCapacityUtilization();
    if (capacityUtil > 95) {
      issues.push('Queue at capacity');
      status = 'unhealthy';
    } else if (capacityUtil > 80) {
      issues.push('High capacity utilization');
      if (status === 'healthy') status = 'degraded';
    }

    // Check if queue is stuck
    const timeSinceLastProcessed = this.lastProcessedAt ? 
      Date.now() - this.lastProcessedAt.getTime() : 0;
    if (this.currentTaskCount > 0 && timeSinceLastProcessed > 600000) { // 10 minutes
      issues.push('Queue appears stuck');
      status = 'unhealthy';
    }

    return {
      status,
      issues,
      metrics: {
        capacityUtilization: capacityUtil,
        queueUtilization: this.getQueueUtilization(),
        errorRate: this.errorRate,
        throughputPerHour: this.throughputPerHour,
        averageWaitTime: this.getAverageWaitTime()
      }
    };
  }
}