/**
 * @fileoverview Storage Object Entity - Simplified and Focused
 *
 * Core file/object management with essential storage features only.
 * Removed: content analysis, access analytics, cost calculations, complex metadata.
 * External services handle: media processing, analytics, optimization.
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
  StorageAccessLevel,
  ObjectType,
} from '../../../common';

import { StorageBucket } from './storage-bucket.entity';

@Entity('storage_objects')
@Index(['bucketId', 'objectKey'])
@Index(['storageClass', 'status'])
@Index(['contentType', 'sizeBytes'])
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

  // File Properties
  @Column({ name: 'size_bytes', type: 'bigint' })
  sizeBytes!: number;

  @Column({ name: 'content_type', type: 'varchar', length: 200 })
  contentType!: string;

  @Column({ name: 'content_encoding', type: 'varchar', length: 100, nullable: true })
  contentEncoding?: string;

  // Checksums and Integrity
  @Column({ name: 'etag', type: 'varchar', length: 200, nullable: true })
  etag?: string;

  @Column({ name: 'md5_hash', type: 'varchar', length: 32, nullable: true })
  md5Hash?: string;

  @Column({ name: 'sha256_hash', type: 'varchar', length: 64, nullable: true })
  sha256Hash?: string;

  // Access Control and Security
  @Column({ name: 'access_level', type: 'enum', enum: StorageAccessLevel, default: StorageAccessLevel.PRIVATE })
  accessLevel!: StorageAccessLevel;

  @Column({ name: 'encryption_enabled', type: 'boolean', default: true })
  encryptionEnabled!: boolean;

  @Column({ name: 'server_side_encryption', type: 'varchar', length: 50, nullable: true })
  serverSideEncryption?: string; // AES256, aws:kms, etc.

  // Versioning
  @Column({ name: 'version_id', type: 'varchar', length: 200, nullable: true })
  versionId?: string;

  @Column({ name: 'is_latest_version', type: 'boolean', default: true })
  isLatestVersion!: boolean;

  // Upload Information
  @Column({ name: 'upload_id', type: 'varchar', length: 200, nullable: true })
  uploadId?: string; // For multipart uploads

  @Column({ name: 'multipart_upload', type: 'boolean', default: false })
  multipartUpload!: boolean;

  @Column({ name: 'uploaded_by', type: 'uuid', nullable: true })
  uploadedBy?: string;

  // Basic Access Tracking
  @Column({ name: 'download_count', type: 'int', default: 0 })
  downloadCount!: number;

  @Column({ name: 'last_accessed', type: 'timestamp', nullable: true })
  lastAccessed?: Date;

  // Lifecycle Management
  @Column({ name: 'expiration_date', type: 'timestamp', nullable: true })
  expirationDate?: Date;

  @Column({ name: 'lifecycle_stage', type: 'varchar', length: 50, default: 'active' })
  lifecycleStage!: 'active' | 'transitioning' | 'archived' | 'expired' | 'deleted';

  // Basic Media Metadata (Essential Only)
  @Column({ name: 'media_metadata', type: 'jsonb', nullable: true })
  mediaMetadata?: {
    // Image metadata
    width?: number;
    height?: number;
    // Video metadata
    duration?: number;
    // Document metadata
    pageCount?: number;
  };

  // Simple Sharing
  @Column({ name: 'is_shared', type: 'boolean', default: false })
  isShared!: boolean;

  @Column({ name: 'public_url', type: 'varchar', length: 500, nullable: true })
  publicUrl?: string; // If publicly accessible

  @Column({ name: 'public_url_expires_at', type: 'timestamp', nullable: true })
  publicUrlExpiresAt?: Date;

  // Tags and Classification
  @Column({ type: 'jsonb', default: '{}' })
  tags!: Record<string, string>;

  @Column({ name: 'data_classification', type: 'varchar', length: 50, nullable: true })
  dataClassification?: 'public' | 'internal' | 'confidential' | 'restricted';

  // Essential Metadata
  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    purpose?: string;
    source?: string;
    project?: string;
    owner?: string;
    environment?: string;
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships - storage-bucket is in same service (generation-service)
  @ManyToOne(() => StorageBucket, bucket => bucket.objects, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'bucket_id' })
  bucket!: StorageBucket;

  // NOTE: uploadedBy references user-service.users.id but NO foreign key constraint
  // This maintains microservice independence while preserving data relationships

  // Essential Business Logic Only
  recordAccess(isDownload: boolean = false): void {
    this.lastAccessed = new Date();
    if (isDownload) {
      this.downloadCount++;
    }
  }

  transitionToStorageClass(newStorageClass: StorageClass): void {
    if (this.storageClass !== newStorageClass) {
      this.storageClass = newStorageClass;
      this.lifecycleStage = 'transitioning';
    }
  }

  completeTransition(): void {
    this.lifecycleStage = 'active';
  }

  createPublicUrl(expirationHours: number = 24): string {
    const expiresAt = new Date(Date.now() + expirationHours * 60 * 60 * 1000);
    this.publicUrl = `https://cdn.example.com/${this.objectKey}?expires=${expiresAt.getTime()}`;
    this.publicUrlExpiresAt = expiresAt;
    this.isShared = true;
    return this.publicUrl;
  }

  revokePublicAccess(): void {
    this.publicUrl = undefined;
    this.publicUrlExpiresAt = undefined;
    this.isShared = false;
  }

  getObjectSummary(): {
    key: string;
    name: string;
    type: ObjectType;
    size: number;
    contentType: string;
    status: ObjectStatus;
    provider: StorageProvider;
    storageClass: StorageClass;
    encrypted: boolean;
    downloadCount: number;
    lastAccessed: Date | null;
    isShared: boolean;
    expirationDate: Date | null;
  } {
    return {
      key: this.objectKey,
      name: this.objectName,
      type: this.objectType,
      size: this.sizeBytes,
      contentType: this.contentType,
      status: this.status,
      provider: this.provider,
      storageClass: this.storageClass,
      encrypted: this.encryptionEnabled,
      downloadCount: this.downloadCount,
      lastAccessed: this.lastAccessed || null,
      isShared: this.isShared,
      expirationDate: this.expirationDate || null,
    };
  }

  isExpired(): boolean {
    return this.expirationDate ? new Date() > this.expirationDate : false;
  }

  isPublicUrlValid(): boolean {
    return !!(this.publicUrl && this.publicUrlExpiresAt && new Date() < this.publicUrlExpiresAt);
  }

  shouldTransitionStorage(): {
    shouldTransition: boolean;
    recommendedClass: StorageClass | null;
    reason: string;
  } {
    const daysSinceLastAccess = this.lastAccessed
      ? Math.floor((Date.now() - this.lastAccessed.getTime()) / (1000 * 60 * 60 * 24))
      : 999;

    // Simple transition logic
    if (this.storageClass === StorageClass.STANDARD) {
      if (daysSinceLastAccess > 90) {
        return {
          shouldTransition: true,
          recommendedClass: StorageClass.ARCHIVE,
          reason: 'Object not accessed for 90+ days',
        };
      } else if (daysSinceLastAccess > 30) {
        return {
          shouldTransition: true,
          recommendedClass: StorageClass.INFREQUENT_ACCESS,
          reason: 'Object not accessed for 30+ days',
        };
      }
    }

    return {
      shouldTransition: false,
      recommendedClass: null,
      reason: 'Current storage class is appropriate',
    };
  }
}
