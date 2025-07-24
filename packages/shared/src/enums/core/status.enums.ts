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
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending',
  ARCHIVED = 'archived',
  DELETED = 'deleted'
}

/**
 * Generic processing status for async operations
 */
export enum ProcessingStatus {
  PENDING = 'pending',
  QUEUED = 'queued',
  IN_PROGRESS = 'in_progress',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
  TIMEOUT = 'timeout',
  RETRYING = 'retrying'
}

/**
 * HTTP status categories for API responses
 */
export enum HttpStatusCategory {
  SUCCESS = 'success',
  CLIENT_ERROR = 'client_error',
  SERVER_ERROR = 'server_error',
  REDIRECT = 'redirect'
}