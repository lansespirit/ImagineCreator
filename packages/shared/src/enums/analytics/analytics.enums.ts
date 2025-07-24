/**
 * @fileoverview Analytics and metrics enumerations
 * 
 * Analytics events, metrics types, aggregation periods, and export formats
 * 
 * @version 2.0.0
 * @domain Analytics
 */

/**
 * Event types for analytics tracking
 */
export enum EventType {
  USER_ACTION = 'USER_ACTION',
  SYSTEM_EVENT = 'SYSTEM_EVENT',
  ERROR = 'ERROR',
  PERFORMANCE = 'PERFORMANCE',
  BUSINESS_EVENT = 'BUSINESS_EVENT',
  GENERATION_REQUEST = 'GENERATION_REQUEST',
  GENERATION_COMPLETED = 'GENERATION_COMPLETED',
  USER_REGISTRATION = 'USER_REGISTRATION',
  PAYMENT_EVENT = 'PAYMENT_EVENT',
  FEATURE_USAGE = 'FEATURE_USAGE'
}

/**
 * Event categories for grouping related events
 */
export enum EventCategory {
  USER_ENGAGEMENT = 'USER_ENGAGEMENT',
  SYSTEM_PERFORMANCE = 'SYSTEM_PERFORMANCE',
  BUSINESS_METRICS = 'BUSINESS_METRICS',
  ERROR_TRACKING = 'ERROR_TRACKING',
  SECURITY = 'SECURITY',
  AI_GENERATION = 'AI_GENERATION',
  BILLING = 'BILLING',
  MARKETING = 'MARKETING',
  PRODUCT_ANALYTICS = 'PRODUCT_ANALYTICS'
}

/**
 * Event processing priority levels
 * NOTE: Maps to core Priority enum (LOW=1, NORMAL=2, HIGH=3, CRITICAL=5)
 * Used for analytics event processing queue prioritization
 */
export enum EventPriority {
  LOW = 'LOW',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

/**
 * Data source types for analytics events
 */
export enum DataSourceType {
  WEB_APP = 'WEB_APP',
  MOBILE_APP = 'MOBILE_APP',
  API = 'API',
  SYSTEM = 'SYSTEM',
  WEBHOOK = 'WEBHOOK',
  BATCH_IMPORT = 'BATCH_IMPORT',
  THIRD_PARTY = 'THIRD_PARTY',
  ADMIN_PANEL = 'ADMIN_PANEL'
}

/**
 * Metrics types for system monitoring
 */
export enum MetricType {
  USAGE = 'USAGE',
  PERFORMANCE = 'PERFORMANCE',
  USER_ACTIVITY = 'USER_ACTIVITY',
  SYSTEM = 'SYSTEM'
}

/**
 * Time aggregation periods for metrics
 */
export enum AggregationPeriod {
  HOUR = 'HOUR',
  DAY = 'DAY',
  WEEK = 'WEEK',
  MONTH = 'MONTH',
  YEAR = 'YEAR'
}

/**
 * Export formats for analytics data
 */
export enum ExportFormat {
  JSON = 'JSON',
  CSV = 'CSV',
  XLSX = 'XLSX',
  PDF = 'PDF'
}
