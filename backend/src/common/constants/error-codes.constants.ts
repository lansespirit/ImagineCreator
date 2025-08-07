/**
 * Error codes and messages for the application
 */
export const ERROR_CODES = {
  // Authentication & Authorization
  AUTH_INVALID_CREDENTIALS: 'AUTH_001',
  AUTH_TOKEN_EXPIRED: 'AUTH_002',
  AUTH_TOKEN_INVALID: 'AUTH_003',
  AUTH_INSUFFICIENT_PERMISSIONS: 'AUTH_004',
  AUTH_ACCOUNT_LOCKED: 'AUTH_005',
  AUTH_EMAIL_NOT_VERIFIED: 'AUTH_006',
  AUTH_MFA_REQUIRED: 'AUTH_007',
  AUTH_INVALID_MFA_CODE: 'AUTH_008',
  
  // User Management
  USER_NOT_FOUND: 'USER_001',
  USER_ALREADY_EXISTS: 'USER_002',
  USER_INACTIVE: 'USER_003',
  USER_EMAIL_NOT_UNIQUE: 'USER_004',
  USER_INVALID_PASSWORD: 'USER_005',
  USER_PASSWORD_TOO_WEAK: 'USER_006',
  
  // Validation
  VALIDATION_FAILED: 'VALID_001',
  VALIDATION_REQUIRED_FIELD: 'VALID_002',
  VALIDATION_INVALID_FORMAT: 'VALID_003',
  VALIDATION_VALUE_TOO_LONG: 'VALID_004',
  VALIDATION_VALUE_TOO_SHORT: 'VALID_005',
  VALIDATION_INVALID_EMAIL: 'VALID_006',
  VALIDATION_INVALID_UUID: 'VALID_007',
  
  // File Upload
  FILE_TOO_LARGE: 'FILE_001',
  FILE_INVALID_TYPE: 'FILE_002',
  FILE_UPLOAD_FAILED: 'FILE_003',
  FILE_NOT_FOUND: 'FILE_004',
  FILE_DELETE_FAILED: 'FILE_005',
  
  // Database
  DATABASE_CONNECTION_FAILED: 'DB_001',
  DATABASE_QUERY_FAILED: 'DB_002',
  DATABASE_TRANSACTION_FAILED: 'DB_003',
  DATABASE_CONSTRAINT_VIOLATION: 'DB_004',
  DATABASE_TIMEOUT: 'DB_005',
  
  // Templates
  TEMPLATE_NOT_FOUND: 'TEMPLATE_001',
  TEMPLATE_ACCESS_DENIED: 'TEMPLATE_002',
  TEMPLATE_INVALID_FORMAT: 'TEMPLATE_003',
  TEMPLATE_PROCESSING_FAILED: 'TEMPLATE_004',
  
  // Generation
  GENERATION_FAILED: 'GEN_001',
  GENERATION_QUOTA_EXCEEDED: 'GEN_002',
  GENERATION_INVALID_PARAMETERS: 'GEN_003',
  GENERATION_TIMEOUT: 'GEN_004',
  GENERATION_SERVICE_UNAVAILABLE: 'GEN_005',
  
  // AI Agents
  AI_AGENT_NOT_FOUND: 'AI_001',
  AI_AGENT_UNAVAILABLE: 'AI_002',
  AI_PROCESSING_FAILED: 'AI_003',
  AI_INVALID_REQUEST: 'AI_004',
  AI_RATE_LIMIT_EXCEEDED: 'AI_005',
  
  // Subscription & Billing
  SUBSCRIPTION_NOT_FOUND: 'SUB_001',
  SUBSCRIPTION_INACTIVE: 'SUB_002',
  SUBSCRIPTION_PAYMENT_FAILED: 'SUB_003',
  SUBSCRIPTION_QUOTA_EXCEEDED: 'SUB_004',
  SUBSCRIPTION_UPGRADE_REQUIRED: 'SUB_005',
  
  // System
  SYSTEM_MAINTENANCE: 'SYS_001',
  SYSTEM_OVERLOADED: 'SYS_002',
  SYSTEM_EXTERNAL_SERVICE_DOWN: 'SYS_003',
  SYSTEM_CONFIGURATION_ERROR: 'SYS_004',
  SYSTEM_UNKNOWN_ERROR: 'SYS_999',
} as const;

/**
 * Error messages corresponding to error codes
 */
export const ERROR_MESSAGES = {
  // Authentication & Authorization
  [ERROR_CODES.AUTH_INVALID_CREDENTIALS]: 'Invalid username or password',
  [ERROR_CODES.AUTH_TOKEN_EXPIRED]: 'Authentication token has expired',
  [ERROR_CODES.AUTH_TOKEN_INVALID]: 'Invalid authentication token',
  [ERROR_CODES.AUTH_INSUFFICIENT_PERMISSIONS]: 'Insufficient permissions to access this resource',
  [ERROR_CODES.AUTH_ACCOUNT_LOCKED]: 'Account has been locked due to too many failed login attempts',
  [ERROR_CODES.AUTH_EMAIL_NOT_VERIFIED]: 'Email address must be verified before proceeding',
  [ERROR_CODES.AUTH_MFA_REQUIRED]: 'Multi-factor authentication is required',
  [ERROR_CODES.AUTH_INVALID_MFA_CODE]: 'Invalid multi-factor authentication code',
  
  // User Management
  [ERROR_CODES.USER_NOT_FOUND]: 'User not found',
  [ERROR_CODES.USER_ALREADY_EXISTS]: 'A user with this email already exists',
  [ERROR_CODES.USER_INACTIVE]: 'User account is inactive',
  [ERROR_CODES.USER_EMAIL_NOT_UNIQUE]: 'Email address is already in use',
  [ERROR_CODES.USER_INVALID_PASSWORD]: 'Current password is incorrect',
  [ERROR_CODES.USER_PASSWORD_TOO_WEAK]: 'Password does not meet security requirements',
  
  // Validation
  [ERROR_CODES.VALIDATION_FAILED]: 'Validation failed',
  [ERROR_CODES.VALIDATION_REQUIRED_FIELD]: 'Required field is missing',
  [ERROR_CODES.VALIDATION_INVALID_FORMAT]: 'Invalid format',
  [ERROR_CODES.VALIDATION_VALUE_TOO_LONG]: 'Value exceeds maximum length',
  [ERROR_CODES.VALIDATION_VALUE_TOO_SHORT]: 'Value is below minimum length',
  [ERROR_CODES.VALIDATION_INVALID_EMAIL]: 'Invalid email address format',
  [ERROR_CODES.VALIDATION_INVALID_UUID]: 'Invalid UUID format',
  
  // File Upload
  [ERROR_CODES.FILE_TOO_LARGE]: 'File size exceeds maximum allowed limit',
  [ERROR_CODES.FILE_INVALID_TYPE]: 'File type is not allowed',
  [ERROR_CODES.FILE_UPLOAD_FAILED]: 'File upload failed',
  [ERROR_CODES.FILE_NOT_FOUND]: 'File not found',
  [ERROR_CODES.FILE_DELETE_FAILED]: 'Failed to delete file',
  
  // Database
  [ERROR_CODES.DATABASE_CONNECTION_FAILED]: 'Database connection failed',
  [ERROR_CODES.DATABASE_QUERY_FAILED]: 'Database query failed',
  [ERROR_CODES.DATABASE_TRANSACTION_FAILED]: 'Database transaction failed',
  [ERROR_CODES.DATABASE_CONSTRAINT_VIOLATION]: 'Database constraint violation',
  [ERROR_CODES.DATABASE_TIMEOUT]: 'Database operation timed out',
  
  // Templates
  [ERROR_CODES.TEMPLATE_NOT_FOUND]: 'Template not found',
  [ERROR_CODES.TEMPLATE_ACCESS_DENIED]: 'Access denied to this template',
  [ERROR_CODES.TEMPLATE_INVALID_FORMAT]: 'Invalid template format',
  [ERROR_CODES.TEMPLATE_PROCESSING_FAILED]: 'Template processing failed',
  
  // Generation
  [ERROR_CODES.GENERATION_FAILED]: 'Image generation failed',
  [ERROR_CODES.GENERATION_QUOTA_EXCEEDED]: 'Generation quota exceeded',
  [ERROR_CODES.GENERATION_INVALID_PARAMETERS]: 'Invalid generation parameters',
  [ERROR_CODES.GENERATION_TIMEOUT]: 'Generation request timed out',
  [ERROR_CODES.GENERATION_SERVICE_UNAVAILABLE]: 'Image generation service is currently unavailable',
  
  // AI Agents
  [ERROR_CODES.AI_AGENT_NOT_FOUND]: 'AI agent not found',
  [ERROR_CODES.AI_AGENT_UNAVAILABLE]: 'AI agent is currently unavailable',
  [ERROR_CODES.AI_PROCESSING_FAILED]: 'AI processing failed',
  [ERROR_CODES.AI_INVALID_REQUEST]: 'Invalid AI request',
  [ERROR_CODES.AI_RATE_LIMIT_EXCEEDED]: 'AI service rate limit exceeded',
  
  // Subscription & Billing
  [ERROR_CODES.SUBSCRIPTION_NOT_FOUND]: 'Subscription not found',
  [ERROR_CODES.SUBSCRIPTION_INACTIVE]: 'Subscription is inactive',
  [ERROR_CODES.SUBSCRIPTION_PAYMENT_FAILED]: 'Payment processing failed',
  [ERROR_CODES.SUBSCRIPTION_QUOTA_EXCEEDED]: 'Subscription quota exceeded',
  [ERROR_CODES.SUBSCRIPTION_UPGRADE_REQUIRED]: 'Subscription upgrade required',
  
  // System
  [ERROR_CODES.SYSTEM_MAINTENANCE]: 'System is under maintenance',
  [ERROR_CODES.SYSTEM_OVERLOADED]: 'System is currently overloaded, please try again later',
  [ERROR_CODES.SYSTEM_EXTERNAL_SERVICE_DOWN]: 'External service is currently unavailable',
  [ERROR_CODES.SYSTEM_CONFIGURATION_ERROR]: 'System configuration error',
  [ERROR_CODES.SYSTEM_UNKNOWN_ERROR]: 'An unknown error occurred',
} as const;