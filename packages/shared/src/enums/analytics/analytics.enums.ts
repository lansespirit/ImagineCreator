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
  FEATURE_USAGE = 'FEATURE_USAGE',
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
  PRODUCT_ANALYTICS = 'PRODUCT_ANALYTICS',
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
  CRITICAL = 'CRITICAL',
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
  ADMIN_PANEL = 'ADMIN_PANEL',
}

/**
 * Metrics types for system monitoring
 */
export enum MetricType {
  USAGE = 'USAGE',
  PERFORMANCE = 'PERFORMANCE',
  USER_ACTIVITY = 'USER_ACTIVITY',
  SYSTEM = 'SYSTEM',
}

/**
 * Time aggregation periods for metrics
 */
export enum AggregationPeriod {
  HOUR = 'HOUR',
  DAY = 'DAY',
  WEEK = 'WEEK',
  MONTH = 'MONTH',
  YEAR = 'YEAR',
}

/**
 * Export formats for analytics data
 */
export enum ExportFormat {
  JSON = 'JSON',
  CSV = 'CSV',
  XLSX = 'XLSX',
  PDF = 'PDF',
}

/**
 * Widget types for analytics dashboards
 */
export enum WidgetType {
  CHART = 'CHART',
  TABLE = 'TABLE',
  KPI = 'KPI',
  TEXT = 'TEXT',
  MAP = 'MAP',
  GAUGE = 'GAUGE',
  HEAT_MAP = 'HEAT_MAP',
  FUNNEL = 'FUNNEL',
  PROGRESS = 'PROGRESS',
  METRIC_CARD = 'METRIC_CARD',
}

/**
 * Widget status for analytics widgets
 */
export enum WidgetStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  LOADING = 'LOADING',
  ERROR = 'ERROR',
  DISABLED = 'DISABLED',
  DRAFT = 'DRAFT',
}

/**
 * Chart types for visualization widgets
 */
export enum ChartType {
  LINE = 'LINE',
  BAR = 'BAR',
  PIE = 'PIE',
  DONUT = 'DONUT',
  AREA = 'AREA',
  SCATTER = 'SCATTER',
  HISTOGRAM = 'HISTOGRAM',
  BOX_PLOT = 'BOX_PLOT',
  BUBBLE = 'BUBBLE',
  TREEMAP = 'TREEMAP',
  CANDLESTICK = 'CANDLESTICK',
  RADAR = 'RADAR',
}

/**
 * Data update modes for widgets
 */
export enum DataUpdateMode {
  AUTO = 'AUTO',
  MANUAL = 'MANUAL',
  SCHEDULED = 'SCHEDULED',
  REAL_TIME = 'REAL_TIME',
  ON_DEMAND = 'ON_DEMAND',
}

/**
 * Dashboard types for analytics dashboards
 */
export enum DashboardType {
  PERSONAL = 'PERSONAL',
  SHARED = 'SHARED',
  PUBLIC = 'PUBLIC',
  TEMPLATE = 'TEMPLATE',
  SYSTEM = 'SYSTEM',
  EMBEDDED = 'EMBEDDED',
}

/**
 * Dashboard status for analytics dashboards
 */
export enum DashboardStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  DRAFT = 'DRAFT',
  ARCHIVED = 'ARCHIVED',
  PUBLISHED = 'PUBLISHED',
  UNDER_REVIEW = 'UNDER_REVIEW',
}

/**
 * Visibility levels for dashboards
 */
export enum VisibilityLevel {
  PRIVATE = 'PRIVATE',
  ORGANIZATION = 'ORGANIZATION',
  PUBLIC = 'PUBLIC',
  RESTRICTED = 'RESTRICTED',
  TEAM = 'TEAM',
}

/**
 * Refresh intervals for data updates
 */
export enum RefreshInterval {
  NEVER = 'NEVER',
  REAL_TIME = 'REAL_TIME',
  EVERY_MINUTE = 'EVERY_MINUTE',
  EVERY_5_MINUTES = 'EVERY_5_MINUTES',
  EVERY_15_MINUTES = 'EVERY_15_MINUTES',
  EVERY_30_MINUTES = 'EVERY_30_MINUTES',
  EVERY_HOUR = 'EVERY_HOUR',
  EVERY_6_HOURS = 'EVERY_6_HOURS',
  EVERY_12_HOURS = 'EVERY_12_HOURS',
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
}

/**
 * Aggregation types for analytics calculations
 */
export enum AggregationType {
  SUM = 'SUM',
  COUNT = 'COUNT',
  AVERAGE = 'AVERAGE',
  MIN = 'MIN',
  MAX = 'MAX',
  MEDIAN = 'MEDIAN',
  PERCENTILE = 'PERCENTILE',
  DISTINCT_COUNT = 'DISTINCT_COUNT',
  STANDARD_DEVIATION = 'STANDARD_DEVIATION',
  VARIANCE = 'VARIANCE',
}

/**
 * Metric categories for business intelligence
 */
export enum MetricCategory {
  REVENUE = 'REVENUE',
  USER_ENGAGEMENT = 'USER_ENGAGEMENT',
  SYSTEM_PERFORMANCE = 'SYSTEM_PERFORMANCE',
  OPERATIONAL = 'OPERATIONAL',
  MARKETING = 'MARKETING',
  PRODUCT = 'PRODUCT',
  CUSTOMER_SUCCESS = 'CUSTOMER_SUCCESS',
  SECURITY = 'SECURITY',
  COMPLIANCE = 'COMPLIANCE',
}

/**
 * Business units for organizational metrics
 */
export enum BusinessUnit {
  ENGINEERING = 'ENGINEERING',
  PRODUCT = 'PRODUCT',
  MARKETING = 'MARKETING',
  SALES = 'SALES',
  CUSTOMER_SUCCESS = 'CUSTOMER_SUCCESS',
  OPERATIONS = 'OPERATIONS',
  FINANCE = 'FINANCE',
  SECURITY = 'SECURITY',
  EXECUTIVE = 'EXECUTIVE',
}

/**
 * Metric collection and reporting frequency
 */
export enum MetricFrequency {
  REAL_TIME = 'REAL_TIME',
  EVERY_MINUTE = 'EVERY_MINUTE',
  EVERY_5_MINUTES = 'EVERY_5_MINUTES',
  EVERY_15_MINUTES = 'EVERY_15_MINUTES',
  HOURLY = 'HOURLY',
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  QUARTERLY = 'QUARTERLY',
  ANNUALLY = 'ANNUALLY',
}

/**
 * Trend direction for metric analysis
 */
export enum TrendDirection {
  UP = 'UP',
  DOWN = 'DOWN',
  STABLE = 'STABLE',
  VOLATILE = 'VOLATILE',
  UNKNOWN = 'UNKNOWN',
}

/**
 * Performance status for metrics evaluation
 */
export enum PerformanceStatus {
  EXCELLENT = 'EXCELLENT',
  GOOD = 'GOOD',
  SATISFACTORY = 'SATISFACTORY',
  NEEDS_IMPROVEMENT = 'NEEDS_IMPROVEMENT',
  CRITICAL = 'CRITICAL',
  UNKNOWN = 'UNKNOWN',
}
