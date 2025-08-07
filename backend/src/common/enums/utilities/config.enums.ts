/**
 * @fileoverview Configuration and system setup enumerations
 *
 * Defines ports, timeouts, and configuration values
 * for system setup and infrastructure.
 *
 * @version 1.0.0
 * @domain Configuration
 */

/**
 * Default ports for various services
 */
export enum DefaultPorts {
  API_GATEWAY = 8090,
  USER_SERVICE = 8091,
  AI_AGENT_SERVICE = 8092,
  TEMPLATE_SERVICE = 8093,
  GENERATION_SERVICE = 8094,
  ANALYTICS_SERVICE = 8095,
  WEB_APP = 3010,
  ADMIN_APP = 3011,
}

/**
 * Infrastructure service ports
 */
export enum InfrastructurePorts {
  POSTGRES = 5442,
  REDIS = 6379,
  // MESSAGE_QUEUE = 9092,  // No longer needed for direct module calls
  MINIO = 9000,
  PROMETHEUS = 9090,
  GRAFANA = 3000,
}

/**
 * Timeout values in milliseconds
 */
export enum TimeoutValues {
  HTTP_REQUEST = 30000, // 30 seconds
  DATABASE_QUERY = 10000, // 10 seconds
  CACHE_OPERATION = 5000, // 5 seconds
  FILE_UPLOAD = 300000, // 5 minutes
  IMAGE_GENERATION = 600000, // 10 minutes
  HEALTH_CHECK = 3000, // 3 seconds
}

/**
 * Cache timeout values in seconds
 */
export enum CacheTimeout {
  SHORT = 300, // 5 minutes
  MEDIUM = 1800, // 30 minutes
  LONG = 3600, // 1 hour
  VERY_LONG = 86400, // 24 hours
}

/**
 * Rate limiting configurations
 */
export enum RateLimitConfig {
  AUTH_ATTEMPTS = 5,
  API_REQUESTS_PER_MINUTE = 100,
  IMAGE_GENERATIONS_PER_HOUR = 50,
  FILE_UPLOADS_PER_HOUR = 20,
}

/**
 * Database configuration values
 */
export enum DatabaseConfig {
  MAX_CONNECTIONS = 100,
  CONNECTION_TIMEOUT = 30000,
  QUERY_TIMEOUT = 10000,
  RETRY_ATTEMPTS = 3,
  DEFAULT_PAGE_SIZE = 20,
  MAX_PAGE_SIZE = 100,
  BCRYPT_SALT_ROUNDS = 12,
}

/**
 * Metrics threshold values
 */
export enum MetricsThreshold {
  CPU_WARNING = 70,
  CPU_CRITICAL = 90,
  MEMORY_WARNING = 80,
  MEMORY_CRITICAL = 95,
  DISK_WARNING = 85,
  DISK_CRITICAL = 95,
}

/**
 * Metrics collection intervals in milliseconds
 */
export enum MetricsInterval {
  SYSTEM_METRICS = 30000, // 30 seconds
  BUSINESS_METRICS = 60000, // 1 minute
  PERFORMANCE_METRICS = 10000, // 10 seconds
  HEALTH_CHECK = 15000, // 15 seconds
}
