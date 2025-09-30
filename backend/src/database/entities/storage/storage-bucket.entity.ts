/**
 * @fileoverview Storage Bucket Entity - Simplified and Focused
 *
 * Core bucket management with essential cloud storage features only.
 * Removed: cost optimization algorithms, health monitoring, complex lifecycle management.
 * External services handle: analytics, monitoring, optimization recommendations.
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
  StorageAccessLevel,
} from '../../../common';

import { StorageObject } from './storage-object.entity';

@Entity('storage_buckets')
@Index(['provider', 'status'])
@Index(['storageClass', 'region'])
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
  @Column({ name: 'access_level', type: 'enum', enum: StorageAccessLevel, default: StorageAccessLevel.PRIVATE })
  accessLevel!: StorageAccessLevel;

  @Column({ name: 'public_read', type: 'boolean', default: false })
  publicRead!: boolean;

  @Column({ name: 'versioning_enabled', type: 'boolean', default: false })
  versioningEnabled!: boolean;

  @Column({ name: 'encryption_enabled', type: 'boolean', default: true })
  encryptionEnabled!: boolean;

  @Column({ name: 'encryption_type', type: 'varchar', length: 50, nullable: true })
  encryptionType?: string; // AES256, aws:kms, etc.

  // Basic Usage Metrics
  @Column({ name: 'total_size_bytes', type: 'bigint', default: 0 })
  totalSizeBytes!: number;

  @Column({ name: 'object_count', type: 'int', default: 0 })
  objectCount!: number;

  // Basic Lifecycle Management
  @Column({ name: 'auto_delete_enabled', type: 'boolean', default: false })
  autoDeleteEnabled!: boolean;

  @Column({ name: 'auto_delete_after_days', type: 'int', nullable: true })
  autoDeleteAfterDays?: number;

  // Simple Lifecycle Rules
  @Column({ name: 'lifecycle_rules', type: 'jsonb', default: '[]' })
  lifecycleRules!: Array<{
    id: string;
    enabled: boolean;
    prefix?: string;
    deleteAfterDays?: number;
    transitionToIA?: { days: number };
    transitionToArchive?: { days: number };
  }>;

  // Basic Replication
  @Column({ name: 'replication_enabled', type: 'boolean', default: false })
  replicationEnabled!: boolean;

  @Column({ name: 'replication_target_region', type: 'varchar', length: 100, nullable: true })
  replicationTargetRegion?: string;

  // Essential Metadata
  @Column({ name: 'created_by', type: 'varchar', length: 100 })
  createdBy!: string;

  @Column({ name: 'environment', type: 'varchar', length: 50, default: 'production' })
  environment!: string;

  @Column({ type: 'jsonb', default: '{}' })
  tags!: Record<string, string>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @OneToMany(() => StorageObject, object => object.bucket, { cascade: true })
  objects!: StorageObject[];

  // Essential Business Logic Only
  updateStorageUsage(totalSizeBytes: number, objectCount: number): void {
    this.totalSizeBytes = totalSizeBytes;
    this.objectCount = objectCount;
  }

  addLifecycleRule(
    id: string,
    prefix?: string,
    deleteAfterDays?: number,
    transitionToIA?: number,
    transitionToArchive?: number
  ): void {
    const rule: any = {
      id,
      enabled: true,
      prefix,
      deleteAfterDays,
    };

    if (transitionToIA) {
      rule.transitionToIA = { days: transitionToIA };
    }

    if (transitionToArchive) {
      rule.transitionToArchive = { days: transitionToArchive };
    }

    this.lifecycleRules.push(rule);
  }

  enableReplication(targetRegion: string): void {
    this.replicationEnabled = true;
    this.replicationTargetRegion = targetRegion;
  }

  isHealthy(): boolean {
    return this.status === BucketStatus.ACTIVE;
  }

  getBucketSummary(): {
    name: string;
    provider: StorageProvider;
    region: string;
    storageClass: StorageClass;
    status: BucketStatus;
    totalSize: number;
    objectCount: number;
    accessLevel: StorageAccessLevel;
    encryptionEnabled: boolean;
    versioningEnabled: boolean;
    replicationEnabled: boolean;
  } {
    return {
      name: this.bucketName,
      provider: this.provider,
      region: this.region,
      storageClass: this.storageClass,
      status: this.status,
      totalSize: this.totalSizeBytes,
      objectCount: this.objectCount,
      accessLevel: this.accessLevel,
      encryptionEnabled: this.encryptionEnabled,
      versioningEnabled: this.versioningEnabled,
      replicationEnabled: this.replicationEnabled,
    };
  }

  validateConfiguration(): { isValid: boolean; errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Basic validation only
    if (!this.bucketName || this.bucketName.length < 3) {
      errors.push('Bucket name must be at least 3 characters long');
    }

    if (!this.encryptionEnabled) {
      warnings.push('Encryption is not enabled - consider enabling for security');
    }

    if (this.publicRead) {
      warnings.push('Public read access is enabled - ensure this is intentional');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }
}
