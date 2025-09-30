/**
 * @fileoverview Enhanced Generated Image Entity
 *
 * Comprehensive image metadata tracking with processing history,
 * quality metrics, and optimization information.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';

import {
  FileType,
  ImageQuality,
  DeliveryMode,
  StorageTier,
  ProcessingStatus,
} from '../../../common';

import { GenerationTask } from '../generation/generation-task.entity';
import { ImageEnhancement } from '../generation/image-enhancement.entity';

@Entity('generated_images')
@Index(['taskId'])
@Index(['createdAt', 'qualityScore'])
@Index(['storageTier', 'isPublic'])
@Index(['hash'], { unique: true })
export class GeneratedImage {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'task_id', type: 'uuid' })
  taskId!: string;

  // File Information
  @Column({ type: 'text' })
  url!: string;

  @Column({ name: 'original_filename', type: 'varchar', length: 255, nullable: true })
  originalFilename?: string;

  @Column({ name: 'storage_path', type: 'text' })
  storagePath!: string;

  @Column({ name: 'storage_bucket', type: 'varchar', length: 100 })
  storageBucket!: string;

  @Column({ type: 'enum', enum: StorageTier, default: StorageTier.HOT })
  storageTier!: StorageTier;

  // Image Properties
  @Column({ type: 'int' })
  width!: number;

  @Column({ type: 'int' })
  height!: number;

  @Column({ name: 'file_size', type: 'bigint' })
  fileSize!: number;

  @Column({ type: 'enum', enum: FileType, default: FileType.PNG })
  format!: FileType;

  @Column({ name: 'color_space', type: 'varchar', length: 20, default: 'sRGB' })
  colorSpace!: string;

  @Column({ name: 'bit_depth', type: 'int', default: 8 })
  bitDepth!: number;

  @Column({ name: 'has_transparency', type: 'boolean', default: false })
  hasTransparency!: boolean;

  // Quality and Content Analysis
  @Column({ name: 'quality_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  qualityScore?: number;

  @Column({ name: 'nsfw_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  nsfwScore?: number;

  @Column({ name: 'aesthetic_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  aestheticScore?: number;

  @Column({ name: 'technical_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  technicalScore?: number;

  @Column({ name: 'content_flags', type: 'jsonb', default: '[]' })
  contentFlags!: string[];

  // Thumbnails and Variants
  @Column({ type: 'jsonb', default: '{}' })
  thumbnails!: {
    small?: { url: string; width: number; height: number; size: number };
    medium?: { url: string; width: number; height: number; size: number };
    large?: { url: string; width: number; height: number; size: number };
    square?: { url: string; width: number; height: number; size: number };
  };

  @Column({ type: 'jsonb', default: '{}' })
  variants!: {
    webp?: { url: string; size: number };
    avif?: { url: string; size: number };
    jpeg?: { url: string; size: number; quality: number };
    compressed?: { url: string; size: number; compressionRatio: number };
  };

  // Processing History
  @Column({ name: 'processing_history', type: 'jsonb', default: '[]' })
  processingHistory!: Array<{
    step: string;
    timestamp: Date;
    duration: number;
    parameters?: Record<string, any>;
    status: ProcessingStatus;
    error?: string;
  }>;

  @Column({ name: 'enhancement_applied', type: 'boolean', default: false })
  enhancementApplied!: boolean;

  @Column({ name: 'enhancement_count', type: 'int', default: 0 })
  enhancementCount!: number;

  // Content and Metadata
  @Column({ name: 'detected_objects', type: 'jsonb', default: '[]' })
  detectedObjects!: Array<{
    label: string;
    confidence: number;
    boundingBox?: { x: number; y: number; width: number; height: number };
  }>;

  @Column({ name: 'color_palette', type: 'jsonb', default: '[]' })
  colorPalette!: Array<{
    color: string; // hex code
    percentage: number;
    name: string;
  }>;

  @Column({ name: 'dominant_colors', type: 'jsonb', default: '[]' })
  dominantColors!: string[]; // array of hex colors

  // Technical Metadata
  @Column({ name: 'exif_data', type: 'jsonb', default: '{}' })
  exifData!: Record<string, any>;

  @Column({ name: 'compression_ratio', type: 'decimal', precision: 6, scale: 4, nullable: true })
  compressionRatio?: number;

  @Column({ name: 'hash', type: 'varchar', length: 128, unique: true })
  hash!: string;

  @Column({ name: 'perceptual_hash', type: 'varchar', length: 64, nullable: true })
  perceptualHash?: string;

  // Access and Delivery
  @Column({ name: 'is_public', type: 'boolean', default: false })
  isPublic!: boolean;

  @Column({ name: 'delivery_mode', type: 'enum', enum: DeliveryMode, default: DeliveryMode.CDN })
  deliveryMode!: DeliveryMode;

  @Column({ name: 'cdn_url', type: 'text', nullable: true })
  cdnUrl?: string;

  @Column({ name: 'view_count', type: 'int', default: 0 })
  viewCount!: number;

  @Column({ name: 'download_count', type: 'int', default: 0 })
  downloadCount!: number;

  @Column({ name: 'last_accessed', type: 'timestamp', nullable: true })
  lastAccessed?: Date;

  // Versioning and Relationships
  @Column({ type: 'int', default: 1 })
  version!: number;

  @Column({ name: 'parent_id', type: 'uuid', nullable: true })
  parentId?: string;

  @Column({ name: 'is_primary', type: 'boolean', default: true })
  isPrimary!: boolean;

  // Lifecycle Management
  @Column({ name: 'expires_at', type: 'timestamp', nullable: true })
  expiresAt?: Date;

  @Column({ name: 'archived_at', type: 'timestamp', nullable: true })
  archivedAt?: Date;

  @Column({ name: 'archived_location', type: 'text', nullable: true })
  archivedLocation?: string;

  @Column({ name: 'deletion_scheduled', type: 'boolean', default: false })
  deletionScheduled!: boolean;

  @Column({ name: 'delete_after', type: 'timestamp', nullable: true })
  deleteAfter?: Date;

  @Column({ type: 'jsonb', default: '{}' })
  metadata!: Record<string, any>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @ManyToOne(() => GenerationTask, task => task.images, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'task_id' })
  task!: GenerationTask;

  @ManyToOne(() => GeneratedImage, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'parent_id' })
  parent?: GeneratedImage;

  @OneToMany(() => ImageEnhancement, enhancement => enhancement.image, { cascade: true })
  enhancements!: ImageEnhancement[];

  // Business Logic Methods
  getAspectRatio(): number {
    return this.width / this.height;
  }

  getAspectRatioString(): string {
    const ratio = this.getAspectRatio();
    if (Math.abs(ratio - 1) < 0.01) return '1:1';
    if (Math.abs(ratio - 4 / 3) < 0.01) return '4:3';
    if (Math.abs(ratio - 16 / 9) < 0.01) return '16:9';
    if (Math.abs(ratio - 3 / 4) < 0.01) return '3:4';
    if (Math.abs(ratio - 9 / 16) < 0.01) return '9:16';
    return `${Math.round(ratio * 100) / 100}:1`;
  }

  getFileSizeString(): string {
    const bytes = Number(this.fileSize);
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  getOptimalThumbnail(
    maxWidth: number,
    maxHeight: number
  ): { url: string; width: number; height: number } | null {
    const thumbnails = Object.values(this.thumbnails);
    if (thumbnails.length === 0) return null;

    // Find the smallest thumbnail that's still larger than requested size
    const suitable = thumbnails
      .filter(thumb => thumb.width >= maxWidth && thumb.height >= maxHeight)
      .sort((a, b) => a.width * a.height - b.width * b.height);

    if (suitable.length > 0) {
      return suitable[0];
    }

    // If no suitable thumbnail, return the largest available
    return thumbnails.sort((a, b) => b.width * b.height - a.width * a.height)[0];
  }

  getBestVariant(preferredFormat?: FileType): { url: string; format: FileType; size: number } {
    if (preferredFormat && this.variants[preferredFormat as keyof typeof this.variants]) {
      const variant = this.variants[preferredFormat as keyof typeof this.variants];
      return {
        url: variant!.url,
        format: preferredFormat,
        size: variant!.size,
      };
    }

    // Priority order for format selection
    const formatPriority = [FileType.AVIF, FileType.WEBP, FileType.JPEG, FileType.PNG];

    for (const format of formatPriority) {
      const variant = this.variants[format as keyof typeof this.variants];
      if (variant) {
        return {
          url: variant.url,
          format,
          size: variant.size,
        };
      }
    }

    // Fallback to original
    return {
      url: this.url,
      format: this.format,
      size: Number(this.fileSize),
    };
  }

  isExpired(): boolean {
    return this.expiresAt !== undefined && new Date() > this.expiresAt;
  }

  shouldArchive(): boolean {
    if (this.archivedAt) return false;

    const daysSinceCreation = (Date.now() - this.createdAt.getTime()) / (1000 * 60 * 60 * 24);
    const daysSinceLastAccess = this.lastAccessed
      ? (Date.now() - this.lastAccessed.getTime()) / (1000 * 60 * 60 * 24)
      : daysSinceCreation;

    // Archive if older than 6 months and not accessed in 30 days
    return daysSinceCreation > 180 && daysSinceLastAccess > 30 && this.viewCount < 10;
  }

  shouldDelete(): boolean {
    return (
      this.deletionScheduled && this.deleteAfter !== undefined && new Date() > this.deleteAfter
    );
  }

  incrementView(): void {
    this.viewCount++;
    this.lastAccessed = new Date();
  }

  incrementDownload(): void {
    this.downloadCount++;
    this.lastAccessed = new Date();
  }

  addProcessingStep(
    step: string,
    duration: number,
    status: ProcessingStatus,
    parameters?: Record<string, any>,
    error?: string
  ): void {
    this.processingHistory.push({
      step,
      timestamp: new Date(),
      duration,
      parameters,
      status,
      error,
    });
  }

  updateQualityScores(
    qualityScore?: number,
    nsfwScore?: number,
    aestheticScore?: number,
    technicalScore?: number
  ): void {
    if (qualityScore !== undefined) this.qualityScore = qualityScore;
    if (nsfwScore !== undefined) this.nsfwScore = nsfwScore;
    if (aestheticScore !== undefined) this.aestheticScore = aestheticScore;
    if (technicalScore !== undefined) this.technicalScore = technicalScore;
  }

  calculateStorageCost(costPerGB: number): number {
    const sizeInGB = Number(this.fileSize) / (1024 * 1024 * 1024);
    let cost = sizeInGB * costPerGB;

    // Add thumbnail costs
    Object.values(this.thumbnails).forEach(thumb => {
      const thumbSizeGB = thumb.size / (1024 * 1024 * 1024);
      cost += thumbSizeGB * costPerGB;
    });

    // Add variant costs
    Object.values(this.variants).forEach(variant => {
      const variantSizeGB = variant.size / (1024 * 1024 * 1024);
      cost += variantSizeGB * costPerGB;
    });

    return cost;
  }

  getImageStats(): {
    totalSize: number;
    variantCount: number;
    thumbnailCount: number;
    enhancementCount: number;
    processingSteps: number;
    qualityGrade: string;
  } {
    const getQualityGrade = (score?: number): string => {
      if (!score) return 'N/A';
      if (score >= 0.9) return 'A+';
      if (score >= 0.8) return 'A';
      if (score >= 0.7) return 'B';
      if (score >= 0.6) return 'C';
      return 'D';
    };

    let totalSize = Number(this.fileSize);

    Object.values(this.thumbnails).forEach(thumb => {
      totalSize += thumb.size;
    });

    Object.values(this.variants).forEach(variant => {
      totalSize += variant.size;
    });

    return {
      totalSize,
      variantCount: Object.keys(this.variants).length,
      thumbnailCount: Object.keys(this.thumbnails).length,
      enhancementCount: this.enhancementCount,
      processingSteps: this.processingHistory.length,
      qualityGrade: getQualityGrade(this.qualityScore),
    };
  }
}
