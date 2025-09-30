/**
 * @fileoverview Storage Operation Entity - Simplified and Focused
 *
 * Core operation tracking with essential monitoring features only.
 * Removed: performance benchmarking, alert systems, complex analytics.
 * External services handle: APM monitoring, alerting, detailed analytics.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';

import {
  StorageOperationType,
  OperationStatus,
  StorageProvider,
} from '../../../common';

import { StorageBucket } from './storage-bucket.entity';
import { StorageObject } from './storage-object.entity';

@Entity('storage_operations')
@Index(['operationType', 'status', 'createdAt'])
@Index(['bucketId', 'operationType'])
@Index(['objectId', 'operationType'])
@Index(['userId', 'createdAt'])
export class StorageOperation {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  // Operation Identification
  @Column({ name: 'operation_type', type: 'enum', enum: StorageOperationType })
  operationType!: StorageOperationType;

  @Column({ name: 'operation_id', type: 'varchar', length: 200, nullable: true })
  operationId?: string; // External operation ID

  @Column({ type: 'enum', enum: OperationStatus, default: OperationStatus.PENDING })
  status!: OperationStatus;

  @Column({ name: 'correlation_id', type: 'varchar', length: 100, nullable: true })
  correlationId?: string; // For tracing across services

  // Related Entities
  @Column({ name: 'bucket_id', type: 'uuid', nullable: true })
  bucketId?: string;

  @Column({ name: 'object_id', type: 'uuid', nullable: true })
  objectId?: string;

  @Column({ name: 'user_id', type: 'uuid', nullable: true })
  userId?: string;

  // Provider and Location
  @Column({ type: 'enum', enum: StorageProvider })
  provider!: StorageProvider;

  @Column({ type: 'varchar', length: 100 })
  region!: string;

  // Operation Details
  @Column({ name: 'object_key', type: 'varchar', length: 1000, nullable: true })
  objectKey?: string;

  @Column({ name: 'operation_parameters', type: 'jsonb', default: '{}' })
  operationParameters!: {
    contentType?: string;
    sourceKey?: string;
    destinationKey?: string;
    batchSize?: number;
    metadata?: Record<string, string>;
  };

  // Performance Metrics (Essential Only)
  @Column({ name: 'start_time', type: 'timestamp', nullable: true })
  startTime?: Date;

  @Column({ name: 'end_time', type: 'timestamp', nullable: true })
  endTime?: Date;

  @Column({ name: 'duration_ms', type: 'int', nullable: true })
  durationMs?: number;

  @Column({ name: 'bytes_processed', type: 'bigint', default: 0 })
  bytesProcessed!: number;

  @Column({ name: 'objects_processed', type: 'int', default: 0 })
  objectsProcessed!: number;

  @Column({ name: 'retry_count', type: 'int', default: 0 })
  retryCount!: number;

  @Column({ name: 'max_retries', type: 'int', default: 3 })
  maxRetries!: number;

  // Progress Tracking
  @Column({ name: 'progress_percentage', type: 'decimal', precision: 5, scale: 2, default: 0 })
  progressPercentage!: number;

  @Column({ name: 'objects_completed', type: 'int', default: 0 })
  objectsCompleted!: number;

  @Column({ name: 'objects_failed', type: 'int', default: 0 })
  objectsFailed!: number;

  // Error Handling
  @Column({ name: 'error_code', type: 'varchar', length: 100, nullable: true })
  errorCode?: string;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage?: string;

  @Column({ name: 'last_error_time', type: 'timestamp', nullable: true })
  lastErrorTime?: Date;

  // Result Data (Essential Only)
  @Column({ name: 'result_data', type: 'jsonb', default: '{}' })
  resultData!: {
    etag?: string;
    versionId?: string;
    location?: string;
    requestId?: string;
    successful?: string[];
    failed?: Array<{
      key: string;
      error: string;
    }>;
  };

  // Basic Cost Tracking
  @Column({ name: 'estimated_cost', type: 'decimal', precision: 10, scale: 6, default: 0 })
  estimatedCost!: number;

  // Audit Information
  @Column({ name: 'initiated_by', type: 'varchar', length: 100, nullable: true })
  initiatedBy?: string;

  @Column({ name: 'client_info', type: 'jsonb', default: '{}' })
  clientInfo!: {
    userAgent?: string;
    ipAddress?: string;
    sessionId?: string;
  };

  // Context Information
  @Column({ name: 'batch_id', type: 'varchar', length: 100, nullable: true })
  batchId?: string;

  @Column({ name: 'workflow_id', type: 'varchar', length: 100, nullable: true })
  workflowId?: string;

  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    purpose?: string;
    priority?: 'low' | 'medium' | 'high';
    environment?: string;
    project?: string;
    traceId?: string;
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships - all storage entities are in same service (generation-service)
  @ManyToOne(() => StorageBucket, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'bucket_id' })
  bucket?: StorageBucket;

  @ManyToOne(() => StorageObject, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'object_id' })
  object?: StorageObject;

  // NOTE: userId references user-service.users.id but NO foreign key constraint
  // This maintains microservice independence while preserving data relationships

  // Essential Business Logic Only
  startOperation(): void {
    this.status = OperationStatus.RUNNING;
    this.startTime = new Date();
    this.progressPercentage = 0;
  }

  updateProgress(objectsCompleted: number, objectsFailed: number = 0): void {
    this.objectsCompleted = objectsCompleted;
    this.objectsFailed = objectsFailed;

    if (this.objectsProcessed > 0) {
      const totalProcessed = objectsCompleted + objectsFailed;
      this.progressPercentage = Math.min(100, (totalProcessed / this.objectsProcessed) * 100);
    }
  }

  completeOperation(resultData?: Record<string, any>): void {
    this.status = OperationStatus.COMPLETED;
    this.endTime = new Date();
    this.progressPercentage = 100;

    if (this.startTime) {
      this.durationMs = this.endTime.getTime() - this.startTime.getTime();
    }

    if (resultData) {
      this.resultData = { ...this.resultData, ...resultData };
    }

    this.calculateBasicCost();
  }

  failOperation(errorCode: string, errorMessage: string): void {
    this.status = OperationStatus.FAILED;
    this.endTime = new Date();
    this.errorCode = errorCode;
    this.errorMessage = errorMessage;
    this.lastErrorTime = new Date();

    if (this.startTime) {
      this.durationMs = this.endTime.getTime() - this.startTime.getTime();
    }
  }

  retryOperation(): boolean {
    if (this.retryCount >= this.maxRetries) {
      return false;
    }

    this.retryCount++;
    this.status = OperationStatus.RETRYING;
    this.errorCode = undefined;
    this.errorMessage = undefined;
    this.lastErrorTime = new Date();

    return true;
  }

  private calculateBasicCost(): void {
    // Simple cost calculation based on operation type
    switch (this.operationType) {
      case StorageOperationType.UPLOAD:
        this.estimatedCost = 0.0004; // Basic PUT request cost
        break;
      case StorageOperationType.DOWNLOAD:
        const transferGB = this.bytesProcessed / (1024 * 1024 * 1024);
        this.estimatedCost = transferGB * 0.09; // Transfer cost
        break;
      case StorageOperationType.DELETE:
        this.estimatedCost = 0; // Usually free
        break;
      case StorageOperationType.LIST:
        this.estimatedCost = 0.005; // List request cost
        break;
      default:
        this.estimatedCost = 0.001; // Default minimal cost
    }
  }

  getOperationSummary(): {
    id: string;
    type: StorageOperationType;
    status: OperationStatus;
    duration: number | undefined;
    objectsCompleted: number;
    objectsFailed: number;
    progressPercentage: number;
    estimatedCost: number;
    error?: {
      code: string;
      message: string;
    };
  } {
    return {
      id: this.id,
      type: this.operationType,
      status: this.status,
      duration: this.durationMs,
      objectsCompleted: this.objectsCompleted,
      objectsFailed: this.objectsFailed,
      progressPercentage: this.progressPercentage,
      estimatedCost: this.estimatedCost,
      error: this.errorCode
        ? {
            code: this.errorCode,
            message: this.errorMessage || '',
          }
        : undefined,
    };
  }

  isSuccessful(): boolean {
    return this.status === OperationStatus.COMPLETED && this.objectsFailed === 0;
  }

  isInProgress(): boolean {
    return this.status === OperationStatus.RUNNING || this.status === OperationStatus.RETRYING;
  }

  canRetry(): boolean {
    return this.retryCount < this.maxRetries && this.status === OperationStatus.FAILED;
  }
}
