/**
 * @fileoverview Core system status enumerations
 *
 * These enums define fundamental status types used across all domains
 * in the ImagineCreator system.
 *
 * @version 1.0.0
 * @domain Core System
 */

/**
 * Base entity status for all domain entities
 */
export enum EntityStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  PENDING = 'PENDING',
  ARCHIVED = 'ARCHIVED',
  DELETED = 'DELETED',
}

/**
 * Generic processing status for async operations
 */
export enum ProcessingStatus {
  PENDING = 'PENDING',
  QUEUED = 'QUEUED',
  IN_PROGRESS = 'IN_PROGRESS',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  TIMEOUT = 'TIMEOUT',
  RETRYING = 'RETRYING',
  SUCCESS = 'SUCCESS',
}

/**
 * HTTP status categories for API responses
 */
export enum HttpStatusCategory {
  SUCCESS = 'SUCCESS',
  CLIENT_ERROR = 'CLIENT_ERROR',
  SERVER_ERROR = 'SERVER_ERROR',
  REDIRECT = 'REDIRECT',
}
