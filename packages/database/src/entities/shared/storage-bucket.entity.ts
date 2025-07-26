/**
 * @fileoverview Storage Bucket Entity
 *
 * Comprehensive cloud storage bucket management with multi-provider support,
 * lifecycle policies, access control, and cost optimization.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';

import {
  StorageProvider,
  StorageClass,
  BucketStatus,
  AccessLevel,
  ReplicationStatus,
  LifecycleAction,
} from '@imagine-creator/shared';

import { StorageObject } from './storage-object.entity';

@Entity('storage_buckets')
@Index(['provider', 'status'])
@Index(['storageClass', 'region'])
@Index(['createdAt', 'status'])
@Index(['bucketName'], { unique: true })
export class StorageBucket {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  // Basic Bucket Information
  @Column({ name: 'bucket_name', type: 'varchar', length: 200, unique: true })
  bucketName!: string;

  @Column({ name: 'display_name', type: 'varchar', length: 200 })
  displayName!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'enum', enum: StorageProvider })
  provider!: StorageProvider;

  @Column({ type: 'varchar', length: 100 })
  region!: string;

  @Column({ type: 'enum', enum: StorageClass, default: StorageClass.STANDARD })
  storageClass!: StorageClass;

  @Column({ type: 'enum', enum: BucketStatus, default: BucketStatus.ACTIVE })
  status!: BucketStatus;

  // Access Control and Security
  @Column({ name: 'access_level', type: 'enum', enum: AccessLevel, default: AccessLevel.PRIVATE })
  accessLevel!: AccessLevel;

  @Column({ name: 'public_read', type: 'boolean', default: false })
  publicRead!: boolean;

  @Column({ name: 'public_write', type: 'boolean', default: false })
  publicWrite!: boolean;

  @Column({ name: 'versioning_enabled', type: 'boolean', default: false })
  versioningEnabled!: boolean;

  @Column({ name: 'encryption_enabled', type: 'boolean', default: true })
  encryptionEnabled!: boolean;

  @Column({ name: 'encryption_type', type: 'varchar', length: 50, nullable: true })
  encryptionType?: string; // AES256, aws:kms, etc.

  @Column({ name: 'encryption_key_id', type: 'varchar', length: 200, nullable: true })
  encryptionKeyId?: string;

  // Access Policies and Permissions
  @Column({ name: 'access_policy', type: 'jsonb', default: '{}' })
  accessPolicy!: {
    version: string;
    statements: Array<{
      sid?: string;
      effect: 'Allow' | 'Deny';
      principal: string | string[] | { [key: string]: string[] };
      action: string | string[];
      resource: string | string[];
      condition?: Record<string, any>;
    }>;
  };

  @Column({ name: 'cors_configuration', type: 'jsonb', default: '[]' })
  corsConfiguration!: Array<{
    id?: string;
    allowedHeaders: string[];
    allowedMethods: string[];
    allowedOrigins: string[];
    exposeHeaders?: string[];
    maxAgeSeconds?: number;
  }>;

  @Column({ name: 'allowed_users', type: 'jsonb', default: '[]' })
  allowedUsers!: Array<{
    userId: string;
    permissions: string[];
    accessType: 'read' | 'write' | 'admin';
    expiresAt?: Date;
  }>;

  // Storage Metrics and Usage
  @Column({ name: 'total_size_bytes', type: 'bigint', default: 0 })
  totalSizeBytes!: number;

  @Column({ name: 'object_count', type: 'int', default: 0 })
  objectCount!: number;

  @Column({ name: 'storage_usage_by_class', type: 'jsonb', default: '{}' })
  storageUsageByClass!: {
    [key in StorageClass]?: {
      sizeBytes: number;
      objectCount: number;
      lastUpdated: Date;
    };
  };

  @Column({ name: 'bandwidth_usage', type: 'jsonb', default: '{}' })
  bandwidthUsage!: {
    uploadBytes: number;
    downloadBytes: number;
    period: 'daily' | 'monthly';
    lastReset: Date;
    peakUsage: {
      date: Date;
      uploadBytesPerSecond: number;
      downloadBytesPerSecond: number;
    };
  };

  // Cost Management
  @Column({ name: 'monthly_cost_estimate', type: 'decimal', precision: 10, scale: 4, default: 0 })
  monthlyCostEstimate!: number;

  @Column({ name: 'cost_breakdown', type: 'jsonb', default: '{}' })
  costBreakdown!: {
    storage: {
      standardCost: number;
      infrequentAccessCost: number;
      archiveCost: number;
      deepArchiveCost: number;
    };
    requests: {
      putCost: number;
      getCost: number;
      deleteCost: number;
      listCost: number;
    };
    dataTransfer: {
      outboundCost: number;
      inboundCost: number;
      crossRegionCost: number;
    };
  };

  @Column({ name: 'cost_optimization_enabled', type: 'boolean', default: false })
  costOptimizationEnabled!: boolean;

  @Column({ name: 'cost_alerts', type: 'jsonb', default: '[]' })
  costAlerts!: Array<{
    threshold: number;
    period: 'daily' | 'monthly';
    alertType: 'email' | 'webhook';
    recipients: string[];
    enabled: boolean;
  }>;

  // Lifecycle Management
  @Column({ name: 'lifecycle_rules', type: 'jsonb', default: '[]' })
  lifecycleRules!: Array<{
    id: string;
    enabled: boolean;
    filter: {
      prefix?: string;
      tags?: Record<string, string>;
      objectSizeGreaterThan?: number;
      objectSizeLessThan?: number;
    };
    transitions: Array<{
      days: number;
      storageClass: StorageClass;
    }>;
    expiration?: {
      days: number;
      expiredObjectDeleteMarker?: boolean;
    };
    noncurrentVersionTransitions?: Array<{
      noncurrentDays: number;
      storageClass: StorageClass;
    }>;
    noncurrentVersionExpiration?: {
      noncurrentDays: number;
    };
    abortIncompleteMultipartUpload?: {
      daysAfterInitiation: number;
    };
  }>;

  @Column({ name: 'auto_delete_enabled', type: 'boolean', default: false })
  autoDeleteEnabled!: boolean;

  @Column({ name: 'auto_delete_after_days', type: 'int', nullable: true })
  autoDeleteAfterDays?: number;

  // Replication and Backup
  @Column({ name: 'replication_enabled', type: 'boolean', default: false })
  replicationEnabled!: boolean;

  @Column({ name: 'replication_status', type: 'enum', enum: ReplicationStatus, nullable: true })
  replicationStatus?: ReplicationStatus;

  @Column({ name: 'replication_configuration', type: 'jsonb', default: '{}' })
  replicationConfiguration!: {
    destinationBucket?: string;
    destinationRegion?: string;
    destinationProvider?: StorageProvider;
    replicationRole?: string;
    prefix?: string;
    priority?: number;
    deleteMarkerReplication?: boolean;
    existingObjectReplication?: boolean;
  };

  @Column({ name: 'backup_enabled', type: 'boolean', default: false })
  backupEnabled!: boolean;

  @Column({ name: 'backup_schedule', type: 'varchar', length: 100, nullable: true })
  backupSchedule?: string; // Cron expression

  @Column({ name: 'backup_retention_days', type: 'int', nullable: true })
  backupRetentionDays?: number;

  // Performance and Optimization
  @Column({ name: 'cdn_enabled', type: 'boolean', default: false })
  cdnEnabled!: boolean;

  @Column({ name: 'cdn_distribution_id', type: 'varchar', length: 200, nullable: true })
  cdnDistributionId?: string;

  @Column({ name: 'cdn_domain', type: 'varchar', length: 200, nullable: true })
  cdnDomain?: string;

  @Column({ name: 'cache_control_max_age', type: 'int', default: 3600 })
  cacheControlMaxAge!: number; // seconds

  @Column({ name: 'compression_enabled', type: 'boolean', default: false })
  compressionEnabled!: boolean;

  @Column({ name: 'multipart_threshold_bytes', type: 'bigint', default: 104857600 })
  multipartThresholdBytes!: number; // 100MB default

  @Column({ name: 'transfer_acceleration_enabled', type: 'boolean', default: false })
  transferAccelerationEnabled!: boolean;

  // Monitoring and Analytics
  @Column({ name: 'logging_enabled', type: 'boolean', default: false })
  loggingEnabled!: boolean;

  @Column({ name: 'access_logging_bucket', type: 'varchar', length: 200, nullable: true })
  accessLoggingBucket?: string;

  @Column({ name: 'access_logging_prefix', type: 'varchar', length: 200, nullable: true })
  accessLoggingPrefix?: string;

  @Column({ name: 'metrics_enabled', type: 'boolean', default: false })
  metricsEnabled!: boolean;

  @Column({ name: 'metrics_configuration', type: 'jsonb', default: '{}' })
  metricsConfiguration!: {
    requestMetrics: boolean;
    storageMetrics: boolean;
    replicationMetrics: boolean;
    filterPrefix?: string;
    filterTags?: Record<string, string>;
  };

  // Performance Metrics
  @Column({ name: 'performance_metrics', type: 'jsonb', default: '{}' })
  performanceMetrics!: {
    averageUploadSpeed?: number; // bytes per second
    averageDownloadSpeed?: number;
    averageLatency?: number; // milliseconds
    successRate?: number; // percentage
    errorRate?: number;
    throughput?: number; // requests per second
    peakConcurrency?: number;
    lastMeasured?: Date;
  };

  // Notification Configuration
  @Column({ name: 'notification_configuration', type: 'jsonb', default: '[]' })
  notificationConfiguration!: Array<{
    id: string;
    events: string[];
    filterPrefix?: string;
    filterSuffix?: string;
    destination: {
      type: 'email' | 'webhook' | 'queue' | 'topic';
      target: string;
      credentials?: Record<string, string>;
    };
    enabled: boolean;
  }>;

  // Compliance and Governance
  @Column({ name: 'compliance_status', type: 'varchar', length: 50, default: 'compliant' })
  complianceStatus!: 'compliant' | 'non_compliant' | 'pending_review';

  @Column({ name: 'data_classification', type: 'varchar', length: 50, nullable: true })
  dataClassification?: 'public' | 'internal' | 'confidential' | 'restricted';

  @Column({ name: 'retention_policy', type: 'jsonb', default: '{}' })
  retentionPolicy!: {
    enabled: boolean;
    retentionPeriodDays?: number;
    legalHoldEnabled?: boolean;
    complianceMode?: 'governance' | 'compliance';
    retentionRules?: Array<{
      id: string;
      days: number;
      mode: 'governance' | 'compliance';
      prefix?: string;
    }>;
  };

  // Integration Configuration
  @Column({ name: 'webhook_endpoints', type: 'jsonb', default: '[]' })
  webhookEndpoints!: Array<{
    url: string;
    events: string[];
    secret?: string;
    enabled: boolean;
    retryPolicy: {
      maxRetries: number;
      backoffMultiplier: number;
      maxBackoffSeconds: number;
    };
  }>;

  @Column({ name: 'api_endpoints', type: 'jsonb', default: '{}' })
  apiEndpoints!: {
    restApi?: string;
    graphqlApi?: string;
    websocketApi?: string;
    customDomain?: string;
    rateLimits?: {
      requestsPerSecond: number;
      burstLimit: number;
    };
  };

  // Health and Status
  @Column({ name: 'health_score', type: 'decimal', precision: 4, scale: 3, default: 1 })
  healthScore!: number;

  @Column({ name: 'availability_sla', type: 'decimal', precision: 5, scale: 4, default: 0.999 })
  availabilitySla!: number;

  @Column({ name: 'uptime_percentage', type: 'decimal', precision: 5, scale: 4, nullable: true })
  uptimePercentage?: number;

  @Column({ name: 'last_health_check', type: 'timestamp', nullable: true })
  lastHealthCheck?: Date;

  @Column({ name: 'health_check_failures', type: 'int', default: 0 })
  healthCheckFailures!: number;

  // Metadata and Tags
  @Column({ type: 'jsonb', default: '{}' })
  tags!: Record<string, string>;

  @Column({ name: 'created_by', type: 'varchar', length: 100 })
  createdBy!: string;

  @Column({ name: 'managed_by', type: 'varchar', length: 100, nullable: true })
  managedBy?: string;

  @Column({ name: 'business_unit', type: 'varchar', length: 100, nullable: true })
  businessUnit?: string;

  @Column({ name: 'cost_center', type: 'varchar', length: 100, nullable: true })
  costCenter?: string;

  @Column({ name: 'environment', type: 'varchar', length: 50, default: 'production' })
  environment!: string;

  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    purpose?: string;
    dataTypes?: string[];
    criticality?: 'low' | 'medium' | 'high' | 'critical';
    backupImportance?: 'low' | 'medium' | 'high';
    accessPatterns?: string[];
    expectedGrowth?: {
      sizePerMonth: number;
      objectsPerMonth: number;
    };
    maintenanceWindow?: {
      dayOfWeek: string;
      startTime: string;
      durationMinutes: number;
      timezone: string;
    };
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @OneToMany(() => StorageObject, object => object.bucket, { cascade: true })
  objects!: StorageObject[];

  // Business Logic Methods
  calculateStorageCost(): void {
    let totalCost = 0;

    // Storage costs by class
    Object.entries(this.storageUsageByClass).forEach(([storageClass, usage]) => {
      const sizeGB = usage.sizeBytes / (1024 * 1024 * 1024);
      let costPerGB = 0;

      switch (storageClass as StorageClass) {
        case StorageClass.STANDARD:
          costPerGB = 0.023; // $0.023 per GB
          break;
        case StorageClass.INFREQUENT_ACCESS:
          costPerGB = 0.0125;
          break;
        case StorageClass.ARCHIVE:
          costPerGB = 0.004;
          break;
        case StorageClass.DEEP_ARCHIVE:
          costPerGB = 0.00099;
          break;
      }

      totalCost += sizeGB * costPerGB;
    });

    // Add data transfer costs
    const transferCostPerGB = 0.09; // $0.09 per GB for outbound transfer
    const transferGB = this.bandwidthUsage.downloadBytes / (1024 * 1024 * 1024);
    totalCost += transferGB * transferCostPerGB;

    this.monthlyCostEstimate = totalCost;
    this.updateCostBreakdown();
  }

  private updateCostBreakdown(): void {
    const totalSizeGB = this.totalSizeBytes / (1024 * 1024 * 1024);
    const transferGB = this.bandwidthUsage.downloadBytes / (1024 * 1024 * 1024);

    this.costBreakdown = {
      storage: {
        standardCost:
          ((this.storageUsageByClass[StorageClass.STANDARD]?.sizeBytes || 0) / 1024 ** 3) * 0.023,
        infrequentAccessCost:
          ((this.storageUsageByClass[StorageClass.INFREQUENT_ACCESS]?.sizeBytes || 0) / 1024 ** 3) *
          0.0125,
        archiveCost:
          ((this.storageUsageByClass[StorageClass.ARCHIVE]?.sizeBytes || 0) / 1024 ** 3) * 0.004,
        deepArchiveCost:
          ((this.storageUsageByClass[StorageClass.DEEP_ARCHIVE]?.sizeBytes || 0) / 1024 ** 3) *
          0.00099,
      },
      requests: {
        putCost: 0, // Would be calculated based on actual request metrics
        getCost: 0,
        deleteCost: 0,
        listCost: 0,
      },
      dataTransfer: {
        outboundCost: transferGB * 0.09,
        inboundCost: 0, // Usually free
        crossRegionCost: 0,
      },
    };
  }

  addLifecycleRule(
    id: string,
    filter: { prefix?: string; tags?: Record<string, string> },
    transitions: Array<{ days: number; storageClass: StorageClass }>,
    expiration?: { days: number }
  ): void {
    const rule = {
      id,
      enabled: true,
      filter,
      transitions,
      expiration,
      noncurrentVersionTransitions: [],
      noncurrentVersionExpiration: undefined,
      abortIncompleteMultipartUpload: {
        daysAfterInitiation: 7,
      },
    };

    this.lifecycleRules.push(rule);
  }

  updateStorageUsage(
    sizeBytes: number,
    objectCount: number,
    storageClass: StorageClass = StorageClass.STANDARD
  ): void {
    // Update total metrics
    this.totalSizeBytes = sizeBytes;
    this.objectCount = objectCount;

    // Update usage by storage class
    if (!this.storageUsageByClass[storageClass]) {
      this.storageUsageByClass[storageClass] = {
        sizeBytes: 0,
        objectCount: 0,
        lastUpdated: new Date(),
      };
    }

    this.storageUsageByClass[storageClass] = {
      sizeBytes,
      objectCount,
      lastUpdated: new Date(),
    };

    // Recalculate costs
    this.calculateStorageCost();
  }

  enableReplication(
    destinationBucket: string,
    destinationRegion: string,
    destinationProvider: StorageProvider = this.provider
  ): void {
    this.replicationEnabled = true;
    this.replicationStatus = ReplicationStatus.ENABLED;
    this.replicationConfiguration = {
      destinationBucket,
      destinationRegion,
      destinationProvider,
      priority: 1,
      deleteMarkerReplication: true,
      existingObjectReplication: false,
    };
  }

  addNotification(
    id: string,
    events: string[],
    destinationType: 'email' | 'webhook' | 'queue' | 'topic',
    target: string,
    filterPrefix?: string
  ): void {
    this.notificationConfiguration.push({
      id,
      events,
      filterPrefix,
      filterSuffix: undefined,
      destination: {
        type: destinationType,
        target,
      },
      enabled: true,
    });
  }

  calculateHealthScore(): void {
    let score = 1.0;

    // Uptime component (40%)
    if (this.uptimePercentage !== null && this.uptimePercentage !== undefined) {
      const uptimeScore = this.uptimePercentage / 100;
      score *= 0.6 + uptimeScore * 0.4; // Weight 40%
    }

    // Error rate component (30%)
    if (this.performanceMetrics.errorRate !== undefined) {
      const errorPenalty = Math.min(0.3, this.performanceMetrics.errorRate / 100);
      score -= errorPenalty;
    }

    // Security component (20%)
    let securityScore = 0;
    if (this.encryptionEnabled) securityScore += 0.1;
    if (this.accessLevel === AccessLevel.PRIVATE) securityScore += 0.05;
    if (this.versioningEnabled) securityScore += 0.05;
    score *= 0.8 + securityScore;

    // Performance component (10%)
    if (this.performanceMetrics.successRate !== undefined) {
      const performanceScore = this.performanceMetrics.successRate / 100;
      score *= 0.9 + performanceScore * 0.1;
    }

    this.healthScore = Math.max(0, Math.min(1, score));
  }

  isHealthy(): boolean {
    return (
      this.healthScore >= 0.8 && this.status === BucketStatus.ACTIVE && this.healthCheckFailures < 3
    );
  }

  needsAttention(): boolean {
    return (
      this.healthScore < 0.6 ||
      this.status === BucketStatus.ERROR ||
      this.healthCheckFailures >= 5 ||
      (this.costOptimizationEnabled && this.monthlyCostEstimate > 1000)
    );
  }

  getBucketSummary(): {
    basic: {
      name: string;
      provider: StorageProvider;
      region: string;
      storageClass: StorageClass;
      status: BucketStatus;
    };
    usage: {
      totalSize: number;
      objectCount: number;
      monthlyCost: number;
    };
    security: {
      accessLevel: AccessLevel;
      encryptionEnabled: boolean;
      versioningEnabled: boolean;
      publicAccess: boolean;
    };
    features: {
      cdnEnabled: boolean;
      replicationEnabled: boolean;
      lifecycleRulesCount: number;
      backupEnabled: boolean;
    };
    health: {
      score: number;
      uptime: number | null;
      lastCheck: Date | null;
      isHealthy: boolean;
    };
  } {
    return {
      basic: {
        name: this.bucketName,
        provider: this.provider,
        region: this.region,
        storageClass: this.storageClass,
        status: this.status,
      },
      usage: {
        totalSize: this.totalSizeBytes,
        objectCount: this.objectCount,
        monthlyCost: this.monthlyCostEstimate,
      },
      security: {
        accessLevel: this.accessLevel,
        encryptionEnabled: this.encryptionEnabled,
        versioningEnabled: this.versioningEnabled,
        publicAccess: this.publicRead || this.publicWrite,
      },
      features: {
        cdnEnabled: this.cdnEnabled,
        replicationEnabled: this.replicationEnabled,
        lifecycleRulesCount: this.lifecycleRules.length,
        backupEnabled: this.backupEnabled,
      },
      health: {
        score: this.healthScore,
        uptime: this.uptimePercentage,
        lastCheck: this.lastHealthCheck,
        isHealthy: this.isHealthy(),
      },
    };
  }

  optimizeForCost(): Array<{
    recommendation: string;
    potentialSavings: number;
    effort: 'low' | 'medium' | 'high';
    impact: 'low' | 'medium' | 'high';
  }> {
    const recommendations: Array<{
      recommendation: string;
      potentialSavings: number;
      effort: 'low' | 'medium' | 'high';
      impact: 'low' | 'medium' | 'high';
    }> = [];

    // Check for objects that could be transitioned to cheaper storage classes
    const standardUsage = this.storageUsageByClass[StorageClass.STANDARD];
    if (standardUsage && standardUsage.sizeBytes > 0) {
      const standardCostPerMonth = (standardUsage.sizeBytes / 1024 ** 3) * 0.023;
      const potentialIASavings = standardCostPerMonth * 0.45; // ~45% savings with IA

      if (potentialIASavings > 10) {
        recommendations.push({
          recommendation:
            'Transition objects older than 30 days to Infrequent Access storage class',
          potentialSavings: potentialIASavings,
          effort: 'low',
          impact: 'medium',
        });
      }
    }

    // Check for lifecycle rule optimization
    if (this.lifecycleRules.length === 0 && this.objectCount > 1000) {
      recommendations.push({
        recommendation:
          'Implement lifecycle rules to automatically transition or delete old objects',
        potentialSavings: this.monthlyCostEstimate * 0.3,
        effort: 'medium',
        impact: 'high',
      });
    }

    // Check for CDN optimization
    if (!this.cdnEnabled && this.bandwidthUsage.downloadBytes > 100 * 1024 ** 3) {
      // >100GB
      const transferSavings = (this.bandwidthUsage.downloadBytes / 1024 ** 3) * 0.05; // ~55% savings
      recommendations.push({
        recommendation: 'Enable CDN to reduce data transfer costs',
        potentialSavings: transferSavings,
        effort: 'medium',
        impact: 'high',
      });
    }

    return recommendations;
  }

  validateConfiguration(): { isValid: boolean; errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate bucket name
    if (!this.bucketName || this.bucketName.length < 3) {
      errors.push('Bucket name must be at least 3 characters long');
    }

    // Validate encryption
    if (!this.encryptionEnabled) {
      warnings.push('Encryption is not enabled - consider enabling for security');
    }

    // Validate public access
    if (this.publicRead || this.publicWrite) {
      warnings.push('Public access is enabled - ensure this is intentional');
    }

    // Validate backup configuration
    if (!this.backupEnabled && this.metadata.criticality === 'high') {
      warnings.push('Backup is not enabled for high-criticality data');
    }

    // Validate lifecycle rules for cost optimization
    if (this.objectCount > 1000 && this.lifecycleRules.length === 0) {
      warnings.push('No lifecycle rules configured - consider adding them for cost optimization');
    }

    // Validate replication for disaster recovery
    if (!this.replicationEnabled && this.metadata.criticality === 'critical') {
      warnings.push('Replication is not enabled for critical data');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }
}
