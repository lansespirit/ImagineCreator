/**
 * @fileoverview Error handling enumerations
 * 
 * Error codes, severity levels, and categorization for system-wide error handling
 * 
 * @version 1.0.0
 * @domain Utilities
 */

export enum ErrorCode {
  // User related errors
  USER_NOT_FOUND = 'USER_NOT_FOUND',
  USER_ALREADY_EXISTS = 'USER_ALREADY_EXISTS',
  INVALID_CREDENTIALS = 'INVALID_CREDENTIALS',
  INVALID_USER_DATA = 'INVALID_USER_DATA',
  USER_SUSPENDED = 'USER_SUSPENDED',
  USER_INACTIVE = 'USER_INACTIVE',
  EMAIL_NOT_VERIFIED = 'EMAIL_NOT_VERIFIED',

  // Authentication & Authorization
  UNAUTHORIZED = 'UNAUTHORIZED',
  FORBIDDEN = 'FORBIDDEN',
  TOKEN_EXPIRED = 'TOKEN_EXPIRED',
  TOKEN_INVALID = 'TOKEN_INVALID',
  REFRESH_TOKEN_INVALID = 'REFRESH_TOKEN_INVALID',
  INSUFFICIENT_PERMISSIONS = 'INSUFFICIENT_PERMISSIONS',

  // Email verification and password reset errors
  EMAIL_VERIFICATION_FAILED = 'EMAIL_VERIFICATION_FAILED',
  EMAIL_VERIFICATION_EXPIRED = 'EMAIL_VERIFICATION_EXPIRED',
  EMAIL_VERIFICATION_ALREADY_VERIFIED = 'EMAIL_VERIFICATION_ALREADY_VERIFIED',
  PASSWORD_RESET_FAILED = 'PASSWORD_RESET_FAILED',
  PASSWORD_RESET_EXPIRED = 'PASSWORD_RESET_EXPIRED',
  PASSWORD_RESET_INVALID_TOKEN = 'PASSWORD_RESET_INVALID_TOKEN',

  // Account security errors  
  ACCOUNT_LOCKED = 'ACCOUNT_LOCKED',
  TOO_MANY_LOGIN_ATTEMPTS = 'TOO_MANY_LOGIN_ATTEMPTS',
  SESSION_LIMIT_EXCEEDED = 'SESSION_LIMIT_EXCEEDED',
  SUSPICIOUS_ACTIVITY_DETECTED = 'SUSPICIOUS_ACTIVITY_DETECTED',

  // Subscription and billing errors
  SUBSCRIPTION_NOT_FOUND = 'SUBSCRIPTION_NOT_FOUND',
  SUBSCRIPTION_ALREADY_EXISTS = 'SUBSCRIPTION_ALREADY_EXISTS',
  SUBSCRIPTION_CANCELED = 'SUBSCRIPTION_CANCELED',
  SUBSCRIPTION_PAST_DUE = 'SUBSCRIPTION_PAST_DUE',
  INVALID_SUBSCRIPTION_TIER = 'INVALID_SUBSCRIPTION_TIER',
  SUBSCRIPTION_LIMIT_EXCEEDED = 'SUBSCRIPTION_LIMIT_EXCEEDED',
  
  // Payment processing errors
  PAYMENT_FAILED = 'PAYMENT_FAILED',
  PAYMENT_METHOD_INVALID = 'PAYMENT_METHOD_INVALID',
  PAYMENT_METHOD_NOT_FOUND = 'PAYMENT_METHOD_NOT_FOUND',
  PAYMENT_PROVIDER_ERROR = 'PAYMENT_PROVIDER_ERROR',
  INVOICE_NOT_FOUND = 'INVOICE_NOT_FOUND',
  BILLING_ADDRESS_REQUIRED = 'BILLING_ADDRESS_REQUIRED',

  // Usage and quota errors
  USAGE_LIMIT_EXCEEDED = 'USAGE_LIMIT_EXCEEDED',
  STORAGE_QUOTA_EXCEEDED = 'STORAGE_QUOTA_EXCEEDED',
  API_QUOTA_EXCEEDED = 'API_QUOTA_EXCEEDED',
  GENERATION_QUOTA_EXCEEDED = 'GENERATION_QUOTA_EXCEEDED',

  // Image generation related
  IMAGE_GENERATION_FAILED = 'IMAGE_GENERATION_FAILED',
  PROMPT_TOO_LONG = 'PROMPT_TOO_LONG',
  PROMPT_INVALID = 'PROMPT_INVALID',
  INVALID_MODEL = 'INVALID_MODEL',
  INVALID_IMAGE_SIZE = 'INVALID_IMAGE_SIZE',
  INVALID_IMAGE_FORMAT = 'INVALID_IMAGE_FORMAT',
  IMAGE_PROCESSING_FAILED = 'IMAGE_PROCESSING_FAILED',
  BATCH_SIZE_EXCEEDED = 'BATCH_SIZE_EXCEEDED',

  // Template related
  TEMPLATE_NOT_FOUND = 'TEMPLATE_NOT_FOUND',
  TEMPLATE_INVALID = 'TEMPLATE_INVALID',
  TEMPLATE_ACCESS_DENIED = 'TEMPLATE_ACCESS_DENIED',

  // File & Storage related
  FILE_NOT_FOUND = 'FILE_NOT_FOUND',
  FILE_TOO_LARGE = 'FILE_TOO_LARGE',
  INVALID_FILE_TYPE = 'INVALID_FILE_TYPE',
  STORAGE_ERROR = 'STORAGE_ERROR',
  UPLOAD_FAILED = 'UPLOAD_FAILED',

  // System & External service errors
  EXTERNAL_SERVICE_ERROR = 'EXTERNAL_SERVICE_ERROR',
  OPENAI_API_ERROR = 'OPENAI_API_ERROR',
  DATABASE_ERROR = 'DATABASE_ERROR',
  REDIS_ERROR = 'REDIS_ERROR',
  KAFKA_ERROR = 'KAFKA_ERROR',

  // Rate limiting & Quota
  RATE_LIMIT_EXCEEDED = 'RATE_LIMIT_EXCEEDED',
  QUOTA_EXCEEDED = 'QUOTA_EXCEEDED',
  DAILY_LIMIT_EXCEEDED = 'DAILY_LIMIT_EXCEEDED',

  // Validation errors
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  INVALID_REQUEST_FORMAT = 'INVALID_REQUEST_FORMAT',
  MISSING_REQUIRED_FIELDS = 'MISSING_REQUIRED_FIELDS',
  INVALID_QUERY_PARAMETERS = 'INVALID_QUERY_PARAMETERS',

  // Business logic errors
  OPERATION_NOT_ALLOWED = 'OPERATION_NOT_ALLOWED',
  RESOURCE_CONFLICT = 'RESOURCE_CONFLICT',
  PRECONDITION_FAILED = 'PRECONDITION_FAILED',

  // Analytics & Metrics
  METRICS_COLLECTION_FAILED = 'METRICS_COLLECTION_FAILED',
  EXPORT_FAILED = 'EXPORT_FAILED',
  INVALID_DATE_RANGE = 'INVALID_DATE_RANGE',

  // Generic errors
  INTERNAL_SERVER_ERROR = 'INTERNAL_SERVER_ERROR',
  SERVICE_UNAVAILABLE = 'SERVICE_UNAVAILABLE',
  TIMEOUT_ERROR = 'TIMEOUT_ERROR',
  UNKNOWN_ERROR = 'UNKNOWN_ERROR'
}

/**
 * Error severity levels for categorizing the impact of errors
 * 
 * ARCHITECTURAL NOTE: This enum has identical values to SecurityLevel but serves different semantic purposes:
 * - ErrorSeverity: Used for storage operations, system errors, and general error handling
 * - SecurityLevel: Used for security events, audit logs, user sessions, and threat assessment
 * 
 * Both are required because:
 * 1. They're used in separate database enum columns with different contexts
 * 2. They represent different domains (error handling vs security assessment)
 * 3. Future evolution may require different values (e.g., ERROR_RECOVERY vs THREAT_IMMINENT)
 * 
 * Future consideration: Could be unified after database migration strategy determines
 * if separate enum columns can be consolidated without data loss.
 * 
 * Cross-references: 
 * - SecurityLevel (security/security.enums.ts) - Security risk assessment
 * - Priority (core/priority.enums.ts) - General system priorities
 * - EventPriority (analytics/analytics.enums.ts) - Analytics event priorities
 */
export enum ErrorSeverity {
  LOW = 'LOW',           // Minor errors, recoverable, minimal impact
  MEDIUM = 'MEDIUM',     // Moderate errors, some user impact, requires attention
  HIGH = 'HIGH',         // Significant errors, major user impact, urgent fix needed
  CRITICAL = 'CRITICAL'  // System-breaking errors, immediate response required
}

export enum ErrorCategory {
  USER = 'USER',
  AUTHENTICATION = 'AUTHENTICATION',
  AUTHORIZATION = 'AUTHORIZATION',
  VALIDATION = 'VALIDATION',
  BUSINESS_LOGIC = 'BUSINESS_LOGIC',
  EXTERNAL_SERVICE = 'EXTERNAL_SERVICE',
  SYSTEM = 'SYSTEM',
  RATE_LIMITING = 'RATE_LIMITING',
  FILE_HANDLING = 'FILE_HANDLING'
}