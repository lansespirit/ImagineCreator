/**
 * @fileoverview Analytics system interfaces and types
 *
 * Data transfer objects and interfaces for analytics and metrics system
 *
 * @version 1.0.0
 * @domain Analytics
 */

import { MetricType } from '../../common/enums/analytics/analytics.enums';

/**
 * Base metrics data structure
 */
export interface MetricsData {
  action: string;
  value: number;
  metadata?: Record<string, any>;
  timestamp: Date;
}

/**
 * Metric update request
 */
export interface MetricUpdate {
  type: MetricType;
  category: string;
  action: string;
  value: number;
  timestamp: Date;
}

/**
 * Aggregated metrics summary
 */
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

/**
 * Metrics filtering options
 */
export interface MetricsFilter {
  startDate?: Date;
  endDate?: Date;
  userId?: string;
  type?: MetricType;
  category?: string;
  action?: string;
}

/**
 * Metrics query configuration
 */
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

/**
 * Usage-specific metric data
 */
export interface UsageMetric extends MetricsData {
  type: MetricType.USAGE;
  resource: string;
  consumption: number;
  quota?: number;
}

/**
 * Performance-specific metric data
 */
export interface PerformanceMetric extends MetricsData {
  type: MetricType.PERFORMANCE;
  operation: string;
  duration: number;
  success: boolean;
  errorCode?: string;
}

/**
 * User activity metric data
 */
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

/**
 * System performance metric data
 */
export interface SystemMetric extends MetricsData {
  type: MetricType.SYSTEM;
  component: string;
  healthStatus: string;
  memoryUsage?: number;
  cpuUsage?: number;
  diskUsage?: number;
  networkLatency?: number;
}
