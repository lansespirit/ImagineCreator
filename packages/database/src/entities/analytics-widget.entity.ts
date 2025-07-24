/**
 * @fileoverview Analytics Widget Entity
 * 
 * Individual dashboard widgets with comprehensive configuration,
 * data binding, visualization options, and interaction capabilities.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index
} from 'typeorm';

import {
  WidgetType,
  WidgetStatus,
  AggregationType,
  ChartType,
  DataUpdateMode
} from '@imagine-creator/shared';

import { AnalyticsDashboard } from './analytics-dashboard.entity';

@Entity('analytics_widgets')
@Index(['dashboardId', 'position'])
@Index(['type', 'status'])
@Index(['updatedAt', 'status'])
export class AnalyticsWidget {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'dashboard_id', type: 'uuid' })
  dashboardId!: string;

  // Basic Configuration
  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'enum', enum: WidgetType })
  type!: WidgetType;

  @Column({ name: 'chart_type', type: 'enum', enum: ChartType, nullable: true })
  chartType?: ChartType;

  @Column({ type: 'enum', enum: WidgetStatus, default: WidgetStatus.ACTIVE })
  status!: WidgetStatus;

  // Layout and Positioning
  @Column({ type: 'jsonb' })
  position!: {
    x: number;
    y: number;
    w: number;
    h: number;
    minW?: number;
    minH?: number;
    maxW?: number;
    maxH?: number;
    static?: boolean;
    isDraggable?: boolean;
    isResizable?: boolean;
  };

  @Column({ name: 'display_order', type: 'int', default: 0 })
  displayOrder!: number;

  @Column({ name: 'is_visible', type: 'boolean', default: true })
  isVisible!: boolean;

  // Data Configuration
  @Column({ name: 'data_source_config', type: 'jsonb' })
  dataSourceConfig!: {
    source: string;
    query: string;
    filters: Array<{
      field: string;
      operator: string;
      value: any;
      condition?: 'AND' | 'OR';
    }>;
    groupBy?: string[];
    orderBy?: Array<{
      field: string;
      direction: 'ASC' | 'DESC';
    }>;
    limit?: number;
    offset?: number;
  };

  @Column({ name: 'aggregation_config', type: 'jsonb', default: '{}' })
  aggregationConfig!: {
    type: AggregationType;
    field: string;
    buckets?: number;
    interval?: string;
    customExpression?: string;
    includeTotals?: boolean;
    includePercentages?: boolean;
  };

  @Column({ name: 'time_range_config', type: 'jsonb', default: '{}' })
  timeRangeConfig!: {
    type: 'relative' | 'absolute' | 'rolling';
    start?: Date;
    end?: Date;
    relativePeriod?: string; // '7d', '30d', '1h', etc.
    rollingWindow?: number;
    rollingUnit?: 'minutes' | 'hours' | 'days' | 'weeks';
    timezone?: string;
    compareWith?: {
      enabled: boolean;
      period: 'previous_period' | 'previous_year' | 'custom';
      customStart?: Date;
      customEnd?: Date;
    };
  };

  // Visualization Configuration
  @Column({ name: 'visualization_config', type: 'jsonb', default: '{}' })
  visualizationConfig!: {
    colors?: {
      primary: string;
      secondary: string;
      palette: string[];
      useGradients?: boolean;
    };
    axes?: {
      x: {
        label?: string;
        format?: string;
        scale?: 'linear' | 'log' | 'time';
        min?: number;
        max?: number;
      };
      y: {
        label?: string;
        format?: string;
        scale?: 'linear' | 'log';
        min?: number;
        max?: number;
      };
    };
    legend?: {
      show: boolean;
      position: 'top' | 'bottom' | 'left' | 'right';
      align: 'start' | 'center' | 'end';
    };
    tooltips?: {
      enabled: boolean;
      format?: string;
      includeTotal?: boolean;
      includePercentage?: boolean;
    };
    annotations?: Array<{
      type: 'line' | 'area' | 'point' | 'text';
      value: any;
      label: string;
      color: string;
    }>;
  };

  @Column({ name: 'display_options', type: 'jsonb', default: '{}' })
  displayOptions!: {
    showTitle?: boolean;
    showDescription?: boolean;
    showBorder?: boolean;
    showHeader?: boolean;
    showFooter?: boolean;
    showExportButton?: boolean;
    showRefreshButton?: boolean;
    showFullScreenButton?: boolean;
    customCss?: string;
    theme?: string;
    fontSize?: string;
    padding?: string;
    margin?: string;
  };

  // Data Management
  @Column({ name: 'cached_data', type: 'jsonb', nullable: true })
  cachedData?: {
    data: any[];
    metadata: {
      totalRows: number;
      columns: Array<{
        name: string;
        type: string;
        format?: string;
      }>;
      lastUpdated: Date;
      queryExecutionTime: number;
    };
    expiresAt: Date;
  };

  @Column({ name: 'data_update_mode', type: 'enum', enum: DataUpdateMode, default: DataUpdateMode.AUTO })
  dataUpdateMode!: DataUpdateMode;

  @Column({ name: 'refresh_interval_seconds', type: 'int', nullable: true })
  refreshIntervalSeconds?: number;

  @Column({ name: 'last_data_fetch', type: 'timestamp', nullable: true })
  lastDataFetch?: Date;

  @Column({ name: 'data_fetch_in_progress', type: 'boolean', default: false })
  dataFetchInProgress!: boolean;

  // Performance and Quality
  @Column({ name: 'performance_metrics', type: 'jsonb', default: '{}' })
  performanceMetrics!: {
    avgLoadTime?: number;
    avgQueryTime?: number;
    errorRate?: number;
    cacheHitRate?: number;
    dataSize?: number;
    renderTime?: number;
  };

  @Column({ name: 'data_quality_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  dataQualityScore?: number;

  @Column({ name: 'error_count', type: 'int', default: 0 })
  errorCount!: number;

  @Column({ name: 'last_error', type: 'jsonb', nullable: true })
  lastError?: {
    timestamp: Date;
    message: string;
    type: string;
    query?: string;
    stackTrace?: string;
  };

  // Interactivity
  @Column({ name: 'interactive_config', type: 'jsonb', default: '{}' })
  interactiveConfig!: {
    clickable?: boolean;
    drillDown?: {
      enabled: boolean;
      targetDashboard?: string;
      targetWidget?: string;
      passingFilters?: string[];
    };
    crossFiltering?: {
      enabled: boolean;
      broadcastFilters?: string[];
      listenToFilters?: string[];
    };
    brushing?: {
      enabled: boolean;
      axis: 'x' | 'y' | 'both';
    };
    zoom?: {
      enabled: boolean;
      resetButton?: boolean;
    };
  };

  @Column({ name: 'alert_config', type: 'jsonb', default: '{}' })
  alertConfig!: {
    enabled: boolean;
    thresholds?: Array<{
      value: number;
      operator: 'gt' | 'lt' | 'eq' | 'gte' | 'lte';
      color: string;
      message: string;
      severity: 'low' | 'medium' | 'high' | 'critical';
    }>;
    trendAlert?: {
      enabled: boolean;
      direction: 'increasing' | 'decreasing' | 'both';
      sensitivity: number;
      minDataPoints: number;
    };
  };

  // Access and Security
  @Column({ name: 'access_control', type: 'jsonb', default: '{}' })
  accessControl!: {
    requiresPermission?: string;
    allowedRoles?: string[];
    allowedUsers?: string[];
    dataFiltering?: {
      userBasedFilters: boolean;
      roleBasedFilters: boolean;
      customFilters: Record<string, any>;
    };
  };

  // Metadata
  @Column({ name: 'created_by', type: 'varchar', length: 100 })
  createdBy!: string;

  @Column({ name: 'modified_by', type: 'varchar', length: 100, nullable: true })
  modifiedBy?: string;

  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    tags?: string[];
    category?: string;
    businessOwner?: string;
    technicalOwner?: string;
    documentation?: string;
    dependencies?: string[];
    version?: string;
    changelog?: Array<{
      version: string;
      date: Date;
      changes: string[];
      author: string;
    }>;
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @ManyToOne(() => AnalyticsDashboard, dashboard => dashboard.widgets, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'dashboard_id' })
  dashboard!: AnalyticsDashboard;

  // Business Logic Methods
  needsDataRefresh(): boolean {
    if (this.dataUpdateMode === DataUpdateMode.MANUAL) {
      return false;
    }

    if (!this.lastDataFetch) {
      return true;
    }

    if (!this.refreshIntervalSeconds) {
      return false;
    }

    const timeSinceLastFetch = Date.now() - this.lastDataFetch.getTime();
    const refreshIntervalMs = this.refreshIntervalSeconds * 1000;

    return timeSinceLastFetch >= refreshIntervalMs;
  }

  isDataExpired(): boolean {
    if (!this.cachedData || !this.cachedData.expiresAt) {
      return true;
    }

    return new Date() > this.cachedData.expiresAt;
  }

  startDataFetch(): void {
    this.dataFetchInProgress = true;
    this.lastDataFetch = new Date();
  }

  completeDataFetch(data: any[], metadata: {
    totalRows: number;
    columns: Array<{ name: string; type: string; format?: string }>;
    queryExecutionTime: number;
  }, cacheTtlSeconds: number = 300): void {
    this.cachedData = {
      data,
      metadata: {
        ...metadata,
        lastUpdated: new Date()
      },
      expiresAt: new Date(Date.now() + (cacheTtlSeconds * 1000))
    };

    this.dataFetchInProgress = false;
    this.updatePerformanceMetrics(metadata.queryExecutionTime);
    this.calculateDataQualityScore();
  }

  failDataFetch(error: string, errorType: string = 'query_error'): void {
    this.dataFetchInProgress = false;
    this.errorCount++;
    
    this.lastError = {
      timestamp: new Date(),
      message: error,
      type: errorType,
      query: this.dataSourceConfig.query
    };

    this.updatePerformanceMetrics(0, true);
  }

  private updatePerformanceMetrics(queryTime: number, isError: boolean = false): void {
    if (!this.performanceMetrics.avgQueryTime) {
      this.performanceMetrics.avgQueryTime = queryTime;
    } else {
      // Simple moving average
      this.performanceMetrics.avgQueryTime = 
        (this.performanceMetrics.avgQueryTime * 0.9) + (queryTime * 0.1);
    }

    // Update error rate
    const totalRequests = this.errorCount + this.getSuccessCount();
    this.performanceMetrics.errorRate = totalRequests > 0 ? 
      (this.errorCount / totalRequests) * 100 : 0;

    // Update cache hit rate (simplified)
    if (this.cachedData && !this.isDataExpired()) {
      this.performanceMetrics.cacheHitRate = 
        (this.performanceMetrics.cacheHitRate || 0) * 0.9 + 0.1;
    } else {
      this.performanceMetrics.cacheHitRate = 
        (this.performanceMetrics.cacheHitRate || 0) * 0.9;
    }
  }

  private getSuccessCount(): number {
    // This would typically be tracked separately
    // For now, estimate based on data fetch history
    return Math.max(0, (this.lastDataFetch ? 10 : 0) - this.errorCount);
  }

  private calculateDataQualityScore(): void {
    if (!this.cachedData) {
      this.dataQualityScore = 0;
      return;
    }

    let score = 1.0;
    const data = this.cachedData.data;

    // Check for null/empty values
    const totalCells = data.length * this.cachedData.metadata.columns.length;
    let nullCells = 0;
    
    data.forEach(row => {
      Object.values(row).forEach(value => {
        if (value === null || value === undefined || value === '') {
          nullCells++;
        }
      });
    });

    const nullRate = totalCells > 0 ? nullCells / totalCells : 0;
    score -= nullRate * 0.3;

    // Check data freshness
    const dataAge = Date.now() - this.cachedData.metadata.lastUpdated.getTime();
    const hoursOld = dataAge / (1000 * 60 * 60);
    
    if (hoursOld > 24) {
      score -= 0.2;
    } else if (hoursOld > 1) {
      score -= 0.1;
    }

    // Check for data variety (not all same values)
    if (data.length > 1) {
      const firstRow = JSON.stringify(data[0]);
      const allSame = data.every(row => JSON.stringify(row) === firstRow);
      if (allSame) {
        score -= 0.2;
      }
    }

    this.dataQualityScore = Math.max(0, Math.min(1, score));
  }

  applyFilter(field: string, operator: string, value: any): void {
    const existingFilterIndex = this.dataSourceConfig.filters.findIndex(f => f.field === field);
    
    const newFilter = { field, operator, value };
    
    if (existingFilterIndex >= 0) {
      this.dataSourceConfig.filters[existingFilterIndex] = newFilter;
    } else {
      this.dataSourceConfig.filters.push(newFilter);
    }

    // Clear cached data since filters changed
    this.cachedData = undefined;
  }

  removeFilter(field: string): void {
    this.dataSourceConfig.filters = this.dataSourceConfig.filters.filter(f => f.field !== field);
    this.cachedData = undefined;
  }

  updatePosition(x: number, y: number, w: number, h: number): void {
    this.position = {
      ...this.position,
      x, y, w, h
    };
  }

  clone(newTitle: string): Partial<AnalyticsWidget> {
    return {
      title: newTitle,
      description: `Clone of ${this.title}`,
      type: this.type,
      chartType: this.chartType,
      position: {
        ...this.position,
        x: this.position.x + 1,
        y: this.position.y + 1
      },
      dataSourceConfig: { ...this.dataSourceConfig },
      aggregationConfig: { ...this.aggregationConfig },
      timeRangeConfig: { ...this.timeRangeConfig },
      visualizationConfig: { ...this.visualizationConfig },
      displayOptions: { ...this.displayOptions },
      interactiveConfig: { ...this.interactiveConfig },
      alertConfig: { ...this.alertConfig },
      createdBy: this.createdBy,
      metadata: {
        ...this.metadata,
        source_widget_id: this.id
      }
    };
  }

  exportConfiguration(): Record<string, any> {
    return {
      title: this.title,
      description: this.description,
      type: this.type,
      chartType: this.chartType,
      dataSourceConfig: this.dataSourceConfig,
      aggregationConfig: this.aggregationConfig,
      timeRangeConfig: this.timeRangeConfig,
      visualizationConfig: this.visualizationConfig,
      displayOptions: this.displayOptions,
      interactiveConfig: this.interactiveConfig,
      alertConfig: this.alertConfig,
      metadata: this.metadata,
      exportedAt: new Date()
    };
  }

  getWidgetSummary(): {
    id: string;
    title: string;
    type: WidgetType;
    status: WidgetStatus;
    position: typeof this.position;
    dataQuality?: number;
    errorCount: number;
    lastUpdated?: Date;
    performance: {
      avgQueryTime?: number;
      errorRate?: number;
      cacheHitRate?: number;
    };
  } {
    return {
      id: this.id,
      title: this.title,
      type: this.type,
      status: this.status,
      position: this.position,
      dataQuality: this.dataQualityScore,
      errorCount: this.errorCount,
      lastUpdated: this.lastDataFetch,
      performance: {
        avgQueryTime: this.performanceMetrics.avgQueryTime,
        errorRate: this.performanceMetrics.errorRate,
        cacheHitRate: this.performanceMetrics.cacheHitRate
      }
    };
  }

  isHealthy(): boolean {
    const hasLowErrorRate = (this.performanceMetrics.errorRate || 0) < 10;
    const hasGoodDataQuality = (this.dataQualityScore || 0) > 0.7;
    const isActive = this.status === WidgetStatus.ACTIVE;
    const hasRecentData = this.lastDataFetch && 
      (Date.now() - this.lastDataFetch.getTime()) < (24 * 60 * 60 * 1000);

    return hasLowErrorRate && hasGoodDataQuality && isActive && hasRecentData;
  }

  needsAttention(): boolean {
    const hasHighErrorRate = (this.performanceMetrics.errorRate || 0) > 25;
    const hasPoorDataQuality = (this.dataQualityScore || 1) < 0.4;
    const hasRecentErrors = this.lastError && 
      (Date.now() - this.lastError.timestamp.getTime()) < (60 * 60 * 1000);
    const isStale = !this.lastDataFetch || 
      (Date.now() - this.lastDataFetch.getTime()) > (7 * 24 * 60 * 60 * 1000);

    return hasHighErrorRate || hasPoorDataQuality || hasRecentErrors || isStale;
  }

  generateDataSample(sampleSize: number = 10): any[] {
    if (!this.cachedData || !this.cachedData.data) {
      return [];
    }

    const data = this.cachedData.data;
    if (data.length <= sampleSize) {
      return data;
    }

    // Return evenly distributed sample
    const step = Math.floor(data.length / sampleSize);
    const sample: any[] = [];
    
    for (let i = 0; i < sampleSize; i++) {
      const index = i * step;
      if (index < data.length) {
        sample.push(data[index]);
      }
    }

    return sample;
  }

  validateConfiguration(): { isValid: boolean; errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate data source configuration
    if (!this.dataSourceConfig.source) {
      errors.push('Data source is required');
    }

    if (!this.dataSourceConfig.query) {
      errors.push('Query is required');
    }

    // Validate chart type compatibility
    if (this.type === WidgetType.CHART && !this.chartType) {
      errors.push('Chart type is required for chart widgets');
    }

    // Validate position
    if (this.position.w <= 0 || this.position.h <= 0) {
      errors.push('Widget dimensions must be positive');
    }

    // Validate aggregation
    if (this.aggregationConfig.type && !this.aggregationConfig.field) {
      errors.push('Aggregation field is required when aggregation type is set');
    }

    // Validate time range
    if (this.timeRangeConfig.type === 'absolute' && 
        (!this.timeRangeConfig.start || !this.timeRangeConfig.end)) {
      errors.push('Start and end dates are required for absolute time range');
    }

    // Performance warnings
    if ((this.performanceMetrics.avgQueryTime || 0) > 30000) {
      warnings.push('Average query time is over 30 seconds');
    }

    if ((this.performanceMetrics.errorRate || 0) > 5) {
      warnings.push('Error rate is above 5%');
    }

    if (this.cachedData && this.cachedData.data.length > 10000) {
      warnings.push('Large dataset may impact performance');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }
}