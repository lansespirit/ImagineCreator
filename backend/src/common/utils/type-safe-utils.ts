// Type-safe utility functions for working with enums and constants
// This file provides helper functions that leverage TypeScript's type system

import {
  HttpStatusCode,
  ErrorSeverity,
  ErrorCategory,
  ServiceHealth,
  DeploymentEnvironment,
  LogLevel,
  UserRole,
  UserStatus,
  GenerationStatus,
  MetricType,
  ProcessingStatus as OperationStatus,
  WebSocketEvent,
  MessageType,
} from '../enums';

// === HTTP Status Code Utilities ===

export const HttpStatus = {
  /**
   * Check if status code indicates success (2xx)
   */
  isSuccess: (code: number): code is HttpStatusCode => {
    return code >= 200 && code < 300;
  },

  /**
   * Check if status code indicates client error (4xx)
   */
  isClientError: (code: number): code is HttpStatusCode => {
    return code >= 400 && code < 500;
  },

  /**
   * Check if status code indicates server error (5xx)
   */
  isServerError: (code: number): code is HttpStatusCode => {
    return code >= 500 && code < 600;
  },

  /**
   * Get human-readable message for status code
   */
  getMessage: (code: HttpStatusCode): string => {
    const messages: Record<HttpStatusCode, string> = {
      [HttpStatusCode.OK]: 'OK',
      [HttpStatusCode.CREATED]: 'Created',
      [HttpStatusCode.ACCEPTED]: 'Accepted',
      [HttpStatusCode.NO_CONTENT]: 'No Content',
      [HttpStatusCode.MOVED_PERMANENTLY]: 'Moved Permanently',
      [HttpStatusCode.FOUND]: 'Found',
      [HttpStatusCode.NOT_MODIFIED]: 'Not Modified',
      [HttpStatusCode.BAD_REQUEST]: 'Bad Request',
      [HttpStatusCode.UNAUTHORIZED]: 'Unauthorized',
      [HttpStatusCode.FORBIDDEN]: 'Forbidden',
      [HttpStatusCode.NOT_FOUND]: 'Not Found',
      [HttpStatusCode.METHOD_NOT_ALLOWED]: 'Method Not Allowed',
      [HttpStatusCode.CONFLICT]: 'Conflict',
      [HttpStatusCode.UNPROCESSABLE_ENTITY]: 'Unprocessable Entity',
      [HttpStatusCode.TOO_MANY_REQUESTS]: 'Too Many Requests',
      [HttpStatusCode.INTERNAL_SERVER_ERROR]: 'Internal Server Error',
      [HttpStatusCode.NOT_IMPLEMENTED]: 'Not Implemented',
      [HttpStatusCode.BAD_GATEWAY]: 'Bad Gateway',
      [HttpStatusCode.SERVICE_UNAVAILABLE]: 'Service Unavailable',
      [HttpStatusCode.GATEWAY_TIMEOUT]: 'Gateway Timeout',
    };
    return messages[code] || 'Unknown Status';
  },
} as const;

// === Error Handling Utilities ===

export const ErrorUtils = {
  /**
   * Check if error severity requires immediate attention
   */
  isHighSeverity: (severity: ErrorSeverity): boolean => {
    return severity === ErrorSeverity.HIGH || severity === ErrorSeverity.CRITICAL;
  },

  /**
   * Check if error should be logged
   */
  shouldLog: (severity: ErrorSeverity): boolean => {
    return severity !== ErrorSeverity.LOW;
  },

  /**
   * Check if error should trigger alerts
   */
  shouldAlert: (severity: ErrorSeverity): boolean => {
    return severity === ErrorSeverity.CRITICAL;
  },

  /**
   * Get error priority score (higher = more urgent)
   */
  getPriorityScore: (severity: ErrorSeverity): number => {
    const scores: Record<ErrorSeverity, number> = {
      [ErrorSeverity.LOW]: 1,
      [ErrorSeverity.MEDIUM]: 2,
      [ErrorSeverity.HIGH]: 3,
      [ErrorSeverity.CRITICAL]: 4,
    };
    return scores[severity] ?? 0;
  },

  /**
   * Check if error category is user-facing
   */
  isUserFacing: (category: ErrorCategory): boolean => {
    return [
      ErrorCategory.USER,
      ErrorCategory.AUTHENTICATION,
      ErrorCategory.AUTHORIZATION,
      ErrorCategory.VALIDATION,
    ].includes(category);
  },
} as const;

// === Service Health Utilities ===

export const HealthUtils = {
  /**
   * Check if service is operational
   */
  isOperational: (health: ServiceHealth): boolean => {
    return health === ServiceHealth.HEALTHY || health === ServiceHealth.DEGRADED;
  },

  /**
   * Check if service needs attention
   */
  needsAttention: (health: ServiceHealth): boolean => {
    return health === ServiceHealth.DEGRADED || health === ServiceHealth.UNHEALTHY;
  },

  /**
   * Get health status priority (higher = more urgent)
   */
  getHealthPriority: (health: ServiceHealth): number => {
    const priorities: Record<ServiceHealth, number> = {
      [ServiceHealth.HEALTHY]: 0,
      [ServiceHealth.STARTING]: 1,
      [ServiceHealth.STOPPING]: 1,
      [ServiceHealth.DEGRADED]: 2,
      [ServiceHealth.UNKNOWN]: 3,
      [ServiceHealth.UNHEALTHY]: 4,
    };
    return priorities[health] ?? 0;
  },

  /**
   * Get health status color for UI
   */
  getHealthColor: (health: ServiceHealth): string => {
    const colors: Record<ServiceHealth, string> = {
      [ServiceHealth.HEALTHY]: 'green',
      [ServiceHealth.DEGRADED]: 'yellow',
      [ServiceHealth.UNHEALTHY]: 'red',
      [ServiceHealth.STARTING]: 'blue',
      [ServiceHealth.STOPPING]: 'orange',
      [ServiceHealth.UNKNOWN]: 'gray',
    };
    return colors[health] ?? 'gray';
  },
} as const;

// === User and Permission Utilities ===

export const UserUtils = {
  /**
   * Check if user role has admin privileges
   */
  isAdmin: (role: UserRole): boolean => {
    return role === UserRole.ADMIN;
  },

  /**
   * Check if user role has moderation privileges
   */
  canModerate: (role: UserRole): boolean => {
    return role === UserRole.ADMIN || role === UserRole.MODERATOR;
  },

  /**
   * Check if user status allows login
   */
  canLogin: (status: UserStatus): boolean => {
    return status === UserStatus.ACTIVE;
  },

  /**
   * Check if user status requires verification
   */
  needsVerification: (status: UserStatus): boolean => {
    return status === UserStatus.PENDING;
  },

  /**
   * Get role priority level (higher = more permissions)
   */
  getRolePriority: (role: UserRole): number => {
    const priorities: Record<UserRole, number> = {
      [UserRole.USER]: 1,
      [UserRole.MODERATOR]: 2,
      [UserRole.ADMIN]: 3,
      [UserRole.SUPER_ADMIN]: 4,
    };
    return priorities[role] ?? 0;
  },
} as const;

// === Generation Status Utilities ===

export const GenerationUtils = {
  /**
   * Check if generation is in progress
   */
  isInProgress: (status: GenerationStatus): boolean => {
    return status === GenerationStatus.PENDING || status === GenerationStatus.PROCESSING;
  },

  /**
   * Check if generation is completed
   */
  isCompleted: (status: GenerationStatus): boolean => {
    return status === GenerationStatus.COMPLETED;
  },

  /**
   * Check if generation failed
   */
  isFailed: (status: GenerationStatus): boolean => {
    return status === GenerationStatus.FAILED;
  },

  /**
   * Check if generation is in final state
   */
  isFinal: (status: GenerationStatus): boolean => {
    return status === GenerationStatus.COMPLETED || status === GenerationStatus.FAILED;
  },

  /**
   * Get status progress percentage
   */
  getProgressPercentage: (status: GenerationStatus): number => {
    const progress: Record<GenerationStatus, number> = {
      [GenerationStatus.PENDING]: 0,
      [GenerationStatus.QUEUED]: 5,
      [GenerationStatus.INITIALIZING]: 10,
      [GenerationStatus.PROCESSING]: 50,
      [GenerationStatus.ENHANCING]: 70,
      [GenerationStatus.FINALIZING]: 90,
      [GenerationStatus.COMPLETED]: 100,
      [GenerationStatus.FAILED]: 0,
      [GenerationStatus.CANCELLED]: 0,
      [GenerationStatus.TIMEOUT]: 0,
      [GenerationStatus.RETRY_PENDING]: 5,
    };
    return progress[status] ?? 0;
  },
} as const;

// === Metrics Utilities ===

export const MetricsUtils = {
  /**
   * Check if metric type is performance-related
   */
  isPerformanceMetric: (type: MetricType): boolean => {
    return type === MetricType.PERFORMANCE || type === MetricType.SYSTEM;
  },

  /**
   * Check if metric type is user-related
   */
  isUserMetric: (type: MetricType): boolean => {
    return type === MetricType.USER_ACTIVITY || type === MetricType.USAGE;
  },

  /**
   * Get metric type priority for display
   */
  getMetricPriority: (type: MetricType): number => {
    const priorities: Record<MetricType, number> = {
      [MetricType.SYSTEM]: 1,
      [MetricType.PERFORMANCE]: 2,
      [MetricType.USAGE]: 3,
      [MetricType.USER_ACTIVITY]: 4,
    };
    return priorities[type] ?? 0;
  },
} as const;

// === WebSocket Event Utilities ===

export const WebSocketUtils = {
  /**
   * Check if event is system-level
   */
  isSystemEvent: (event: WebSocketEvent): boolean => {
    return [
      WebSocketEvent.CONNECTION,
      WebSocketEvent.DISCONNECT,
      WebSocketEvent.SYSTEM_ALERT,
    ].includes(event);
  },

  /**
   * Check if event is job-related
   */
  isJobEvent: (event: WebSocketEvent): boolean => {
    return [
      WebSocketEvent.JOB_PROGRESS,
      WebSocketEvent.JOB_COMPLETE,
      WebSocketEvent.JOB_FAILED,
    ].includes(event);
  },

  /**
   * Check if event indicates error
   */
  isErrorEvent: (event: WebSocketEvent): boolean => {
    return event === WebSocketEvent.ERROR || event === WebSocketEvent.JOB_FAILED;
  },
} as const;

// === Operation Status Utilities ===

export const OperationUtils = {
  /**
   * Check if operation is in progress
   */
  isInProgress: (status: OperationStatus): boolean => {
    return status === OperationStatus.PENDING;
  },

  /**
   * Check if operation completed successfully
   */
  isSuccessful: (status: OperationStatus): boolean => {
    return status === OperationStatus.SUCCESS || status === OperationStatus.COMPLETED;
  },

  /**
   * Check if operation failed
   */
  isFailed: (status: OperationStatus): boolean => {
    return [OperationStatus.FAILED, OperationStatus.CANCELLED, OperationStatus.TIMEOUT].includes(
      status
    );
  },

  /**
   * Check if operation is in final state
   */
  isFinal: (status: OperationStatus): boolean => {
    return status !== OperationStatus.PENDING;
  },
} as const;

// === Environment Utilities ===

export const EnvUtils = {
  /**
   * Check if current environment is production
   */
  isProduction: (): boolean => {
    return process.env['NODE_ENV'] === DeploymentEnvironment.PRODUCTION;
  },

  /**
   * Check if current environment is development
   */
  isDevelopment: (): boolean => {
    return process.env['NODE_ENV'] === DeploymentEnvironment.DEVELOPMENT;
  },

  /**
   * Check if current environment is testing
   */
  isTesting: (): boolean => {
    return process.env['NODE_ENV'] === DeploymentEnvironment.TEST;
  },

  /**
   * Get environment-specific log level
   */
  getLogLevel: (): LogLevel => {
    if (EnvUtils.isProduction()) return LogLevel.WARN;
    if (EnvUtils.isTesting()) return LogLevel.ERROR;
    return LogLevel.DEBUG;
  },

  /**
   * Check if debugging should be enabled
   */
  shouldDebug: (): boolean => {
    return !EnvUtils.isProduction();
  },
} as const;

// === Message Type Utilities ===

export const MessageUtils = {
  /**
   * Check if message type indicates success
   */
  isSuccessMessage: (type: MessageType): boolean => {
    return type === MessageType.SUCCESS || type === MessageType.INFO;
  },

  /**
   * Check if message type indicates error
   */
  isErrorMessage: (type: MessageType): boolean => {
    return type === MessageType.ERROR;
  },

  /**
   * Check if message type indicates warning
   */
  isWarningMessage: (type: MessageType): boolean => {
    return type === MessageType.WARNING;
  },

  /**
   * Get message type color for UI
   */
  getMessageColor: (type: MessageType): string => {
    const colors: Record<MessageType, string> = {
      [MessageType.TEXT]: 'gray',
      [MessageType.BINARY]: 'gray',
      [MessageType.JSON]: 'blue',
      [MessageType.HTML]: 'orange',
      [MessageType.MARKDOWN]: 'purple',
      [MessageType.SUCCESS]: 'green',
      [MessageType.INFO]: 'blue',
      [MessageType.WARNING]: 'yellow',
      [MessageType.ERROR]: 'red',
      [MessageType.PROCESSING]: 'gray',
    };
    return colors[type] ?? 'gray';
  },

  /**
   * Get message type icon
   */
  getMessageIcon: (type: MessageType): string => {
    const icons: Record<MessageType, string> = {
      [MessageType.TEXT]: '📄',
      [MessageType.BINARY]: '📦',
      [MessageType.JSON]: '📋',
      [MessageType.HTML]: '🌐',
      [MessageType.MARKDOWN]: '📝',
      [MessageType.SUCCESS]: '✓',
      [MessageType.INFO]: 'ℹ',
      [MessageType.WARNING]: '⚠',
      [MessageType.ERROR]: '✗',
      [MessageType.PROCESSING]: '⏳',
    };
    return icons[type] ?? '?';
  },
} as const;

// === Validation Utilities ===

export const ValidationUtils = {
  /**
   * Check if string is valid enum value
   */
  isValidEnumValue: <T extends Record<string, string | number>>(
    enumObject: T,
    value: string | number
  ): value is T[keyof T] => {
    return Object.values(enumObject).includes(value as T[keyof T]);
  },

  /**
   * Safely parse enum value with fallback
   */
  safeParseEnum: <T extends Record<string, string | number>>(
    enumObject: T,
    value: string | number,
    fallback: T[keyof T]
  ): T[keyof T] => {
    return ValidationUtils.isValidEnumValue(enumObject, value) ? value : fallback;
  },

  /**
   * Get all enum values as array
   */
  getEnumValues: <T extends Record<string, string | number>>(
    enumObject: T
  ): (string | number)[] => {
    return Object.values(enumObject);
  },

  /**
   * Get all enum keys as array
   */
  getEnumKeys: <T extends Record<string, string | number>>(enumObject: T): string[] => {
    return Object.keys(enumObject);
  },
} as const;

// Export all utilities as a single object
export const TypeSafeUtils = {
  HttpStatus,
  ErrorUtils,
  HealthUtils,
  UserUtils,
  GenerationUtils,
  MetricsUtils,
  WebSocketUtils,
  OperationUtils,
  EnvUtils,
  MessageUtils,
  ValidationUtils,
} as const;
