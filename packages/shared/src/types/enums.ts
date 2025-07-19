// User-related enums and types
export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
  MODERATOR = 'moderator',
}

export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  SUSPENDED = 'suspended',
  PENDING = 'pending',
}

// Generation-related enums
export enum GenerationStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
}

// Image-related enums
export enum ImageFormat {
  PNG = 'png',
  JPEG = 'jpeg',
  WEBP = 'webp',
}

// Metrics-related enums
export enum MetricType {
  USAGE = 'USAGE',
  PERFORMANCE = 'PERFORMANCE',
  USER_ACTIVITY = 'USER_ACTIVITY',
  SYSTEM = 'SYSTEM',
}

export enum AggregationPeriod {
  HOUR = 'HOUR',
  DAY = 'DAY',
  WEEK = 'WEEK',
  MONTH = 'MONTH',
  YEAR = 'YEAR',
}

// === 新增：系统和服务状态枚举 ===

// 服务健康状态（替换原有 ServiceStatus 类型联合）
export enum ServiceHealth {
  HEALTHY = 'healthy',
  UNHEALTHY = 'unhealthy',
  DEGRADED = 'degraded',
  STARTING = 'starting',
  STOPPING = 'stopping',
  UNKNOWN = 'unknown',
}

// 健康检查类型
export enum HealthCheckType {
  LIVENESS = 'liveness',
  READINESS = 'readiness',
  STARTUP = 'startup',
}

// HTTP状态码枚举（避免魔法数字）
export enum HttpStatusCode {
  // 2xx Success
  OK = 200,
  CREATED = 201,
  ACCEPTED = 202,
  NO_CONTENT = 204,

  // 3xx Redirection
  MOVED_PERMANENTLY = 301,
  FOUND = 302,
  NOT_MODIFIED = 304,

  // 4xx Client Errors
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  METHOD_NOT_ALLOWED = 405,
  CONFLICT = 409,
  UNPROCESSABLE_ENTITY = 422,
  TOO_MANY_REQUESTS = 429,

  // 5xx Server Errors
  INTERNAL_SERVER_ERROR = 500,
  NOT_IMPLEMENTED = 501,
  BAD_GATEWAY = 502,
  SERVICE_UNAVAILABLE = 503,
  GATEWAY_TIMEOUT = 504,
}

// 环境配置枚举
export enum Environment {
  DEVELOPMENT = 'development',
  TEST = 'test',
  STAGING = 'staging',
  PRODUCTION = 'production',
}

// 日志级别枚举
export enum LogLevel {
  FATAL = 'fatal',
  ERROR = 'error',
  WARN = 'warn',
  INFO = 'info',
  DEBUG = 'debug',
  TRACE = 'trace',
}

// === WebSocket 和实时通信枚举 ===

// WebSocket事件类型
export enum WebSocketEvent {
  CONNECTION = 'connection',
  DISCONNECT = 'disconnect',
  ERROR = 'error',
  MESSAGE = 'message',
  STATUS_UPDATE = 'status_update',
  JOB_PROGRESS = 'job_progress',
  JOB_COMPLETE = 'job_complete',
  JOB_FAILED = 'job_failed',
  METRICS_UPDATE = 'metrics_update',
  SYSTEM_ALERT = 'system_alert',
}

// 消息类型
export enum MessageType {
  INFO = 'info',
  SUCCESS = 'success',
  WARNING = 'warning',
  ERROR = 'error',
  PROCESSING = 'processing',
}

// === 操作和响应状态枚举 ===

// 操作状态
export enum OperationStatus {
  SUCCESS = 'success',
  FAILED = 'failed',
  PENDING = 'pending',
  CANCELLED = 'cancelled',
  TIMEOUT = 'timeout',
}

// API响应类型
export enum ApiResponseType {
  SUCCESS = 'success',
  ERROR = 'error',
  WARNING = 'warning',
  INFO = 'info',
}

// === 配置和限制常量枚举 ===

// 默认端口配置
export enum DefaultPorts {
  FRONTEND_DEV = 3000,
  FRONTEND_MAIN = 3010,
  API_GATEWAY = 8090,
}

// 基础设施端口
export enum InfrastructurePorts {
  POSTGRESQL = 5442,
  REDIS = 6389,
  KAFKA = 9102,
  MINIO = 9010,
  MINIO_CONSOLE = 9011,
  PROMETHEUS = 9100,
  GRAFANA = 3011,
}

// 超时配置（毫秒）
export enum TimeoutValues {
  REQUEST_TIMEOUT = 10000, // 10 seconds
  DB_QUERY_TIMEOUT = 30000, // 30 seconds
  HEALTH_CHECK_TIMEOUT = 5000, // 5 seconds
  RECONNECT_DELAY = 3000, // 3 seconds
  WEBSOCKET_PING = 30000, // 30 seconds
}

// 缓存超时配置（秒）
export enum CacheTimeout {
  SHORT = 300, // 5 minutes
  MEDIUM = 1800, // 30 minutes
  LONG = 3600, // 1 hour
  VERY_LONG = 86400, // 24 hours
}

// 速率限制配置
export enum RateLimitConfig {
  WINDOW_MS = 900000, // 15 minutes
  BLOCK_DURATION = 60, // 1 minute
  MAX_REQUESTS = 100, // per window
  BURST_LIMIT = 10, // rapid succession
}

// 数据库配置常量
export enum DatabaseConfig {
  BCRYPT_SALT_ROUNDS = 10,
  DEFAULT_PAGE_SIZE = 20,
  MAX_PAGE_SIZE = 100,
  CONNECTION_TIMEOUT = 30000,
  QUERY_TIMEOUT = 10000,
}

// 精度配置
export enum DecimalPrecision {
  MONEY_PRECISION = 10,
  MONEY_SCALE = 4,
  RATE_PRECISION = 3,
  RATE_SCALE = 2,
}

// === 度量和监控枚举 ===

// 度量阈值
export enum MetricsThreshold {
  PERFORMANCE_WARNING = 1000, // 1 second
  PERFORMANCE_ERROR = 5000, // 5 seconds
  MEMORY_WARNING = 512, // 512MB
  MEMORY_ERROR = 1024, // 1GB
  DISK_WARNING = 80, // 80% usage
  DISK_ERROR = 95, // 95% usage
}

// 度量收集间隔（毫秒）
export enum MetricsInterval {
  REAL_TIME = 1000, // 1 second
  FREQUENT = 5000, // 5 seconds
  NORMAL = 30000, // 30 seconds
  SLOW = 300000, // 5 minutes
}

// === 文件和媒体类型枚举 ===

// MIME类型
export enum MimeType {
  // Images
  PNG = 'image/png',
  JPEG = 'image/jpeg',
  WEBP = 'image/webp',
  GIF = 'image/gif',
  SVG = 'image/svg+xml',

  // Documents
  PDF = 'application/pdf',
  JSON = 'application/json',
  CSV = 'text/csv',
  XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',

  // Text
  PLAIN_TEXT = 'text/plain',
  HTML = 'text/html',
  XML = 'text/xml',
}

// 文件扩展名
export enum FileExtension {
  PNG = '.png',
  JPEG = '.jpg',
  WEBP = '.webp',
  PDF = '.pdf',
  JSON = '.json',
  CSV = '.csv',
  XLSX = '.xlsx',
}

// Error handling enums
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
  UNKNOWN_ERROR = 'UNKNOWN_ERROR',
}

export enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum ErrorCategory {
  USER = 'user',
  AUTHENTICATION = 'authentication',
  AUTHORIZATION = 'authorization',
  VALIDATION = 'validation',
  BUSINESS_LOGIC = 'business_logic',
  EXTERNAL_SERVICE = 'external_service',
  SYSTEM = 'system',
  RATE_LIMITING = 'rate_limiting',
  FILE_HANDLING = 'file_handling',
}

// Image generation specific enums
export enum OpenAIModel {
  DALL_E_2 = 'dall-e-2',
  DALL_E_3 = 'dall-e-3',
}

export enum ImageSize {
  SMALL = '256x256',
  MEDIUM = '512x512',
  LARGE = '1024x1024',
  PORTRAIT = '1024x1792',
  LANDSCAPE = '1792x1024',
}

export enum ImageQuality {
  STANDARD = 'standard',
  HD = 'hd',
}

export enum ImageStyle {
  VIVID = 'vivid',
  NATURAL = 'natural',
}

export enum ImageGenerationType {
  GENERATION = 'generation',
  VARIATION = 'variation',
  EDIT = 'edit',
}

// Export format enums
export enum ExportFormat {
  JSON = 'json',
  CSV = 'csv',
  XLSX = 'xlsx',
  PDF = 'pdf',
}

// Metrics data types
export interface MetricsData {
  id: string;
  userId: string | null;
  type: MetricType;
  category: string;
  action: string;
  value: number;
  metadata?: Record<string, any>;
  timestamp: Date;
}

export interface MetricUpdate {
  type: MetricType;
  category: string;
  action: string;
  value: number;
  timestamp: Date;
}

export interface MetricsSummary {
  userId: string;
  period: {
    startDate: Date;
    endDate: Date;
  };
  usage: Array<{
    category: string;
    count: number;
    total: number;
  }>;
  activity: {
    activeDays: number;
    totalActivities: number;
    averageSessionDuration: number;
  };
}

// Analytics Service specific types
export interface MetricsFilter {
  startDate?: Date;
  endDate?: Date;
  userId?: string;
  type?: MetricType;
  category?: string;
  action?: string;
}

export interface MetricsQueryOptions {
  filter?: MetricsFilter;
  sort?: {
    field: string;
    order: 'ASC' | 'DESC';
  };
  limit?: number;
  offset?: number;
  groupBy?: string[];
  aggregation?: {
    field: string;
    operation: 'SUM' | 'AVG' | 'COUNT' | 'MIN' | 'MAX';
  };
}

// Specific metric data types
export interface UsageMetric extends MetricsData {
  type: MetricType.USAGE;
  resource: string;
  consumption: number;
  quota?: number;
}

export interface PerformanceMetric extends MetricsData {
  type: MetricType.PERFORMANCE;
  operation: string;
  duration: number;
  success: boolean;
  errorCode?: string;
}

export interface UserActivityMetric extends MetricsData {
  type: MetricType.USER_ACTIVITY;
  sessionId: string;
  ipAddress?: string;
  userAgent?: string;
  location?: {
    country?: string;
    region?: string;
    city?: string;
  };
}

export interface SystemMetric extends MetricsData {
  type: MetricType.SYSTEM;
  component: string;
  healthStatus: ServiceHealth;
  memoryUsage?: number;
  cpuUsage?: number;
  diskUsage?: number;
  networkLatency?: number;
}
