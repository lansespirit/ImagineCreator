/**
 * @fileoverview Generation task enumerations
 * 
 * Defines task status, and workflow states for image generation
 * processing pipeline.
 * 
 * @version 1.0.0
 * @domain Generation
 */

/**
 * Comprehensive status tracking for generation tasks lifecycle
 */
export enum GenerationTaskStatus {
  // Initial states
  PENDING = 'PENDING',
  QUEUED = 'QUEUED',
  
  // Processing states
  INITIALIZING = 'INITIALIZING',
  PROCESSING = 'PROCESSING',
  ENHANCING = 'ENHANCING',
  FINALIZING = 'FINALIZING',
  
  // Terminal states
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
  TIMEOUT = 'TIMEOUT',
  
  // Retry state
  RETRY_PENDING = 'RETRY_PENDING'
}

// GenerationStatus removed - was duplicate of ProcessingStatus/GenerationTaskStatus and unused in entities