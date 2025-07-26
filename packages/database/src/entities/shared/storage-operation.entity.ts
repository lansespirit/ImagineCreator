/**
 * @fileoverview Storage Operation Entity
 *
 * Comprehensive tracking of storage operations with performance monitoring,
 * error handling, and audit trails for compliance and optimization.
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
  ErrorSeverity,
  PerformanceGrade,
} from '@imagine-creator/shared';

import { StorageBucket } from './storage-bucket.entity';
import { StorageObject } from './storage-object.entity';
import { User } from './user.entity';

@Entity('storage_operations')
@Index(['operationType', 'status', 'createdAt'])
@Index(['bucketId', 'operationType'])
@Index(['objectId', 'operationType'])
@Index(['userId', 'createdAt'])
@Index(['status', 'createdAt'])
export class StorageOperation {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  // Operation Identification
  @Column({ name: 'operation_type', type: 'enum', enum: StorageOperationType })
  operationType!: StorageOperationType;

  @Column({ name: 'operation_id', type: 'varchar', length: 200, nullable: true })
  operationId?: string; // External operation ID (e.g., multipart upload ID)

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

  @Column({ name: 'endpoint_url', type: 'varchar', length: 500, nullable: true })
  endpointUrl?: string;

  // Operation Details
  @Column({ name: 'object_key', type: 'varchar', length: 1000, nullable: true })
  objectKey?: string;

  @Column({ name: 'source_location', type: 'varchar', length: 1000, nullable: true })
  sourceLocation?: string;

  @Column({ name: 'destination_location', type: 'varchar', length: 1000, nullable: true })
  destinationLocation?: string;

  @Column({ name: 'operation_parameters', type: 'jsonb', default: '{}' })
  operationParameters!: {
    // Upload parameters
    contentType?: string;
    contentEncoding?: string;
    contentDisposition?: string;
    cacheControl?: string;
    metadata?: Record<string, string>;

    // Copy/Move parameters
    sourceKey?: string;
    destinationKey?: string;
    preserveMetadata?: boolean;

    // Delete parameters
    deleteVersions?: boolean;
    purgeVersions?: boolean;

    // Batch operation parameters
    batchSize?: number;
    concurrency?: number;

    // Lifecycle parameters
    transitionStorageClass?: string;
    lifecycleAction?: string;

    // Access control parameters
    acl?: string;
    publicRead?: boolean;

    // Encryption parameters
    encryption?: string;
    encryptionKeyId?: string;
  };

  // Performance Metrics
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

  @Column({ name: 'throughput_mbps', type: 'decimal', precision: 10, scale: 3, nullable: true })
  throughputMbps?: number;

  @Column({ name: 'latency_ms', type: 'int', nullable: true })
  latencyMs?: number; // Time to first byte

  @Column({ name: 'retry_count', type: 'int', default: 0 })
  retryCount!: number;

  @Column({ name: 'max_retries', type: 'int', default: 3 })
  maxRetries!: number;

  // Progress Tracking
  @Column({ name: 'progress_percentage', type: 'decimal', precision: 5, scale: 2, default: 0 })
  progressPercentage!: number;

  @Column({ name: 'bytes_transferred', type: 'bigint', default: 0 })
  bytesTransferred!: number;

  @Column({ name: 'bytes_total', type: 'bigint', nullable: true })
  bytesTotal?: number;

  @Column({ name: 'objects_completed', type: 'int', default: 0 })
  objectsCompleted!: number;

  @Column({ name: 'objects_failed', type: 'int', default: 0 })
  objectsFailed!: number;

  @Column({ name: 'objects_skipped', type: 'int', default: 0 })
  objectsSkipped!: number;

  // Error Handling
  @Column({ name: 'error_code', type: 'varchar', length: 100, nullable: true })
  errorCode?: string;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage?: string;

  @Column({ name: 'error_severity', type: 'enum', enum: ErrorSeverity, nullable: true })
  errorSeverity?: ErrorSeverity;

  @Column({ name: 'error_details', type: 'jsonb', nullable: true })
  errorDetails?: {
    stackTrace?: string;
    requestId?: string;
    responseCode?: number;
    responseHeaders?: Record<string, string>;
    retryable?: boolean;
    category?: string;
    rootCause?: string;
  };

  @Column({ name: 'last_error_time', type: 'timestamp', nullable: true })
  lastErrorTime?: Date;

  // Result and Response
  @Column({ name: 'result_data', type: 'jsonb', default: '{}' })
  resultData!: {
    // Upload result
    etag?: string;
    versionId?: string;
    location?: string;

    // Copy result
    lastModified?: Date;
    copySourceVersionId?: string;

    // Delete result
    deleteMarker?: boolean;
    deletedVersions?: string[];

    // List result
    objects?: Array<{
      key: string;
      size: number;
      lastModified: Date;
      etag: string;
    }>;

    // Batch result
    successful?: string[];
    failed?: Array<{
      key: string;
      error: string;
      code: string;
    }>;

    // Response metadata
    requestId?: string;
    responseHeaders?: Record<string, string>;
    serverTime?: Date;
  };

  // Quality and Performance Assessment
  @Column({ name: 'performance_grade', type: 'enum', enum: PerformanceGrade, nullable: true })
  performanceGrade?: PerformanceGrade;

  @Column({ name: 'success_rate', type: 'decimal', precision: 5, scale: 2, nullable: true })
  successRate?: number;

  @Column({ name: 'quality_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  qualityScore?: number;

  @Column({ name: 'efficiency_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  efficiencyScore?: number;

  // Cost and Resource Usage
  @Column({ name: 'estimated_cost', type: 'decimal', precision: 10, scale: 6, default: 0 })
  estimatedCost!: number;

  @Column({ name: 'request_cost', type: 'decimal', precision: 10, scale: 6, default: 0 })
  requestCost!: number;

  @Column({ name: 'transfer_cost', type: 'decimal', precision: 10, scale: 6, default: 0 })
  transferCost!: number;

  @Column({ name: 'storage_cost', type: 'decimal', precision: 10, scale: 6, default: 0 })
  storageCost!: number;

  @Column({ name: 'cpu_usage_seconds', type: 'decimal', precision: 8, scale: 3, nullable: true })
  cpuUsageSeconds?: number;

  @Column({ name: 'memory_usage_mb', type: 'decimal', precision: 8, scale: 2, nullable: true })
  memoryUsageMb?: number;

  @Column({ name: 'network_usage_bytes', type: 'bigint', default: 0 })
  networkUsageBytes!: number;

  // Audit and Compliance
  @Column({ name: 'initiated_by', type: 'varchar', length: 100, nullable: true })
  initiatedBy?: string; // User, system, or service name

  @Column({ name: 'client_info', type: 'jsonb', default: '{}' })
  clientInfo!: {
    userAgent?: string;
    ipAddress?: string;
    clientId?: string;
    sessionId?: string;
    requestSource?: string;
    apiVersion?: string;
  };

  @Column({ name: 'security_context', type: 'jsonb', default: '{}' })
  securityContext!: {
    authentication?: {
      method: string;
      principalId: string;
      principalType: string;
    };
    authorization?: {
      permissions: string[];
      roles: string[];
      accessLevel: string;
    };
    encryption?: {
      inTransit: boolean;
      atRest: boolean;
      algorithm?: string;
      keyId?: string;
    };
  };

  // Batch and Workflow Context
  @Column({ name: 'batch_id', type: 'varchar', length: 100, nullable: true })
  batchId?: string;

  @Column({ name: 'workflow_id', type: 'varchar', length: 100, nullable: true })
  workflowId?: string;

  @Column({ name: 'parent_operation_id', type: 'uuid', nullable: true })
  parentOperationId?: string;

  @Column({ name: 'child_operations', type: 'jsonb', default: '[]' })
  childOperations!: Array<{
    operationId: string;
    operationType: StorageOperationType;
    status: OperationStatus;
    startTime: Date;
    endTime?: Date;
  }>;

  // Monitoring and Alerts
  @Column({ name: 'monitoring_enabled', type: 'boolean', default: true })
  monitoringEnabled!: boolean;

  @Column({ name: 'alert_thresholds', type: 'jsonb', default: '{}' })
  alertThresholds!: {
    maxDurationMs?: number;
    minThroughputMbps?: number;
    maxRetries?: number;
    maxErrorRate?: number;
  };

  @Column({ name: 'alerts_triggered', type: 'jsonb', default: '[]' })
  alertsTriggered!: Array<{
    alertType: string;
    threshold: number;
    actualValue: number;
    severity: ErrorSeverity;
    triggeredAt: Date;
    acknowledged: boolean;
  }>;

  // Performance Benchmarking
  @Column({ name: 'benchmark_data', type: 'jsonb', default: '{}' })
  benchmarkData!: {
    expectedDurationMs?: number;
    expectedThroughputMbps?: number;
    historicalAverage?: {
      durationMs: number;
      throughputMbps: number;
      successRate: number;
    };
    performanceComparison?: {
      fasterThanAverage: boolean;
      percentileDuration: number;
      percentileThroughput: number;
    };
  };

  // Metadata and Tags
  @Column({ type: 'jsonb', default: '{}' })
  tags!: Record<string, string>;

  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    purpose?: string;
    priority?: 'low' | 'medium' | 'high' | 'critical';
    environment?: string;
    version?: string;
    buildNumber?: string;
    deploymentId?: string;
    feature?: string;
    experiment?: string;
    tenantId?: string;
    organizationId?: string;
    traceId?: string;
    spanId?: string;

    // Custom business metadata
    campaign?: string;
    project?: string;
    department?: string;
    costCenter?: string;
    dataClassification?: string;

    // Integration metadata
    sourceSystem?: string;
    targetSystem?: string;
    integrationId?: string;
    messageId?: string;
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @ManyToOne(() => StorageBucket, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'bucket_id' })
  bucket?: StorageBucket;

  @ManyToOne(() => StorageObject, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'object_id' })
  object?: StorageObject;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'user_id' })
  user?: User;

  // Business Logic Methods
  startOperation(): void {
    this.status = OperationStatus.RUNNING;
    this.startTime = new Date();
    this.progressPercentage = 0;
  }

  updateProgress(bytesTransferred: number, objectsCompleted?: number): void {
    this.bytesTransferred = bytesTransferred;

    if (objectsCompleted !== undefined) {
      this.objectsCompleted = objectsCompleted;
    }

    if (this.bytesTotal && this.bytesTotal > 0) {
      this.progressPercentage = Math.min(100, (bytesTransferred / this.bytesTotal) * 100);
    }

    if (this.objectsProcessed > 0) {
      this.progressPercentage = Math.min(
        100,
        (this.objectsCompleted / this.objectsProcessed) * 100
      );
    }

    this.calculateThroughput();
  }

  private calculateThroughput(): void {
    if (!this.startTime || this.bytesTransferred === 0) return;

    const elapsedMs = Date.now() - this.startTime.getTime();
    if (elapsedMs > 0) {
      const elapsedSeconds = elapsedMs / 1000;
      const bytesPerSecond = this.bytesTransferred / elapsedSeconds;
      this.throughputMbps = (bytesPerSecond * 8) / (1024 * 1024); // Convert to Mbps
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

    this.bytesProcessed = this.bytesTransferred;
    this.calculatePerformanceMetrics();
    this.calculateCosts();
  }

  failOperation(
    errorCode: string,
    errorMessage: string,
    errorSeverity: ErrorSeverity = ErrorSeverity.ERROR
  ): void {
    this.status = OperationStatus.FAILED;
    this.endTime = new Date();
    this.errorCode = errorCode;
    this.errorMessage = errorMessage;
    this.errorSeverity = errorSeverity;
    this.lastErrorTime = new Date();

    if (this.startTime) {
      this.durationMs = this.endTime.getTime() - this.startTime.getTime();
    }

    this.calculatePerformanceMetrics();
    this.checkAlertThresholds();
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

  private calculatePerformanceMetrics(): void {
    // Calculate success rate
    const totalObjects = this.objectsCompleted + this.objectsFailed;
    this.successRate = totalObjects > 0 ? (this.objectsCompleted / totalObjects) * 100 : 100;

    // Calculate quality score
    let qualityScore = 1.0;

    // Success rate component (50%)
    qualityScore *= (this.successRate / 100) * 0.5 + 0.5;

    // Retry penalty (20%)
    const retryPenalty = Math.min(0.2, this.retryCount * 0.05);
    qualityScore -= retryPenalty;

    // Duration performance (30%)
    if (this.benchmarkData.expectedDurationMs && this.durationMs) {
      const durationRatio = this.durationMs / this.benchmarkData.expectedDurationMs;
      const durationScore = Math.max(0, 2 - durationRatio); // 1.0 if on time, 0 if 2x slower
      qualityScore *= 0.7 + Math.min(0.3, durationScore * 0.3);
    }

    this.qualityScore = Math.max(0, Math.min(1, qualityScore));

    // Calculate efficiency score
    this.calculateEfficiencyScore();

    // Assign performance grade
    this.assignPerformanceGrade();
  }

  private calculateEfficiencyScore(): void {
    let efficiencyScore = 1.0;

    // Throughput efficiency
    if (this.benchmarkData.expectedThroughputMbps && this.throughputMbps) {
      const throughputRatio = this.throughputMbps / this.benchmarkData.expectedThroughputMbps;
      efficiencyScore *= Math.min(1, throughputRatio);
    }

    // Resource efficiency
    if (this.cpuUsageSeconds && this.durationMs) {
      const cpuEfficiency = this.durationMs / 1000 / this.cpuUsageSeconds;
      efficiencyScore *= Math.min(1, cpuEfficiency);
    }

    // Cost efficiency
    if (this.estimatedCost > 0 && this.bytesProcessed > 0) {
      const costPerMB = this.estimatedCost / (this.bytesProcessed / (1024 * 1024));
      // Lower cost per MB = higher efficiency (assuming reasonable baseline)
      const costEfficiency = Math.max(0, 1 - costPerMB / 0.01); // Assuming $0.01/MB baseline
      efficiencyScore *= 0.8 + costEfficiency * 0.2;
    }

    this.efficiencyScore = Math.max(0, Math.min(1, efficiencyScore));
  }

  private assignPerformanceGrade(): void {
    if (!this.qualityScore) {
      this.performanceGrade = PerformanceGrade.UNKNOWN;
      return;
    }

    if (this.qualityScore >= 0.95 && this.retryCount === 0) {
      this.performanceGrade = PerformanceGrade.EXCELLENT;
    } else if (this.qualityScore >= 0.85) {
      this.performanceGrade = PerformanceGrade.GOOD;
    } else if (this.qualityScore >= 0.7) {
      this.performanceGrade = PerformanceGrade.FAIR;
    } else {
      this.performanceGrade = PerformanceGrade.POOR;
    }
  }

  private calculateCosts(): void {
    // Request costs based on operation type
    switch (this.operationType) {
      case StorageOperationType.UPLOAD:
        this.requestCost = 0.0004; // $0.0004 per 1,000 PUT requests
        break;
      case StorageOperationType.DOWNLOAD:
        this.requestCost = 0.0004; // $0.0004 per 1,000 GET requests
        break;
      case StorageOperationType.DELETE:
        this.requestCost = 0; // DELETE requests are usually free
        break;
      case StorageOperationType.COPY:
        this.requestCost = 0.0004; // Similar to PUT
        break;
      case StorageOperationType.LIST:
        this.requestCost = 0.005; // $0.005 per 1,000 LIST requests
        break;
    }

    // Transfer costs
    if (this.operationType === StorageOperationType.DOWNLOAD) {
      const transferGB = this.bytesProcessed / (1024 * 1024 * 1024);
      this.transferCost = transferGB * 0.09; // $0.09 per GB
    }

    // Storage costs (for uploads)
    if (this.operationType === StorageOperationType.UPLOAD) {
      const sizeGB = this.bytesProcessed / (1024 * 1024 * 1024);
      this.storageCost = sizeGB * 0.023; // $0.023 per GB per month (prorated)
    }

    this.estimatedCost = this.requestCost + this.transferCost + this.storageCost;
  }

  private checkAlertThresholds(): void {
    const alerts: Array<{
      alertType: string;
      threshold: number;
      actualValue: number;
      severity: ErrorSeverity;
    }> = [];

    // Duration threshold
    if (
      this.alertThresholds.maxDurationMs &&
      this.durationMs &&
      this.durationMs > this.alertThresholds.maxDurationMs
    ) {
      alerts.push({
        alertType: 'duration_exceeded',
        threshold: this.alertThresholds.maxDurationMs,
        actualValue: this.durationMs,
        severity: ErrorSeverity.WARNING,
      });
    }

    // Throughput threshold
    if (
      this.alertThresholds.minThroughputMbps &&
      this.throughputMbps &&
      this.throughputMbps < this.alertThresholds.minThroughputMbps
    ) {
      alerts.push({
        alertType: 'throughput_below_threshold',
        threshold: this.alertThresholds.minThroughputMbps,
        actualValue: this.throughputMbps,
        severity: ErrorSeverity.WARNING,
      });
    }

    // Retry threshold
    if (this.alertThresholds.maxRetries && this.retryCount > this.alertThresholds.maxRetries) {
      alerts.push({
        alertType: 'retry_count_exceeded',
        threshold: this.alertThresholds.maxRetries,
        actualValue: this.retryCount,
        severity: ErrorSeverity.ERROR,
      });
    }

    // Error rate threshold
    if (
      this.alertThresholds.maxErrorRate &&
      this.successRate !== null &&
      100 - this.successRate > this.alertThresholds.maxErrorRate
    ) {
      alerts.push({
        alertType: 'error_rate_exceeded',
        threshold: this.alertThresholds.maxErrorRate,
        actualValue: 100 - this.successRate,
        severity: ErrorSeverity.CRITICAL,
      });
    }

    // Add alerts to the triggered alerts array
    alerts.forEach(alert => {
      this.alertsTriggered.push({
        ...alert,
        triggeredAt: new Date(),
        acknowledged: false,
      });
    });
  }

  getOperationSummary(): {
    basic: {
      id: string;
      type: StorageOperationType;
      status: OperationStatus;
      duration: number | null;
    };
    performance: {
      throughput: number | null;
      successRate: number | null;
      retryCount: number;
      grade: PerformanceGrade | null;
    };
    progress: {
      percentage: number;
      objectsCompleted: number;
      objectsFailed: number;
      bytesProcessed: number;
    };
    cost: {
      total: number;
      breakdown: {
        request: number;
        transfer: number;
        storage: number;
      };
    };
    error?: {
      code: string;
      message: string;
      severity: ErrorSeverity;
    };
  } {
    return {
      basic: {
        id: this.id,
        type: this.operationType,
        status: this.status,
        duration: this.durationMs,
      },
      performance: {
        throughput: this.throughputMbps,
        successRate: this.successRate,
        retryCount: this.retryCount,
        grade: this.performanceGrade,
      },
      progress: {
        percentage: this.progressPercentage,
        objectsCompleted: this.objectsCompleted,
        objectsFailed: this.objectsFailed,
        bytesProcessed: this.bytesProcessed,
      },
      cost: {
        total: this.estimatedCost,
        breakdown: {
          request: this.requestCost,
          transfer: this.transferCost,
          storage: this.storageCost,
        },
      },
      error: this.errorCode
        ? {
            code: this.errorCode,
            message: this.errorMessage || '',
            severity: this.errorSeverity || ErrorSeverity.ERROR,
          }
        : undefined,
    };
  }

  isSuccessful(): boolean {
    return (
      this.status === OperationStatus.COMPLETED &&
      (this.successRate === null || this.successRate >= 95)
    );
  }

  isHighPerformance(): boolean {
    return (
      this.performanceGrade === PerformanceGrade.EXCELLENT ||
      this.performanceGrade === PerformanceGrade.GOOD
    );
  }

  needsAttention(): boolean {
    return (
      this.status === OperationStatus.FAILED ||
      this.performanceGrade === PerformanceGrade.POOR ||
      this.alertsTriggered.some(
        alert => !alert.acknowledged && alert.severity === ErrorSeverity.CRITICAL
      )
    );
  }

  acknowledgeAlerts(acknowledgedBy: string): void {
    this.alertsTriggered.forEach(alert => {
      if (!alert.acknowledged) {
        alert.acknowledged = true;
        // In a real implementation, you'd store who acknowledged it
      }
    });

    this.metadata = {
      ...this.metadata,
      alerts_acknowledged_by: acknowledgedBy,
      alerts_acknowledged_at: new Date().toISOString(),
    };
  }
}
