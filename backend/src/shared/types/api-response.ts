import { ErrorCode, ErrorSeverity, ErrorCategory } from '../../common/enums';

/**
 * Standard API response format for all endpoints
 * Supports both success and error responses with consistent structure
 */
export interface ApiResponse<T = any> {
  /** Whether the request was successful */
  success: boolean;

  /** Response data (only present on success) */
  data?: T;

  /** Error information (only present on failure) */
  error?: {
    /** Error code for programmatic handling */
    code: ErrorCode;
    /** Human-readable error message */
    message: string;
    /** Error category for classification */
    category: ErrorCategory;
    /** Error severity level */
    severity: ErrorSeverity;
    /** Additional error details */
    details?: Record<string, any>;
    /** Error timestamp */
    timestamp: string;
    /** Request ID for tracing */
    requestId?: string;
    /** Correlation ID for distributed tracing */
    correlationId?: string;
  };

  /** Response metadata */
  meta?: {
    /** Request timestamp */
    timestamp: string;
    /** Request ID for tracing */
    requestId?: string;
    /** API version */
    version?: string;
    /** Response time in milliseconds */
    responseTime?: number;
    /** Pagination info (for paginated responses) */
    pagination?: PaginationMeta;
    /** Rate limiting info */
    rateLimit?: RateLimitMeta;
  };
}

/**
 * Pagination metadata for paginated responses
 */
export interface PaginationMeta {
  /** Current page number (1-based) */
  page: number;
  /** Number of items per page */
  limit: number;
  /** Total number of items */
  total: number;
  /** Total number of pages */
  totalPages: number;
  /** Whether there is a next page */
  hasNext: boolean;
  /** Whether there is a previous page */
  hasPrev: boolean;
}

/**
 * Rate limiting metadata
 */
export interface RateLimitMeta {
  /** Maximum requests allowed */
  limit: number;
  /** Remaining requests in current window */
  remaining: number;
  /** Time when rate limit resets (ISO string) */
  resetTime: string;
  /** Rate limit window in seconds */
  windowMs: number;
}

/**
 * Success response helper
 */
export interface SuccessResponse<T = any> extends ApiResponse<T> {
  success: true;
  data: T;
  error?: never;
}

/**
 * Error response helper
 */
export interface ErrorResponse extends ApiResponse<never> {
  success: false;
  data?: never;
  error: NonNullable<ApiResponse['error']>;
}

/**
 * Paginated response wrapper
 */
export interface PaginatedResponse<T = any> extends SuccessResponse<T[]> {
  meta: NonNullable<ApiResponse['meta']> & {
    pagination: PaginationMeta;
  };
}

/**
 * Health check response format
 */
export interface HealthCheckResponse {
  status: 'healthy' | 'unhealthy' | 'degraded';
  timestamp: string;
  version: string;
  uptime: number;
  services: Record<
    string,
    {
      status: 'healthy' | 'unhealthy' | 'degraded';
      responseTime?: number;
      error?: string;
      details?: Record<string, any>;
    }
  >;
}

/**
 * File upload response format
 */
export interface FileUploadResponse {
  /** File ID for future reference */
  fileId: string;
  /** Original filename */
  filename: string;
  /** File size in bytes */
  size: number;
  /** MIME type */
  mimeType: string;
  /** File URL for access */
  url: string;
  /** Upload timestamp */
  uploadedAt: string;
  /** File metadata */
  metadata?: Record<string, any>;
}

/**
 * Batch operation response format
 */
export interface BatchResponse<T = any> {
  /** Total items processed */
  total: number;
  /** Successfully processed items */
  successful: number;
  /** Failed items */
  failed: number;
  /** Results for each item */
  results: Array<{
    /** Item index in the batch */
    index: number;
    /** Whether this item was successful */
    success: boolean;
    /** Item data (on success) */
    data?: T;
    /** Error info (on failure) */
    error?: {
      code: ErrorCode;
      message: string;
      details?: Record<string, any>;
    };
  }>;
  /** Batch processing metadata */
  metadata?: {
    /** Processing start time */
    startTime: string;
    /** Processing end time */
    endTime: string;
    /** Total processing time in milliseconds */
    processingTime: number;
  };
}

/**
 * GraphQL-ready interface for future compatibility
 */
export interface GraphQLResponse<T = any> {
  data?: T;
  errors?: Array<{
    message: string;
    locations?: Array<{
      line: number;
      column: number;
    }>;
    path?: Array<string | number>;
    extensions?: {
      code: ErrorCode;
      category: ErrorCategory;
      severity: ErrorSeverity;
      details?: Record<string, any>;
    };
  }>;
  extensions?: Record<string, any>;
}
