/**
 * @fileoverview Storage system enumerations
 *
 * Defines storage tiers, delivery modes, and file types
 *
 * @version 1.0.0
 * @domain Storage
 */

/**
 * Storage tier classifications for cost optimization
 */
export enum StorageTier {
  HOT = 'HOT', // Frequently accessed
  WARM = 'WARM', // Occasionally accessed
  COLD = 'COLD', // Rarely accessed
  ARCHIVE = 'ARCHIVE', // Long-term storage
}

/**
 * Storage class types for data tier management
 */
export enum StorageClass {
  STANDARD = 'STANDARD',
  INFREQUENT_ACCESS = 'INFREQUENT_ACCESS',
  REDUCED_REDUNDANCY = 'REDUCED_REDUNDANCY',
  COLD = 'COLD',
  ARCHIVE = 'ARCHIVE',
  DEEP_ARCHIVE = 'DEEP_ARCHIVE',
  INTELLIGENT_TIERING = 'INTELLIGENT_TIERING',
}

/**
 * Bucket status for storage containers
 */
export enum BucketStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  CREATING = 'CREATING',
  DELETING = 'DELETING',
  SUSPENDED = 'SUSPENDED',
  ERROR = 'ERROR',
  MIGRATING = 'MIGRATING',
}

/**
 * Object status for stored files
 */
export enum ObjectStatus {
  UPLOADING = 'UPLOADING',
  ACTIVE = 'ACTIVE',
  PROCESSING = 'PROCESSING',
  ARCHIVED = 'ARCHIVED',
  DELETED = 'DELETED',
  CORRUPTED = 'CORRUPTED',
  RESTORING = 'RESTORING',
  QUARANTINED = 'QUARANTINED',
}

/**
 * Storage operation types for tracking operations
 */
export enum StorageOperationType {
  UPLOAD = 'UPLOAD',
  DOWNLOAD = 'DOWNLOAD',
  DELETE = 'DELETE',
  COPY = 'COPY',
  MOVE = 'MOVE',
  LIST = 'LIST',
  RESTORE = 'RESTORE',
  ARCHIVE = 'ARCHIVE',
  COMPRESS = 'COMPRESS',
  ENCRYPT = 'ENCRYPT',
  DECRYPT = 'DECRYPT',
  BACKUP = 'BACKUP',
  SYNC = 'SYNC',
}

/**
 * Replication status for data redundancy
 */
export enum ReplicationStatus {
  NONE = 'NONE',
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  PARTIAL = 'PARTIAL',
  SUSPENDED = 'SUSPENDED',
}

/**
 * Content delivery modes
 */
export enum DeliveryMode {
  DIRECT = 'DIRECT', // Direct server delivery
  CDN = 'CDN', // Content delivery network
  STREAMING = 'STREAMING', // Stream delivery
}

/**
 * File type classifications
 */
export enum FileType {
  PNG = 'PNG',
  JPEG = 'JPEG',
  WEBP = 'WEBP',
  AVIF = 'AVIF',
  GIF = 'GIF',
}

/**
 * Storage object types for classification
 */
export enum ObjectType {
  IMAGE = 'IMAGE',
  DOCUMENT = 'DOCUMENT',
  VIDEO = 'VIDEO',
  AUDIO = 'AUDIO',
  ARCHIVE = 'ARCHIVE',
  THUMBNAIL = 'THUMBNAIL',
  METADATA = 'METADATA',
}

/**
 * Checksum algorithms for data integrity verification
 */
export enum ChecksumAlgorithm {
  MD5 = 'MD5',
  SHA1 = 'SHA1',
  SHA256 = 'SHA256',
  SHA512 = 'SHA512',
  CRC32 = 'CRC32',
}

/**
 * Storage providers for multi-cloud support
 */
export enum StorageProvider {
  AWS_S3 = 'AWS_S3',
  GOOGLE_CLOUD = 'GOOGLE_CLOUD',
  AZURE_BLOB = 'AZURE_BLOB',
  MINIO = 'MINIO',
  LOCAL = 'LOCAL',
}

/**
 * Access levels for storage objects and buckets
 */
export enum StorageAccessLevel {
  PRIVATE = 'PRIVATE',
  PUBLIC_READ = 'PUBLIC_READ',
  PUBLIC_READ_WRITE = 'PUBLIC_READ_WRITE',
  AUTHENTICATED_READ = 'AUTHENTICATED_READ',
}

/**
 * Operation status for tracking storage operations
 */
export enum OperationStatus {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  RETRYING = 'RETRYING',
}
