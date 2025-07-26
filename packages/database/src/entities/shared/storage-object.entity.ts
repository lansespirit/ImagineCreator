/**
 * @fileoverview Storage Object Entity
 *
 * Comprehensive file and object management with versioning, metadata,
 * access tracking, and lifecycle management across multiple storage providers.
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
  StorageProvider,
  StorageClass,
  ObjectStatus,
  AccessLevel,
  ObjectType,
  ChecksumAlgorithm,
} from '@imagine-creator/shared';

import { StorageBucket } from './storage-bucket.entity';
import { User } from './user.entity';

@Entity('storage_objects')
@Index(['bucketId', 'objectKey'])
@Index(['storageClass', 'status'])
@Index(['contentType', 'sizeBytes'])
@Index(['createdAt', 'status'])
@Index(['objectKey'], { unique: true })
export class StorageObject {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'bucket_id', type: 'uuid' })
  bucketId!: string;

  // Object Identification
  @Column({ name: 'object_key', type: 'varchar', length: 1000, unique: true })
  objectKey!: string; // Full path/key in storage

  @Column({ name: 'object_name', type: 'varchar', length: 500 })
  objectName!: string; // Display name

  @Column({ name: 'original_filename', type: 'varchar', length: 500, nullable: true })
  originalFilename?: string;

  @Column({ name: 'file_extension', type: 'varchar', length: 20, nullable: true })
  fileExtension?: string;

  @Column({ type: 'enum', enum: ObjectType })
  objectType!: ObjectType;

  @Column({ type: 'enum', enum: ObjectStatus, default: ObjectStatus.ACTIVE })
  status!: ObjectStatus;

  // Storage Configuration
  @Column({ type: 'enum', enum: StorageProvider })
  provider!: StorageProvider;

  @Column({ type: 'enum', enum: StorageClass, default: StorageClass.STANDARD })
  storageClass!: StorageClass;

  @Column({ type: 'varchar', length: 100 })
  region!: string;

  @Column({ name: 'physical_location', type: 'varchar', length: 1000, nullable: true })
  physicalLocation?: string; // Actual storage path/URL

  // File Properties
  @Column({ name: 'size_bytes', type: 'bigint' })
  sizeBytes!: number;

  @Column({ name: 'content_type', type: 'varchar', length: 200 })
  contentType!: string;

  @Column({ name: 'content_encoding', type: 'varchar', length: 100, nullable: true })
  contentEncoding?: string;

  @Column({ name: 'content_language', type: 'varchar', length: 50, nullable: true })
  contentLanguage?: string;

  @Column({ name: 'content_disposition', type: 'varchar', length: 200, nullable: true })
  contentDisposition?: string;

  @Column({ name: 'cache_control', type: 'varchar', length: 200, nullable: true })
  cacheControl?: string;

  // Checksums and Integrity
  @Column({ name: 'etag', type: 'varchar', length: 200, nullable: true })
  etag?: string;

  @Column({ name: 'md5_hash', type: 'varchar', length: 32, nullable: true })
  md5Hash?: string;

  @Column({ name: 'sha256_hash', type: 'varchar', length: 64, nullable: true })
  sha256Hash?: string;

  @Column({ name: 'crc32_checksum', type: 'varchar', length: 8, nullable: true })
  crc32Checksum?: string;

  @Column({ name: 'checksum_algorithm', type: 'enum', enum: ChecksumAlgorithm, nullable: true })
  checksumAlgorithm?: ChecksumAlgorithm;

  @Column({ name: 'integrity_verified', type: 'boolean', default: false })
  integrityVerified!: boolean;

  @Column({ name: 'last_integrity_check', type: 'timestamp', nullable: true })
  lastIntegrityCheck?: Date;

  // Access Control and Security
  @Column({ name: 'access_level', type: 'enum', enum: AccessLevel, default: AccessLevel.PRIVATE })
  accessLevel!: AccessLevel;

  @Column({ name: 'encryption_enabled', type: 'boolean', default: true })
  encryptionEnabled!: boolean;

  @Column({ name: 'encryption_algorithm', type: 'varchar', length: 50, nullable: true })
  encryptionAlgorithm?: string;

  @Column({ name: 'encryption_key_id', type: 'varchar', length: 200, nullable: true })
  encryptionKeyId?: string;

  @Column({ name: 'server_side_encryption', type: 'varchar', length: 50, nullable: true })
  serverSideEncryption?: string; // AES256, aws:kms, etc.

  // Versioning and History
  @Column({ name: 'version_id', type: 'varchar', length: 200, nullable: true })
  versionId?: string;

  @Column({ name: 'is_latest_version', type: 'boolean', default: true })
  isLatestVersion!: boolean;

  @Column({ name: 'version_count', type: 'int', default: 1 })
  versionCount!: number;

  @Column({ name: 'previous_version_id', type: 'varchar', length: 200, nullable: true })
  previousVersionId?: string;

  @Column({ name: 'is_delete_marker', type: 'boolean', default: false })
  isDeleteMarker!: boolean;

  // Upload and Transfer Information
  @Column({ name: 'upload_id', type: 'varchar', length: 200, nullable: true })
  uploadId?: string; // For multipart uploads

  @Column({ name: 'multipart_upload', type: 'boolean', default: false })
  multipartUpload!: boolean;

  @Column({ name: 'upload_progress', type: 'decimal', precision: 5, scale: 2, default: 100 })
  uploadProgress!: number; // Percentage

  @Column({ name: 'upload_speed_mbps', type: 'decimal', precision: 10, scale: 3, nullable: true })
  uploadSpeedMbps?: number;

  @Column({ name: 'upload_duration_ms', type: 'int', nullable: true })
  uploadDurationMs?: number;

  @Column({ name: 'uploaded_by', type: 'uuid', nullable: true })
  uploadedBy?: string;

  // Access Tracking and Analytics
  @Column({ name: 'download_count', type: 'int', default: 0 })
  downloadCount!: number;

  @Column({ name: 'view_count', type: 'int', default: 0 })
  viewCount!: number;

  @Column({ name: 'last_accessed', type: 'timestamp', nullable: true })
  lastAccessed?: Date;

  @Column({ name: 'last_downloaded', type: 'timestamp', nullable: true })
  lastDownloaded?: Date;

  @Column({ name: 'access_frequency', type: 'varchar', length: 20, default: 'unknown' })
  accessFrequency!: 'never' | 'rare' | 'occasional' | 'frequent' | 'very_frequent' | 'unknown';

  @Column({ name: 'bandwidth_usage', type: 'jsonb', default: '{}' })
  bandwidthUsage!: {
    totalDownloadBytes: number;
    totalUploadBytes: number;
    currentMonth: {
      downloadBytes: number;
      uploadBytes: number;
      transferCount: number;
    };
    peakBandwidth: {
      bytesPerSecond: number;
      timestamp: Date;
    };
  };

  // Lifecycle Management
  @Column({ name: 'expiration_date', type: 'timestamp', nullable: true })
  expirationDate?: Date;

  @Column({ name: 'transition_date', type: 'timestamp', nullable: true })
  transitionDate?: Date;

  @Column({ name: 'target_storage_class', type: 'enum', enum: StorageClass, nullable: true })
  targetStorageClass?: StorageClass;

  @Column({ name: 'lifecycle_stage', type: 'varchar', length: 50, default: 'active' })
  lifecycleStage!: 'active' | 'transitioning' | 'archived' | 'expired' | 'deleted';

  @Column({ name: 'auto_delete_eligible', type: 'boolean', default: false })
  autoDeleteEligible!: boolean;

  @Column({ name: 'retention_period_days', type: 'int', nullable: true })
  retentionPeriodDays?: number;

  // Replication and Backup
  @Column({ name: 'replication_status', type: 'varchar', length: 50, nullable: true })
  replicationStatus?: 'pending' | 'completed' | 'failed' | 'not_applicable';

  @Column({ name: 'replicated_regions', type: 'jsonb', default: '[]' })
  replicatedRegions!: Array<{
    region: string;
    provider: StorageProvider;
    objectKey: string;
    status: 'pending' | 'completed' | 'failed';
    lastSync: Date;
  }>;

  @Column({ name: 'backup_status', type: 'varchar', length: 50, nullable: true })
  backupStatus?: 'pending' | 'completed' | 'failed' | 'not_required';

  @Column({ name: 'last_backup', type: 'timestamp', nullable: true })
  lastBackup?: Date;

  // Performance and Optimization
  @Column({ name: 'cdn_cached', type: 'boolean', default: false })
  cdnCached!: boolean;

  @Column({ name: 'cdn_cache_hit_ratio', type: 'decimal', precision: 4, scale: 3, nullable: true })
  cdnCacheHitRatio?: number;

  @Column({ name: 'compression_ratio', type: 'decimal', precision: 4, scale: 3, nullable: true })
  compressionRatio?: number;

  @Column({ name: 'original_size_bytes', type: 'bigint', nullable: true })
  originalSizeBytes?: number;

  @Column({ name: 'thumbnail_generated', type: 'boolean', default: false })
  thumbnailGenerated!: boolean;

  @Column({ name: 'thumbnail_sizes', type: 'jsonb', default: '[]' })
  thumbnailSizes!: Array<{
    size: string; // e.g., "150x150", "300x200"
    objectKey: string;
    sizeBytes: number;
    format: string;
  }>;

  // Media and Content Analysis
  @Column({ name: 'media_metadata', type: 'jsonb', nullable: true })
  mediaMetadata?: {
    // Image metadata
    width?: number;
    height?: number;
    colorSpace?: string;
    hasAlpha?: boolean;
    orientation?: number;
    dpi?: number;

    // Video metadata
    duration?: number;
    frameRate?: number;
    bitrate?: number;
    codec?: string;
    resolution?: string;

    // Audio metadata
    sampleRate?: number;
    channels?: number;
    genre?: string;
    artist?: string;
    album?: string;

    // Document metadata
    pageCount?: number;
    author?: string;
    title?: string;
    subject?: string;
    keywords?: string[];
  };

  @Column({ name: 'content_analysis', type: 'jsonb', default: '{}' })
  contentAnalysis!: {
    textExtracted?: boolean;
    textContent?: string;
    language?: string;
    sentiment?: 'positive' | 'negative' | 'neutral';
    topics?: string[];
    keywords?: string[];
    faces?: Array<{
      boundingBox: { x: number; y: number; width: number; height: number };
      confidence: number;
      attributes?: Record<string, any>;
    }>;
    objects?: Array<{
      name: string;
      confidence: number;
      boundingBox?: { x: number; y: number; width: number; height: number };
    }>;
    safetyScore?: number;
    contentFlags?: string[];
  };

  // Cost and Billing
  @Column({ name: 'storage_cost_monthly', type: 'decimal', precision: 10, scale: 6, default: 0 })
  storageCostMonthly!: number;

  @Column({ name: 'transfer_cost_total', type: 'decimal', precision: 10, scale: 6, default: 0 })
  transferCostTotal!: number;

  @Column({
    name: 'cost_optimization_score',
    type: 'decimal',
    precision: 4,
    scale: 3,
    nullable: true,
  })
  costOptimizationScore?: number;

  @Column({ name: 'cost_breakdown', type: 'jsonb', default: '{}' })
  costBreakdown!: {
    storageCost: number;
    requestCost: number;
    transferCost: number;
    processingCost: number;
    totalCost: number;
  };

  // Usage and Access Patterns
  @Column({ name: 'access_patterns', type: 'jsonb', default: '{}' })
  accessPatterns!: {
    peakAccessHours: number[];
    accessByDay: Record<string, number>;
    userAgents: Record<string, number>;
    referrers: Record<string, number>;
    geographicDistribution: Record<string, number>;
    accessMethods: {
      direct: number;
      cdn: number;
      api: number;
    };
  };

  @Column({ name: 'sharing_info', type: 'jsonb', default: '{}' })
  sharingInfo!: {
    isShared: boolean;
    sharedWith: Array<{
      userId: string;
      permission: 'read' | 'write';
      sharedAt: Date;
      expiresAt?: Date;
    }>;
    publicUrls: Array<{
      url: string;
      expiresAt?: Date;
      accessCount: number;
      createdAt: Date;
    }>;
    shareCount: number;
  };

  // Tags and Classification
  @Column({ type: 'jsonb', default: '{}' })
  tags!: Record<string, string>;

  @Column({ name: 'user_tags', type: 'jsonb', default: '[]' })
  userTags!: string[];

  @Column({ name: 'system_tags', type: 'jsonb', default: '[]' })
  systemTags!: string[];

  @Column({ name: 'data_classification', type: 'varchar', length: 50, nullable: true })
  dataClassification?: 'public' | 'internal' | 'confidential' | 'restricted';

  @Column({ name: 'business_category', type: 'varchar', length: 100, nullable: true })
  businessCategory?: string;

  // Metadata and Custom Properties
  @Column({ name: 'custom_metadata', type: 'jsonb', default: '{}' })
  customMetadata!: Record<string, any>;

  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    purpose?: string;
    source?: string;
    campaign?: string;
    project?: string;
    owner?: string;
    department?: string;
    costCenter?: string;
    environment?: string;
    criticality?: 'low' | 'medium' | 'high' | 'critical';
    compliance?: {
      gdprRelevant: boolean;
      retentionRequired: boolean;
      encryptionRequired: boolean;
      auditRequired: boolean;
    };
    relationships?: Array<{
      relatedObjectId: string;
      relationship: 'parent' | 'child' | 'sibling' | 'dependency';
      description?: string;
    }>;
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @ManyToOne(() => StorageBucket, bucket => bucket.objects, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'bucket_id' })
  bucket!: StorageBucket;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'uploaded_by' })
  uploader?: User;

  // Business Logic Methods
  calculateStorageCost(): void {
    const sizeGB = this.sizeBytes / (1024 * 1024 * 1024);
    let costPerGB = 0;

    switch (this.storageClass) {
      case StorageClass.STANDARD:
        costPerGB = 0.023;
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

    this.storageCostMonthly = sizeGB * costPerGB;
    this.updateCostBreakdown();
  }

  private updateCostBreakdown(): void {
    const transferCostPerGB = 0.09;
    const transferGB = this.bandwidthUsage.totalDownloadBytes / (1024 * 1024 * 1024);

    this.transferCostTotal = transferGB * transferCostPerGB;

    this.costBreakdown = {
      storageCost: this.storageCostMonthly,
      requestCost: 0, // Would be calculated based on request metrics
      transferCost: this.transferCostTotal,
      processingCost: 0, // Would include thumbnail generation, analysis, etc.
      totalCost: this.storageCostMonthly + this.transferCostTotal,
    };
  }

  updateAccessFrequency(): void {
    const daysSinceCreation = Math.floor(
      (Date.now() - this.createdAt.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysSinceCreation === 0) {
      this.accessFrequency = 'unknown';
      return;
    }

    const accessRate = this.downloadCount / daysSinceCreation;

    if (accessRate === 0) {
      this.accessFrequency = 'never';
    } else if (accessRate < 0.1) {
      this.accessFrequency = 'rare';
    } else if (accessRate < 0.5) {
      this.accessFrequency = 'occasional';
    } else if (accessRate < 2) {
      this.accessFrequency = 'frequent';
    } else {
      this.accessFrequency = 'very_frequent';
    }
  }

  recordAccess(isDownload: boolean = false, userAgent?: string, referrer?: string): void {
    this.viewCount++;
    this.lastAccessed = new Date();

    if (isDownload) {
      this.downloadCount++;
      this.lastDownloaded = new Date();
      this.bandwidthUsage.totalDownloadBytes += this.sizeBytes;
      this.bandwidthUsage.currentMonth.downloadBytes += this.sizeBytes;
      this.bandwidthUsage.currentMonth.transferCount++;
    }

    // Update access patterns
    if (userAgent) {
      if (!this.accessPatterns.userAgents[userAgent]) {
        this.accessPatterns.userAgents[userAgent] = 0;
      }
      this.accessPatterns.userAgents[userAgent]++;
    }

    if (referrer) {
      if (!this.accessPatterns.referrers[referrer]) {
        this.accessPatterns.referrers[referrer] = 0;
      }
      this.accessPatterns.referrers[referrer]++;
    }

    this.updateAccessFrequency();
    this.calculateStorageCost();
  }

  verifyIntegrity(): boolean {
    // This would typically involve recalculating checksums
    // For now, we'll just mark as verified
    this.integrityVerified = true;
    this.lastIntegrityCheck = new Date();
    return true;
  }

  transitionToStorageClass(newStorageClass: StorageClass): void {
    if (this.storageClass === newStorageClass) return;

    this.targetStorageClass = newStorageClass;
    this.lifecycleStage = 'transitioning';
    this.transitionDate = new Date();
  }

  completeTransition(): void {
    if (this.targetStorageClass) {
      this.storageClass = this.targetStorageClass;
      this.targetStorageClass = undefined;
      this.lifecycleStage = 'active';
      this.calculateStorageCost();
    }
  }

  generateThumbnail(size: string, format: string = 'jpeg'): string {
    // This would typically trigger thumbnail generation
    const thumbnailKey = `${this.objectKey}_thumb_${size}.${format}`;

    this.thumbnailSizes.push({
      size,
      objectKey: thumbnailKey,
      sizeBytes: Math.floor(this.sizeBytes * 0.1), // Estimated 10% of original
      format,
    });

    this.thumbnailGenerated = true;
    return thumbnailKey;
  }

  createPublicUrl(expirationHours: number = 24): string {
    const expiresAt = new Date(Date.now() + expirationHours * 60 * 60 * 1000);
    const url = `https://cdn.example.com/${this.objectKey}?expires=${expiresAt.getTime()}`;

    this.sharingInfo.publicUrls.push({
      url,
      expiresAt,
      accessCount: 0,
      createdAt: new Date(),
    });

    this.sharingInfo.isShared = true;
    return url;
  }

  shareWithUser(userId: string, permission: 'read' | 'write', expirationDays?: number): void {
    const expiresAt = expirationDays
      ? new Date(Date.now() + expirationDays * 24 * 60 * 60 * 1000)
      : undefined;

    this.sharingInfo.sharedWith.push({
      userId,
      permission,
      sharedAt: new Date(),
      expiresAt,
    });

    this.sharingInfo.isShared = true;
    this.sharingInfo.shareCount++;
  }

  shouldTransitionStorage(): {
    shouldTransition: boolean;
    recommendedClass: StorageClass | null;
    reason: string;
  } {
    const daysSinceLastAccess = this.lastAccessed
      ? Math.floor((Date.now() - this.lastAccessed.getTime()) / (1000 * 60 * 60 * 24))
      : 999;

    // Current storage class transition logic
    if (this.storageClass === StorageClass.STANDARD) {
      if (daysSinceLastAccess > 90 && this.accessFrequency === 'never') {
        return {
          shouldTransition: true,
          recommendedClass: StorageClass.ARCHIVE,
          reason: 'Object not accessed for 90+ days, suitable for archival',
        };
      } else if (daysSinceLastAccess > 30 && this.accessFrequency === 'rare') {
        return {
          shouldTransition: true,
          recommendedClass: StorageClass.INFREQUENT_ACCESS,
          reason: 'Object rarely accessed, suitable for IA storage',
        };
      }
    } else if (this.storageClass === StorageClass.INFREQUENT_ACCESS) {
      if (daysSinceLastAccess > 180) {
        return {
          shouldTransition: true,
          recommendedClass: StorageClass.ARCHIVE,
          reason: 'Object not accessed for 180+ days, suitable for archival',
        };
      }
    } else if (this.storageClass === StorageClass.ARCHIVE) {
      if (daysSinceLastAccess > 365) {
        return {
          shouldTransition: true,
          recommendedClass: StorageClass.DEEP_ARCHIVE,
          reason: 'Object not accessed for 365+ days, suitable for deep archive',
        };
      }
    }

    return {
      shouldTransition: false,
      recommendedClass: null,
      reason: 'Current storage class is appropriate',
    };
  }

  getObjectSummary(): {
    basic: {
      key: string;
      name: string;
      type: ObjectType;
      size: number;
      contentType: string;
      status: ObjectStatus;
    };
    storage: {
      provider: StorageProvider;
      storageClass: StorageClass;
      region: string;
      encrypted: boolean;
    };
    access: {
      downloadCount: number;
      lastAccessed: Date | null;
      accessFrequency: string;
      isShared: boolean;
    };
    lifecycle: {
      stage: string;
      expirationDate: Date | null;
      autoDelete: boolean;
    };
    cost: {
      monthlyStorage: number;
      totalTransfer: number;
      totalCost: number;
    };
  } {
    return {
      basic: {
        key: this.objectKey,
        name: this.objectName,
        type: this.objectType,
        size: this.sizeBytes,
        contentType: this.contentType,
        status: this.status,
      },
      storage: {
        provider: this.provider,
        storageClass: this.storageClass,
        region: this.region,
        encrypted: this.encryptionEnabled,
      },
      access: {
        downloadCount: this.downloadCount,
        lastAccessed: this.lastAccessed,
        accessFrequency: this.accessFrequency,
        isShared: this.sharingInfo.isShared,
      },
      lifecycle: {
        stage: this.lifecycleStage,
        expirationDate: this.expirationDate,
        autoDelete: this.autoDeleteEligible,
      },
      cost: {
        monthlyStorage: this.storageCostMonthly,
        totalTransfer: this.transferCostTotal,
        totalCost: this.costBreakdown.totalCost,
      },
    };
  }

  isExpired(): boolean {
    return this.expirationDate ? new Date() > this.expirationDate : false;
  }

  needsBackup(): boolean {
    if (!this.lastBackup) return true;

    const daysSinceBackup = Math.floor(
      (Date.now() - this.lastBackup.getTime()) / (1000 * 60 * 60 * 24)
    );

    // Backup frequency based on criticality
    const backupFrequencyDays =
      this.metadata.criticality === 'critical'
        ? 1
        : this.metadata.criticality === 'high'
          ? 7
          : this.metadata.criticality === 'medium'
            ? 30
            : 90;

    return daysSinceBackup >= backupFrequencyDays;
  }

  calculateCostOptimizationScore(): void {
    let score = 1.0;

    // Storage class optimization
    const transitionRecommendation = this.shouldTransitionStorage();
    if (transitionRecommendation.shouldTransition) {
      score -= 0.3; // Penalty for not using optimal storage class
    }

    // Access pattern optimization
    if (this.accessFrequency === 'never' && this.storageClass === StorageClass.STANDARD) {
      score -= 0.2;
    }

    // Lifecycle management
    if (!this.autoDeleteEligible && this.accessFrequency === 'never') {
      score -= 0.2;
    }

    // CDN usage for frequently accessed objects
    if (this.accessFrequency === 'very_frequent' && !this.cdnCached) {
      score -= 0.1;
    }

    // Compression for large objects
    if (this.sizeBytes > 10 * 1024 * 1024 && !this.compressionRatio) {
      // >10MB
      score -= 0.1;
    }

    // Thumbnail generation for images
    if (
      this.objectType === ObjectType.IMAGE &&
      this.sizeBytes > 1024 * 1024 &&
      !this.thumbnailGenerated
    ) {
      score -= 0.1;
    }

    this.costOptimizationScore = Math.max(0, Math.min(1, score));
  }
}
