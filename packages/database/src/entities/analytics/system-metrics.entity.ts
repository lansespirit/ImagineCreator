/**
 * @fileoverview System Metrics Entity
 *
 * Comprehensive system performance, infrastructure monitoring,
 * and technical health tracking with real-time alerting.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

import {
  SystemComponent,
  MetricType,
  AlertSeverity,
  HealthStatus,
  PerformanceGrade,
} from '@imagine-creator/shared';

@Entity('system_metrics')
@Index(['component', 'metricType', 'timestamp'])
@Index(['healthStatus', 'component'])
@Index(['alertSeverity', 'resolved'])
@Index(['timestamp', 'component'])
export class SystemMetrics {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  // System Identification
  @Column({ type: 'enum', enum: SystemComponent })
  component!: SystemComponent;

  @Column({ name: 'service_name', type: 'varchar', length: 100 })
  serviceName!: string;

  @Column({ name: 'service_version', type: 'varchar', length: 20, nullable: true })
  serviceVersion?: string;

  @Column({ name: 'instance_id', type: 'varchar', length: 100, nullable: true })
  instanceId?: string;

  @Column({ name: 'environment', type: 'varchar', length: 50 })
  environment!: string; // production, staging, development

  @Column({ name: 'region', type: 'varchar', length: 50, nullable: true })
  region?: string;

  // Metric Classification
  @Column({ name: 'metric_type', type: 'enum', enum: MetricType })
  metricType!: MetricType;

  @Column({ name: 'metric_name', type: 'varchar', length: 100 })
  metricName!: string;

  @Column({ name: 'metric_unit', type: 'varchar', length: 20, nullable: true })
  metricUnit?: string; // bytes, seconds, percentage, count, etc.

  @Column({ type: 'timestamp' })
  timestamp!: Date;

  // Core Performance Metrics
  @Column({ name: 'cpu_usage_percent', type: 'decimal', precision: 5, scale: 2, nullable: true })
  cpuUsagePercent?: number;

  @Column({ name: 'memory_usage_bytes', type: 'bigint', nullable: true })
  memoryUsageBytes?: number;

  @Column({ name: 'memory_usage_percent', type: 'decimal', precision: 5, scale: 2, nullable: true })
  memoryUsagePercent?: number;

  @Column({ name: 'disk_usage_bytes', type: 'bigint', nullable: true })
  diskUsageBytes?: number;

  @Column({ name: 'disk_usage_percent', type: 'decimal', precision: 5, scale: 2, nullable: true })
  diskUsagePercent?: number;

  @Column({ name: 'network_in_bytes', type: 'bigint', nullable: true })
  networkInBytes?: number;

  @Column({ name: 'network_out_bytes', type: 'bigint', nullable: true })
  networkOutBytes?: number;

  // Application Performance Metrics
  @Column({ name: 'response_time_ms', type: 'decimal', precision: 10, scale: 3, nullable: true })
  responseTimeMs?: number;

  @Column({ name: 'throughput_rps', type: 'decimal', precision: 10, scale: 3, nullable: true })
  throughputRps?: number; // Requests per second

  @Column({ name: 'error_rate_percent', type: 'decimal', precision: 5, scale: 2, nullable: true })
  errorRatePercent?: number;

  @Column({ name: 'availability_percent', type: 'decimal', precision: 5, scale: 4, nullable: true })
  availabilityPercent?: number;

  @Column({ name: 'uptime_seconds', type: 'bigint', nullable: true })
  uptimeSeconds?: number;

  @Column({ name: 'downtime_seconds', type: 'bigint', nullable: true })
  downtimeSeconds?: number;

  // Database Performance Metrics
  @Column({ name: 'db_connections_active', type: 'int', nullable: true })
  dbConnectionsActive?: number;

  @Column({ name: 'db_connections_max', type: 'int', nullable: true })
  dbConnectionsMax?: number;

  @Column({
    name: 'db_query_time_avg_ms',
    type: 'decimal',
    precision: 10,
    scale: 3,
    nullable: true,
  })
  dbQueryTimeAvgMs?: number;

  @Column({ name: 'db_query_count', type: 'bigint', nullable: true })
  dbQueryCount?: number;

  @Column({ name: 'db_slow_queries', type: 'int', nullable: true })
  dbSlowQueries?: number;

  @Column({ name: 'db_deadlocks', type: 'int', nullable: true })
  dbDeadlocks?: number;

  // Cache and Storage Metrics
  @Column({
    name: 'cache_hit_rate_percent',
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
  })
  cacheHitRatePercent?: number;

  @Column({ name: 'cache_memory_usage_bytes', type: 'bigint', nullable: true })
  cacheMemoryUsageBytes?: number;

  @Column({ name: 'cache_evictions', type: 'bigint', nullable: true })
  cacheEvictions?: number;

  @Column({ name: 'storage_iops', type: 'decimal', precision: 10, scale: 2, nullable: true })
  storageIops?: number; // Input/Output operations per second

  @Column({ name: 'storage_latency_ms', type: 'decimal', precision: 8, scale: 3, nullable: true })
  storageLatencyMs?: number;

  // Queue and Message Processing
  @Column({ name: 'queue_size', type: 'int', nullable: true })
  queueSize?: number;

  @Column({
    name: 'queue_processing_rate',
    type: 'decimal',
    precision: 10,
    scale: 3,
    nullable: true,
  })
  queueProcessingRate?: number; // Messages per second

  @Column({ name: 'message_lag_ms', type: 'decimal', precision: 10, scale: 3, nullable: true })
  messageLagMs?: number;

  @Column({ name: 'failed_messages', type: 'int', nullable: true })
  failedMessages?: number;

  // Security and Compliance Metrics
  @Column({ name: 'security_events', type: 'int', nullable: true })
  securityEvents?: number;

  @Column({ name: 'failed_auth_attempts', type: 'int', nullable: true })
  failedAuthAttempts?: number;

  @Column({ name: 'ssl_cert_expiry_days', type: 'int', nullable: true })
  sslCertExpiryDays?: number;

  @Column({ name: 'vulnerability_count', type: 'int', nullable: true })
  vulnerabilityCount?: number;

  // Business Logic Metrics
  @Column({ name: 'active_users', type: 'int', nullable: true })
  activeUsers?: number;

  @Column({ name: 'concurrent_sessions', type: 'int', nullable: true })
  concurrentSessions?: number;

  @Column({ name: 'api_calls_count', type: 'bigint', nullable: true })
  apiCallsCount?: number;

  @Column({ name: 'generation_requests', type: 'int', nullable: true })
  generationRequests?: number;

  @Column({
    name: 'generation_success_rate',
    type: 'decimal',
    precision: 5,
    scale: 2,
    nullable: true,
  })
  generationSuccessRate?: number;

  // Custom Metrics (Flexible JSONB field)
  @Column({ name: 'custom_metrics', type: 'jsonb', default: '{}' })
  customMetrics!: {
    [metricName: string]: {
      value: number;
      unit?: string;
      threshold?: {
        warning: number;
        critical: number;
      };
      tags?: Record<string, string>;
    };
  };

  // Health and Status Assessment
  @Column({ name: 'health_status', type: 'enum', enum: HealthStatus })
  healthStatus!: HealthStatus;

  @Column({ name: 'performance_grade', type: 'enum', enum: PerformanceGrade, nullable: true })
  performanceGrade?: PerformanceGrade;

  @Column({ name: 'health_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  healthScore?: number; // 0-1 scale

  @Column({ name: 'sla_compliance', type: 'decimal', precision: 5, scale: 2, nullable: true })
  slaCompliance?: number; // Percentage

  // Alerting and Thresholds
  @Column({ name: 'alert_severity', type: 'enum', enum: AlertSeverity, nullable: true })
  alertSeverity?: AlertSeverity;

  @Column({ name: 'alert_message', type: 'text', nullable: true })
  alertMessage?: string;

  @Column({ name: 'alert_triggered_at', type: 'timestamp', nullable: true })
  alertTriggeredAt?: Date;

  @Column({ name: 'alert_acknowledged', type: 'boolean', default: false })
  alertAcknowledged!: boolean;

  @Column({ name: 'alert_resolved', type: 'boolean', default: false })
  alertResolved!: boolean;

  @Column({ name: 'resolved', type: 'boolean', default: true })
  resolved!: boolean;

  @Column({ name: 'resolution_time_ms', type: 'bigint', nullable: true })
  resolutionTimeMs?: number;

  // Thresholds and Baselines
  @Column({ name: 'thresholds', type: 'jsonb', default: '{}' })
  thresholds!: {
    warning?: {
      [metricName: string]: number;
    };
    critical?: {
      [metricName: string]: number;
    };
    baseline?: {
      [metricName: string]: {
        value: number;
        confidence: number;
        lastUpdated: Date;
      };
    };
  };

  // Trend Analysis
  @Column({ name: 'trend_data', type: 'jsonb', default: '{}' })
  trendData!: {
    hourly?: number[];
    daily?: number[];
    weekly?: number[];
    trend_direction: 'up' | 'down' | 'stable';
    volatility: number;
    prediction?: {
      next_hour: number;
      next_day: number;
      confidence: number;
    };
  };

  // Correlation and Dependencies
  @Column({ name: 'dependencies', type: 'jsonb', default: '[]' })
  dependencies!: Array<{
    service: string;
    dependency_type: 'strong' | 'weak' | 'optional';
    impact_score: number;
    status: 'healthy' | 'degraded' | 'unhealthy';
  }>;

  @Column({ name: 'correlated_metrics', type: 'jsonb', default: '[]' })
  correlatedMetrics!: Array<{
    metric_name: string;
    correlation_coefficient: number;
    significance: number;
    relationship: 'positive' | 'negative' | 'inverse';
  }>;

  // Resource Utilization Details
  @Column({ name: 'resource_limits', type: 'jsonb', default: '{}' })
  resourceLimits!: {
    cpu_limit?: number;
    memory_limit_bytes?: number;
    disk_limit_bytes?: number;
    network_limit_mbps?: number;
    connection_limit?: number;
  };

  @Column({ name: 'resource_reservations', type: 'jsonb', default: '{}' })
  resourceReservations!: {
    cpu_reserved?: number;
    memory_reserved_bytes?: number;
    disk_reserved_bytes?: number;
    connections_reserved?: number;
  };

  // Cost and Efficiency Metrics
  @Column({ name: 'cost_metrics', type: 'jsonb', default: '{}' })
  costMetrics!: {
    hourly_cost?: number;
    daily_cost?: number;
    cost_per_request?: number;
    cost_efficiency_score?: number;
    cost_trend: 'increasing' | 'decreasing' | 'stable';
  };

  // Operational Context
  @Column({ name: 'deployment_info', type: 'jsonb', default: '{}' })
  deploymentInfo!: {
    deployment_id?: string;
    deployed_at?: Date;
    version?: string;
    build_number?: string;
    commit_hash?: string;
    deployed_by?: string;
  };

  @Column({ name: 'configuration_hash', type: 'varchar', length: 64, nullable: true })
  configurationHash?: string;

  // Metadata and Tags
  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    tags?: Record<string, string>;
    labels?: Record<string, string>;
    annotations?: Record<string, string>;
    data_source?: string;
    collection_method?: string;
    retention_policy?: string;
    compliance_requirements?: string[];
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Business Logic Methods
  calculateHealthScore(): void {
    let score = 1.0;
    let factorCount = 0;

    // CPU utilization component
    if (this.cpuUsagePercent !== null && this.cpuUsagePercent !== undefined) {
      factorCount++;
      if (this.cpuUsagePercent > 90) score -= 0.3;
      else if (this.cpuUsagePercent > 75) score -= 0.15;
      else if (this.cpuUsagePercent > 60) score -= 0.05;
    }

    // Memory utilization component
    if (this.memoryUsagePercent !== null && this.memoryUsagePercent !== undefined) {
      factorCount++;
      if (this.memoryUsagePercent > 90) score -= 0.3;
      else if (this.memoryUsagePercent > 80) score -= 0.15;
      else if (this.memoryUsagePercent > 70) score -= 0.05;
    }

    // Response time component
    if (this.responseTimeMs !== null && this.responseTimeMs !== undefined) {
      factorCount++;
      if (this.responseTimeMs > 5000) score -= 0.25;
      else if (this.responseTimeMs > 2000) score -= 0.1;
      else if (this.responseTimeMs > 1000) score -= 0.05;
    }

    // Error rate component
    if (this.errorRatePercent !== null && this.errorRatePercent !== undefined) {
      factorCount++;
      if (this.errorRatePercent > 5) score -= 0.4;
      else if (this.errorRatePercent > 2) score -= 0.2;
      else if (this.errorRatePercent > 1) score -= 0.1;
    }

    // Availability component
    if (this.availabilityPercent !== null && this.availabilityPercent !== undefined) {
      factorCount++;
      if (this.availabilityPercent < 99) score -= 0.3;
      else if (this.availabilityPercent < 99.5) score -= 0.15;
      else if (this.availabilityPercent < 99.9) score -= 0.05;
    }

    this.healthScore = factorCount > 0 ? Math.max(0, Math.min(1, score)) : null;
    this.updateHealthStatus();
  }

  private updateHealthStatus(): void {
    if (!this.healthScore) {
      this.healthStatus = HealthStatus.UNKNOWN;
      return;
    }

    if (this.healthScore >= 0.9) {
      this.healthStatus = HealthStatus.HEALTHY;
    } else if (this.healthScore >= 0.7) {
      this.healthStatus = HealthStatus.WARNING;
    } else if (this.healthScore >= 0.5) {
      this.healthStatus = HealthStatus.DEGRADED;
    } else {
      this.healthStatus = HealthStatus.CRITICAL;
    }
  }

  checkThresholds(): void {
    const alerts: Array<{
      metric: string;
      severity: AlertSeverity;
      message: string;
    }> = [];

    // Check CPU threshold
    if (this.cpuUsagePercent !== null && this.cpuUsagePercent !== undefined) {
      const cpuCritical = this.thresholds.critical?.cpu_usage_percent || 90;
      const cpuWarning = this.thresholds.warning?.cpu_usage_percent || 75;

      if (this.cpuUsagePercent > cpuCritical) {
        alerts.push({
          metric: 'cpu_usage_percent',
          severity: AlertSeverity.CRITICAL,
          message: `CPU usage is ${this.cpuUsagePercent}%, exceeding critical threshold of ${cpuCritical}%`,
        });
      } else if (this.cpuUsagePercent > cpuWarning) {
        alerts.push({
          metric: 'cpu_usage_percent',
          severity: AlertSeverity.WARNING,
          message: `CPU usage is ${this.cpuUsagePercent}%, exceeding warning threshold of ${cpuWarning}%`,
        });
      }
    }

    // Check memory threshold
    if (this.memoryUsagePercent !== null && this.memoryUsagePercent !== undefined) {
      const memoryCritical = this.thresholds.critical?.memory_usage_percent || 90;
      const memoryWarning = this.thresholds.warning?.memory_usage_percent || 80;

      if (this.memoryUsagePercent > memoryCritical) {
        alerts.push({
          metric: 'memory_usage_percent',
          severity: AlertSeverity.CRITICAL,
          message: `Memory usage is ${this.memoryUsagePercent}%, exceeding critical threshold of ${memoryCritical}%`,
        });
      } else if (this.memoryUsagePercent > memoryWarning) {
        alerts.push({
          metric: 'memory_usage_percent',
          severity: AlertSeverity.WARNING,
          message: `Memory usage is ${this.memoryUsagePercent}%, exceeding warning threshold of ${memoryWarning}%`,
        });
      }
    }

    // Check response time threshold
    if (this.responseTimeMs !== null && this.responseTimeMs !== undefined) {
      const responseCritical = this.thresholds.critical?.response_time_ms || 5000;
      const responseWarning = this.thresholds.warning?.response_time_ms || 2000;

      if (this.responseTimeMs > responseCritical) {
        alerts.push({
          metric: 'response_time_ms',
          severity: AlertSeverity.CRITICAL,
          message: `Response time is ${this.responseTimeMs}ms, exceeding critical threshold of ${responseCritical}ms`,
        });
      } else if (this.responseTimeMs > responseWarning) {
        alerts.push({
          metric: 'response_time_ms',
          severity: AlertSeverity.WARNING,
          message: `Response time is ${this.responseTimeMs}ms, exceeding warning threshold of ${responseWarning}ms`,
        });
      }
    }

    // Check error rate threshold
    if (this.errorRatePercent !== null && this.errorRatePercent !== undefined) {
      const errorCritical = this.thresholds.critical?.error_rate_percent || 5;
      const errorWarning = this.thresholds.warning?.error_rate_percent || 2;

      if (this.errorRatePercent > errorCritical) {
        alerts.push({
          metric: 'error_rate_percent',
          severity: AlertSeverity.CRITICAL,
          message: `Error rate is ${this.errorRatePercent}%, exceeding critical threshold of ${errorCritical}%`,
        });
      } else if (this.errorRatePercent > errorWarning) {
        alerts.push({
          metric: 'error_rate_percent',
          severity: AlertSeverity.WARNING,
          message: `Error rate is ${this.errorRatePercent}%, exceeding warning threshold of ${errorWarning}%`,
        });
      }
    }

    // Set highest severity alert
    if (alerts.length > 0) {
      const criticalAlerts = alerts.filter(a => a.severity === AlertSeverity.CRITICAL);
      const highestAlert = criticalAlerts.length > 0 ? criticalAlerts[0] : alerts[0];

      this.alertSeverity = highestAlert.severity;
      this.alertMessage = highestAlert.message;
      this.alertTriggeredAt = new Date();
      this.resolved = false;
    } else {
      this.alertSeverity = null;
      this.alertMessage = null;
      this.resolved = true;
    }
  }

  updatePerformanceGrade(): void {
    if (!this.healthScore) {
      this.performanceGrade = PerformanceGrade.UNKNOWN;
      return;
    }

    if (this.healthScore >= 0.95) {
      this.performanceGrade = PerformanceGrade.EXCELLENT;
    } else if (this.healthScore >= 0.85) {
      this.performanceGrade = PerformanceGrade.GOOD;
    } else if (this.healthScore >= 0.7) {
      this.performanceGrade = PerformanceGrade.FAIR;
    } else {
      this.performanceGrade = PerformanceGrade.POOR;
    }
  }

  calculateResourceEfficiency(): number {
    let efficiency = 1.0;
    let factorCount = 0;

    // CPU efficiency
    if (this.cpuUsagePercent !== null && this.resourceLimits.cpu_limit) {
      factorCount++;
      const cpuEfficiency = this.cpuUsagePercent / 100;
      efficiency *= cpuEfficiency;
    }

    // Memory efficiency
    if (this.memoryUsageBytes !== null && this.resourceLimits.memory_limit_bytes) {
      factorCount++;
      const memoryEfficiency = this.memoryUsageBytes / this.resourceLimits.memory_limit_bytes;
      efficiency *= memoryEfficiency;
    }

    // Throughput efficiency (requests per CPU usage)
    if (this.throughputRps !== null && this.cpuUsagePercent !== null && this.cpuUsagePercent > 0) {
      factorCount++;
      const throughputEfficiency = Math.min(1, this.throughputRps / (this.cpuUsagePercent * 10));
      efficiency *= throughputEfficiency;
    }

    return factorCount > 0 ? Math.pow(efficiency, 1 / factorCount) : 0;
  }

  addCustomMetric(
    name: string,
    value: number,
    unit?: string,
    thresholds?: { warning: number; critical: number }
  ): void {
    this.customMetrics[name] = {
      value,
      unit,
      threshold: thresholds,
      tags: { timestamp: new Date().toISOString() },
    };
  }

  isHealthy(): boolean {
    return this.healthStatus === HealthStatus.HEALTHY || this.healthStatus === HealthStatus.WARNING;
  }

  requiresAttention(): boolean {
    return (
      this.healthStatus === HealthStatus.CRITICAL ||
      this.healthStatus === HealthStatus.DEGRADED ||
      (this.alertSeverity === AlertSeverity.CRITICAL && !this.resolved)
    );
  }

  getSystemSummary(): {
    component: {
      name: SystemComponent;
      service: string;
      version: string | null;
      environment: string;
    };
    health: {
      status: HealthStatus;
      score: number | null;
      grade: PerformanceGrade | null;
    };
    performance: {
      cpu: number | null;
      memory: number | null;
      responseTime: number | null;
      throughput: number | null;
      errorRate: number | null;
    };
    alerts: {
      severity: AlertSeverity | null;
      message: string | null;
      resolved: boolean;
      count: number;
    };
  } {
    const alertCount = this.alertSeverity ? 1 : 0;

    return {
      component: {
        name: this.component,
        service: this.serviceName,
        version: this.serviceVersion,
        environment: this.environment,
      },
      health: {
        status: this.healthStatus,
        score: this.healthScore,
        grade: this.performanceGrade,
      },
      performance: {
        cpu: this.cpuUsagePercent,
        memory: this.memoryUsagePercent,
        responseTime: this.responseTimeMs,
        throughput: this.throughputRps,
        errorRate: this.errorRatePercent,
      },
      alerts: {
        severity: this.alertSeverity,
        message: this.alertMessage,
        resolved: this.resolved,
        count: alertCount,
      },
    };
  }

  acknowledgeAlert(acknowledgedBy: string): void {
    if (this.alertSeverity) {
      this.alertAcknowledged = true;
      this.metadata = {
        ...this.metadata,
        acknowledged_by: acknowledgedBy,
        acknowledged_at: new Date().toISOString(),
      };
    }
  }

  resolveAlert(resolvedBy: string, resolutionNotes?: string): void {
    if (this.alertSeverity) {
      this.alertResolved = true;
      this.resolved = true;
      this.resolutionTimeMs = this.alertTriggeredAt
        ? Date.now() - this.alertTriggeredAt.getTime()
        : null;

      this.metadata = {
        ...this.metadata,
        resolved_by: resolvedBy,
        resolved_at: new Date().toISOString(),
        resolution_notes: resolutionNotes,
      };
    }
  }

  recalculateAllMetrics(): void {
    this.calculateHealthScore();
    this.checkThresholds();
    this.updatePerformanceGrade();
  }
}
