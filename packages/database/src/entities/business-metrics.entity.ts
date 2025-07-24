/**
 * @fileoverview Business Metrics Entity
 * 
 * Comprehensive business intelligence and KPI tracking with
 * revenue analysis, performance monitoring, and strategic insights.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index
} from 'typeorm';

import {
  MetricCategory,
  BusinessUnit,
  MetricFrequency,
  TrendDirection,
  PerformanceStatus
} from '@imagine-creator/shared';

@Entity('business_metrics')
@Index(['metricName', 'businessUnit', 'reportingPeriod'])
@Index(['category', 'reportingPeriod'])
@Index(['businessUnit', 'reportingPeriod'])
@Index(['reportingPeriod', 'updatedAt'])
export class BusinessMetrics {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  // Metric Identification
  @Column({ name: 'metric_name', type: 'varchar', length: 100 })
  metricName!: string;

  @Column({ name: 'metric_key', type: 'varchar', length: 50 })
  metricKey!: string; // Unique identifier for programmatic access

  @Column({ type: 'enum', enum: MetricCategory })
  category!: MetricCategory;

  @Column({ name: 'business_unit', type: 'enum', enum: BusinessUnit })
  businessUnit!: BusinessUnit;

  @Column({ type: 'text', nullable: true })
  description?: string;

  // Time and Reporting
  @Column({ name: 'reporting_period', type: 'date' })
  reportingPeriod!: Date; // YYYY-MM-DD format

  @Column({ name: 'reporting_frequency', type: 'enum', enum: MetricFrequency })
  reportingFrequency!: MetricFrequency;

  @Column({ name: 'fiscal_quarter', type: 'varchar', length: 6 })
  fiscalQuarter!: string; // Q1-2024 format

  @Column({ name: 'fiscal_year', type: 'int' })
  fiscalYear!: number;

  // Core Metric Values
  @Column({ name: 'current_value', type: 'decimal', precision: 15, scale: 6 })
  currentValue!: number;

  @Column({ name: 'previous_value', type: 'decimal', precision: 15, scale: 6, nullable: true })
  previousValue?: number;

  @Column({ name: 'target_value', type: 'decimal', precision: 15, scale: 6, nullable: true })
  targetValue?: number;

  @Column({ name: 'benchmark_value', type: 'decimal', precision: 15, scale: 6, nullable: true })
  benchmarkValue?: number; // Industry or internal benchmark

  @Column({ name: 'variance_from_target', type: 'decimal', precision: 8, scale: 4, nullable: true })
  varianceFromTarget?: number; // Percentage

  @Column({ name: 'variance_from_previous', type: 'decimal', precision: 8, scale: 4, nullable: true })
  varianceFromPrevious?: number; // Percentage

  // Revenue and Financial Metrics
  @Column({ name: 'revenue_impact', type: 'decimal', precision: 15, scale: 2, default: 0 })
  revenueImpact!: number;

  @Column({ name: 'cost_impact', type: 'decimal', precision: 15, scale: 2, default: 0 })
  costImpact!: number;

  @Column({ name: 'profit_impact', type: 'decimal', precision: 15, scale: 2, default: 0 })
  profitImpact!: number;

  @Column({ name: 'roi', type: 'decimal', precision: 8, scale: 4, nullable: true })
  roi?: number; // Return on Investment

  @Column({ name: 'ltv_impact', type: 'decimal', precision: 15, scale: 2, default: 0 })
  ltvImpact!: number; // Lifetime Value impact

  // Growth and Performance Indicators
  @Column({ name: 'growth_rate', type: 'decimal', precision: 8, scale: 4, nullable: true })
  growthRate?: number;

  @Column({ name: 'compound_growth_rate', type: 'decimal', precision: 8, scale: 4, nullable: true })
  compoundGrowthRate?: number; // CAGR

  @Column({ name: 'trend_direction', type: 'enum', enum: TrendDirection })
  trendDirection!: TrendDirection;

  @Column({ name: 'performance_status', type: 'enum', enum: PerformanceStatus })
  performanceStatus!: PerformanceStatus;

  @Column({ name: 'momentum_score', type: 'decimal', precision: 4, scale: 3, default: 0.5 })
  momentumScore!: number; // 0-1 scale indicating metric momentum

  // Detailed Breakdowns
  @Column({ name: 'segment_breakdown', type: 'jsonb', default: '{}' })
  segmentBreakdown!: {
    [segmentName: string]: {
      value: number;
      percentage: number;
      growth: number;
      target?: number;
    };
  };

  @Column({ name: 'channel_breakdown', type: 'jsonb', default: '{}' })
  channelBreakdown!: {
    [channelName: string]: {
      value: number;
      percentage: number;
      efficiency: number;
      cost: number;
    };
  };

  @Column({ name: 'cohort_analysis', type: 'jsonb', default: '{}' })
  cohortAnalysis!: {
    [cohortPeriod: string]: {
      cohortSize: number;
      value: number;
      retention: number;
      ltv: number;
    };
  };

  // Forecasting and Predictions
  @Column({ name: 'forecast_next_period', type: 'decimal', precision: 15, scale: 6, nullable: true })
  forecastNextPeriod?: number;

  @Column({ name: 'forecast_confidence', type: 'decimal', precision: 4, scale: 3, nullable: true })
  forecastConfidence?: number; // 0-1 scale

  @Column({ name: 'forecast_model', type: 'varchar', length: 50, nullable: true })
  forecastModel?: string;

  @Column({ name: 'seasonal_adjustment', type: 'decimal', precision: 6, scale: 4, default: 1 })
  seasonalAdjustment!: number;

  @Column({ name: 'forecast_range', type: 'jsonb', nullable: true })
  forecastRange?: {
    low: number;
    expected: number;
    high: number;
    confidence_interval: number;
  };

  // User and Customer Metrics
  @Column({ name: 'user_metrics', type: 'jsonb', default: '{}' })
  userMetrics!: {
    newUsers?: number;
    activeUsers?: number;
    churnedUsers?: number;
    retainedUsers?: number;
    averageUsersPerPeriod?: number;
    userGrowthRate?: number;
  };

  @Column({ name: 'customer_acquisition', type: 'jsonb', default: '{}' })
  customerAcquisition!: {
    newCustomers: number;
    acquisitionCost: number;
    costPerCustomer: number;
    conversionRate: number;
    acquisitionChannels: Record<string, {
      customers: number;
      cost: number;
      efficiency: number;
    }>;
  };

  @Column({ name: 'customer_retention', type: 'jsonb', default: '{}' })
  customerRetention!: {
    retentionRate: number;
    churnRate: number;
    averageLifespan: number;
    netRetentionRate: number;
    grossRetentionRate: number;
    cohortRetention: Record<string, number>;
  };

  // Product and Feature Metrics
  @Column({ name: 'product_metrics', type: 'jsonb', default: '{}' })
  productMetrics!: {
    activeFeatures?: number;
    featureAdoptionRate?: number;
    averageFeatureUsage?: number;
    featurePopularity?: Record<string, {
      usage: number;
      adoption: number;
      satisfaction: number;
    }>;
    productSatisfactionScore?: number;
  };

  @Column({ name: 'usage_metrics', type: 'jsonb', default: '{}' })
  usageMetrics!: {
    totalSessions: number;
    averageSessionDuration: number;
    pageViews: number;
    uniquePageViews: number;
    bounceRate: number;
    conversionFunnelMetrics: Record<string, {
      enters: number;
      exits: number;
      conversionRate: number;
    }>;
  };

  // Operational Metrics
  @Column({ name: 'operational_metrics', type: 'jsonb', default: '{}' })
  operationalMetrics!: {
    systemUptime?: number;
    averageResponseTime?: number;
    errorRate?: number;
    throughputRate?: number;
    capacityUtilization?: number;
    efficiency_score?: number;
  };

  @Column({ name: 'quality_metrics', type: 'jsonb', default: '{}' })
  qualityMetrics!: {
    defectRate?: number;
    customerSatisfactionScore?: number;
    netPromoterScore?: number;
    qualityIndex?: number;
    resolutionTime?: number;
    firstCallResolution?: number;
  };

  // Competitive and Market Analysis
  @Column({ name: 'market_metrics', type: 'jsonb', default: '{}' })
  marketMetrics!: {
    marketShare?: number;
    competitivePosition?: number;
    marketGrowthRate?: number;
    penetrationRate?: number;
    brandAwareness?: number;
  };

  @Column({ name: 'competitive_analysis', type: 'jsonb', default: '{}' })
  competitiveAnalysis!: {
    [competitorName: string]: {
      marketShare: number;
      performanceGap: number;
      pricingGap: number;
      featureGap: number;
    };
  };

  // Risk and Compliance Metrics
  @Column({ name: 'risk_metrics', type: 'jsonb', default: '{}' })
  riskMetrics!: {
    riskScore?: number;
    complianceScore?: number;
    securityIncidents?: number;
    dataBreaches?: number;
    auditFindings?: number;
    riskMitigation?: number;
  };

  // Attribution and Data Quality
  @Column({ name: 'data_quality', type: 'jsonb', default: '{}' })
  dataQuality!: {
    completeness: number;
    accuracy: number;
    timeliness: number;
    consistency: number;
    reliability: number;
    dataSourceCount: number;
  };

  @Column({ name: 'attribution', type: 'jsonb', default: '{}' })
  attribution!: {
    calculationMethod: string;
    dataSource: string[];
    lastUpdated: Date;
    contributors: Array<{
      factor: string;
      contribution: number;
      confidence: number;
    }>;
  };

  // Insights and Actions
  @Column({ name: 'insights', type: 'jsonb', default: '[]' })
  insights!: Array<{
    insight: string;
    category: 'opportunity' | 'risk' | 'trend' | 'anomaly';
    priority: 'low' | 'medium' | 'high' | 'critical';
    confidence: number;
    actionable: boolean;
    recommendedActions: string[];
    potentialImpact: number;
  }>;

  @Column({ name: 'alerts', type: 'jsonb', default: '[]' })
  alerts!: Array<{
    alertType: 'threshold' | 'trend' | 'anomaly' | 'target_miss';
    severity: 'info' | 'warning' | 'error' | 'critical';
    message: string;
    triggeredAt: Date;
    acknowledged: boolean;
    actionRequired: boolean;
  }>;

  // Metadata and Configuration
  @Column({ name: 'calculation_method', type: 'text', nullable: true })
  calculationMethod?: string;

  @Column({ name: 'data_sources', type: 'jsonb', default: '[]' })
  dataSources!: string[];

  @Column({ name: 'stakeholders', type: 'jsonb', default: '[]' })
  stakeholders!: Array<{
    name: string;
    role: string;
    department: string;
    accessLevel: 'read' | 'write' | 'admin';
  }>;

  @Column({ name: 'reporting_schedule', type: 'jsonb', default: '{}' })
  reportingSchedule!: {
    frequency: MetricFrequency;
    recipients: string[];
    format: 'dashboard' | 'email' | 'api' | 'report';
    autoGenerate: boolean;
    customSchedule?: string; // Cron expression
  };

  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    tags?: string[];
    priority?: 'low' | 'medium' | 'high' | 'critical';
    visibility?: 'public' | 'internal' | 'confidential';
    retentionPeriod?: number; // days
    complianceRequirements?: string[];
    approvalRequired?: boolean;
    lastReviewed?: Date;
    reviewCycle?: string;
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Business Logic Methods
  calculateVariances(): void {
    if (this.targetValue !== null && this.targetValue !== undefined) {
      this.varianceFromTarget = this.targetValue !== 0 ? 
        ((this.currentValue - this.targetValue) / this.targetValue) * 100 : 0;
    }

    if (this.previousValue !== null && this.previousValue !== undefined) {
      this.varianceFromPrevious = this.previousValue !== 0 ? 
        ((this.currentValue - this.previousValue) / this.previousValue) * 100 : 0;
    }
  }

  updatePerformanceStatus(): void {
    if (!this.targetValue) {
      this.performanceStatus = PerformanceStatus.ON_TRACK;
      return;
    }

    const variance = this.varianceFromTarget || 0;
    
    if (variance >= 10) {
      this.performanceStatus = PerformanceStatus.EXCEEDING;
    } else if (variance >= 0) {
      this.performanceStatus = PerformanceStatus.ON_TRACK;
    } else if (variance >= -10) {
      this.performanceStatus = PerformanceStatus.AT_RISK;
    } else {
      this.performanceStatus = PerformanceStatus.BEHIND;
    }
  }

  updateTrendDirection(): void {
    if (!this.previousValue) {
      this.trendDirection = TrendDirection.STABLE;
      return;
    }

    const change = this.currentValue - this.previousValue;
    const changePercent = Math.abs((change / this.previousValue) * 100);

    if (changePercent < 2) {
      this.trendDirection = TrendDirection.STABLE;
    } else if (change > 0) {
      this.trendDirection = changePercent > 10 ? TrendDirection.STRONGLY_INCREASING : TrendDirection.INCREASING;
    } else {
      this.trendDirection = changePercent > 10 ? TrendDirection.STRONGLY_DECREASING : TrendDirection.DECREASING;
    }
  }

  calculateMomentumScore(): void {
    // Momentum based on trend consistency and acceleration
    let momentum = 0.5; // Neutral start

    // Recent performance component
    if (this.varianceFromTarget) {
      momentum += Math.min(0.3, Math.max(-0.3, this.varianceFromTarget / 100));
    }

    // Trend component
    switch (this.trendDirection) {
      case TrendDirection.STRONGLY_INCREASING:
        momentum += 0.3;
        break;
      case TrendDirection.INCREASING:
        momentum += 0.15;
        break;
      case TrendDirection.DECREASING:
        momentum -= 0.15;
        break;
      case TrendDirection.STRONGLY_DECREASING:
        momentum -= 0.3;
        break;
    }

    // Growth rate component
    if (this.growthRate) {
      momentum += Math.min(0.2, Math.max(-0.2, this.growthRate / 50));
    }

    this.momentumScore = Math.max(0, Math.min(1, momentum));
  }

  addInsight(
    insight: string,
    category: 'opportunity' | 'risk' | 'trend' | 'anomaly',
    priority: 'low' | 'medium' | 'high' | 'critical',
    confidence: number,
    actionable: boolean,
    recommendedActions: string[],
    potentialImpact: number
  ): void {
    this.insights.push({
      insight,
      category,
      priority,
      confidence,
      actionable,
      recommendedActions,
      potentialImpact
    });

    // Keep only most recent 10 insights
    if (this.insights.length > 10) {
      this.insights = this.insights.slice(-10);
    }
  }

  triggerAlert(
    alertType: 'threshold' | 'trend' | 'anomaly' | 'target_miss',
    severity: 'info' | 'warning' | 'error' | 'critical',
    message: string,
    actionRequired: boolean = false
  ): void {
    this.alerts.push({
      alertType,
      severity,
      message,
      triggeredAt: new Date(),
      acknowledged: false,
      actionRequired
    });

    // Keep only most recent 20 alerts
    if (this.alerts.length > 20) {
      this.alerts = this.alerts.slice(-20);
    }
  }

  calculateDataQualityScore(): void {
    const { completeness, accuracy, timeliness, consistency, reliability } = this.dataQuality;
    
    // Weighted average of quality dimensions
    const qualityScore = (
      (completeness || 0) * 0.25 +
      (accuracy || 0) * 0.25 +
      (timeliness || 0) * 0.2 +
      (consistency || 0) * 0.15 +
      (reliability || 0) * 0.15
    );

    this.dataQuality.completeness = completeness;
    this.dataQuality.accuracy = accuracy;
    this.dataQuality.timeliness = timeliness;
    this.dataQuality.consistency = consistency;
    this.dataQuality.reliability = reliability;
  }

  getMetricSummary(): {
    basic: {
      name: string;
      category: MetricCategory;
      unit: BusinessUnit;
      period: Date;
    };
    performance: {
      current: number;
      target: number | null;
      variance: number | null;
      status: PerformanceStatus;
      trend: TrendDirection;
    };
    financial: {
      revenueImpact: number;
      costImpact: number;
      roi: number | null;
      profitImpact: number;
    };
    insights: {
      alertCount: number;
      highPriorityInsights: number;
      momentum: number;
      forecast: number | null;
    };
  } {
    const highPriorityInsights = this.insights.filter(i => 
      i.priority === 'high' || i.priority === 'critical'
    ).length;

    return {
      basic: {
        name: this.metricName,
        category: this.category,
        unit: this.businessUnit,
        period: this.reportingPeriod
      },
      performance: {
        current: this.currentValue,
        target: this.targetValue,
        variance: this.varianceFromTarget,
        status: this.performanceStatus,
        trend: this.trendDirection
      },
      financial: {
        revenueImpact: this.revenueImpact,
        costImpact: this.costImpact,
        roi: this.roi,
        profitImpact: this.profitImpact
      },
      insights: {
        alertCount: this.alerts.filter(a => !a.acknowledged).length,
        highPriorityInsights,
        momentum: this.momentumScore,
        forecast: this.forecastNextPeriod
      }
    };
  }

  isPerformingWell(): boolean {
    return this.performanceStatus === PerformanceStatus.ON_TRACK ||
           this.performanceStatus === PerformanceStatus.EXCEEDING;
  }

  needsAttention(): boolean {
    const hasHighPriorityAlerts = this.alerts.some(a => 
      !a.acknowledged && (a.severity === 'error' || a.severity === 'critical')
    );

    const isBehind = this.performanceStatus === PerformanceStatus.BEHIND ||
                    this.performanceStatus === PerformanceStatus.AT_RISK;

    const hasNegativeTrend = this.trendDirection === TrendDirection.DECREASING ||
                            this.trendDirection === TrendDirection.STRONGLY_DECREASING;

    return hasHighPriorityAlerts || isBehind || (hasNegativeTrend && this.momentumScore < 0.3);
  }

  recalculateAllMetrics(): void {
    this.calculateVariances();
    this.updatePerformanceStatus();
    this.updateTrendDirection();
    this.calculateMomentumScore();
    this.calculateDataQualityScore();
  }
}