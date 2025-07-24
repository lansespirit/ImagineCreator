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
  HOT = 'HOT',          // Frequently accessed
  WARM = 'WARM',        // Occasionally accessed
  COLD = 'COLD',        // Rarely accessed
  ARCHIVE = 'ARCHIVE'   // Long-term storage
}

/**
 * Content delivery modes
 */
export enum DeliveryMode {
  DIRECT = 'DIRECT',    // Direct server delivery
  CDN = 'CDN',          // Content delivery network
  STREAMING = 'STREAMING' // Stream delivery
}

/**
 * File type classifications
 */
export enum FileType {
  PNG = 'PNG',
  JPEG = 'JPEG',
  WEBP = 'WEBP',
  AVIF = 'AVIF',
  GIF = 'GIF'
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
  METADATA = 'METADATA'
}

/**
 * Checksum algorithms for data integrity verification
 */
export enum ChecksumAlgorithm {
  MD5 = 'MD5',
  SHA1 = 'SHA1',
  SHA256 = 'SHA256',
  SHA512 = 'SHA512',
  CRC32 = 'CRC32'
}