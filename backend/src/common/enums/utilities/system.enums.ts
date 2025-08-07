/**
 * @fileoverview Utilities and system enumerations
 *
 * Defines HTTP status codes, service health states, logging levels,
 * and system operation status for utility functions.
 *
 * @version 1.0.0
 * @domain Utilities & System
 */

/**
 * HTTP status codes for API responses
 */
export enum HttpStatusCode {
  // Success
  OK = 200,
  CREATED = 201,
  ACCEPTED = 202,
  NO_CONTENT = 204,

  // Redirection
  MOVED_PERMANENTLY = 301,
  FOUND = 302,
  NOT_MODIFIED = 304,

  // Client Error
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  METHOD_NOT_ALLOWED = 405,
  CONFLICT = 409,
  UNPROCESSABLE_ENTITY = 422,
  TOO_MANY_REQUESTS = 429,

  // Server Error
  INTERNAL_SERVER_ERROR = 500,
  NOT_IMPLEMENTED = 501,
  BAD_GATEWAY = 502,
  SERVICE_UNAVAILABLE = 503,
  GATEWAY_TIMEOUT = 504,
}

/**
 * Service health status
 */
export enum ServiceHealth {
  HEALTHY = 'healthy',
  DEGRADED = 'degraded',
  UNHEALTHY = 'unhealthy',
  UNKNOWN = 'unknown',
  STARTING = 'starting',
  STOPPING = 'stopping',
}

/**
 * Logging levels
 */
export enum LogLevel {
  TRACE = 'trace',
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
  FATAL = 'fatal',
}

/**
 * WebSocket event types
 */
export enum WebSocketEvent {
  CONNECT = 'connect',
  DISCONNECT = 'disconnect',
  MESSAGE = 'message',
  ERROR = 'error',
  PING = 'ping',
  PONG = 'pong',
  CONNECTION = 'connection',
  SYSTEM_ALERT = 'system_alert',
  JOB_PROGRESS = 'job_progress',
  JOB_COMPLETE = 'job_complete',
  JOB_FAILED = 'job_failed',
}

/**
 * Message types for communication
 */
export enum MessageType {
  TEXT = 'text',
  BINARY = 'binary',
  JSON = 'json',
  HTML = 'html',
  MARKDOWN = 'markdown',
  SUCCESS = 'success',
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
  PROCESSING = 'processing',
}

/**
 * Environment types
 */
export enum DeploymentEnvironment {
  DEVELOPMENT = 'development',
  STAGING = 'staging',
  PRODUCTION = 'production',
  TEST = 'test',
}

/**
 * System health status for monitoring
 */
export enum HealthStatus {
  HEALTHY = 'HEALTHY',
  WARNING = 'WARNING',
  CRITICAL = 'CRITICAL',
  DOWN = 'DOWN',
  MAINTENANCE = 'MAINTENANCE',
  UNKNOWN = 'UNKNOWN',
}

/**
 * Performance grades for evaluation
 */
export enum PerformanceGrade {
  EXCELLENT = 'EXCELLENT',
  GOOD = 'GOOD',
  FAIR = 'FAIR',
  POOR = 'POOR',
  CRITICAL = 'CRITICAL',
}

/**
 * System components for monitoring
 */
export enum SystemComponent {
  API_GATEWAY = 'API_GATEWAY',
  USER_SERVICE = 'USER_SERVICE',
  AI_AGENT_SERVICE = 'AI_AGENT_SERVICE',
  TEMPLATE_SERVICE = 'TEMPLATE_SERVICE',
  GENERATION_SERVICE = 'GENERATION_SERVICE',
  ANALYTICS_SERVICE = 'ANALYTICS_SERVICE',
  DATABASE = 'DATABASE',
  REDIS = 'REDIS',
  MESSAGE_QUEUE = 'MESSAGE_QUEUE',
  MINIO = 'MINIO',
  WEB_APP = 'WEB_APP',
  ADMIN_APP = 'ADMIN_APP',
}

/**
 * Access levels for security and permissions
 */
export enum UserAccessLevel {
  PUBLIC = 'PUBLIC',
  AUTHENTICATED = 'AUTHENTICATED',
  USER = 'USER',
  MODERATOR = 'MODERATOR',
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
  SYSTEM = 'SYSTEM',
}

/**
 * Activity types for audit logging
 */
export enum ActivityType {
  VIEW = 'VIEW',
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  DOWNLOAD = 'DOWNLOAD',
  UPLOAD = 'UPLOAD',
  SHARE = 'SHARE',
  EXPORT = 'EXPORT',
  IMPORT = 'IMPORT',
  BACKUP = 'BACKUP',
  RESTORE = 'RESTORE',
}

/**
 * Alert severity levels for notifications
 */
export enum AlertSeverity {
  INFO = 'INFO',
  WARNING = 'WARNING',
  ERROR = 'ERROR',
  CRITICAL = 'CRITICAL',
  EMERGENCY = 'EMERGENCY',
}

/**
 * Lifecycle actions for resource management
 */
export enum LifecycleAction {
  CREATE = 'CREATE',
  START = 'START',
  STOP = 'STOP',
  RESTART = 'RESTART',
  PAUSE = 'PAUSE',
  RESUME = 'RESUME',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
  ARCHIVE = 'ARCHIVE',
  RESTORE = 'RESTORE',
}

/**
 * Risk levels for assessment and decision making
 */
export enum RiskLevel {
  VERY_LOW = 'VERY_LOW',
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  VERY_HIGH = 'VERY_HIGH',
  CRITICAL = 'CRITICAL',
}
