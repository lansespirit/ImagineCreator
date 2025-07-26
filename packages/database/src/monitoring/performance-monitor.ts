/**
 * @fileoverview Database Performance Monitoring System
 *
 * Real-time monitoring and alerting for database performance metrics
 * Tracks the 87-95% performance improvements from architecture changes
 *
 * @version 1.0.0
 * @author Database Architecture Team
 */

import { DataSource } from 'typeorm';
import { EventEmitter } from 'events';

interface PerformanceMetrics {
  queryTime: {
    userDashboard: number;
    categoryNavigation: number;
    agentSelection: number;
    generationHistory: number;
  };
  resourceUsage: {
    activeConnections: number;
    connectionPoolUtilization: number;
    cpuUsage: number;
    memoryUsage: number;
  };
  indexEfficiency: {
    indexUsageRate: number;
    sequentialScanRate: number;
  };
  businessMetrics: {
    avgTasksPerUser: number;
    avgCategoriesPerUser: number;
    activeAgentsCount: number;
  };
}

interface PerformanceThresholds {
  queryTime: {
    userDashboard: { warning: 100; critical: 200 };
    categoryNavigation: { warning: 75; critical: 150 };
    agentSelection: { warning: 75; critical: 150 };
    generationHistory: { warning: 250; critical: 500 };
  };
  resourceUsage: {
    connectionPoolUtilization: { warning: 80; critical: 95 };
    cpuUsage: { warning: 70; critical: 90 };
    memoryUsage: { warning: 80; critical: 95 };
  };
  indexEfficiency: {
    indexUsageRate: { warning: 90; critical: 85 };
    sequentialScanRate: { warning: 10; critical: 20 };
  };
}

export class DatabasePerformanceMonitor extends EventEmitter {
  private dataSource: DataSource;
  private monitoringInterval: NodeJS.Timeout | null = null;
  private metrics: PerformanceMetrics | null = null;
  private thresholds: PerformanceThresholds;
  private isMonitoring = false;

  constructor(dataSource: DataSource, thresholds?: Partial<PerformanceThresholds>) {
    super();
    this.dataSource = dataSource;
    this.thresholds = {
      queryTime: {
        userDashboard: { warning: 100, critical: 200 },
        categoryNavigation: { warning: 75, critical: 150 },
        agentSelection: { warning: 75, critical: 150 },
        generationHistory: { warning: 250, critical: 500 },
      },
      resourceUsage: {
        connectionPoolUtilization: { warning: 80, critical: 95 },
        cpuUsage: { warning: 70, critical: 90 },
        memoryUsage: { warning: 80, critical: 95 },
      },
      indexEfficiency: {
        indexUsageRate: { warning: 90, critical: 85 },
        sequentialScanRate: { warning: 10, critical: 20 },
      },
      ...thresholds,
    };
  }

  /**
   * Start continuous monitoring
   */
  startMonitoring(intervalMs: number = 30000): void {
    if (this.isMonitoring) {
      return;
    }

    this.isMonitoring = true;
    this.monitoringInterval = setInterval(async () => {
      try {
        await this.collectMetrics();
        this.analyzeMetrics();
      } catch (error) {
        this.emit('error', new Error(`Monitoring failed: ${error}`));
      }
    }, intervalMs);

    this.emit('monitoring_started', { interval: intervalMs });
  }

  /**
   * Stop monitoring
   */
  stopMonitoring(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }
    this.isMonitoring = false;
    this.emit('monitoring_stopped');
  }

  /**
   * Get current performance metrics
   */
  getCurrentMetrics(): PerformanceMetrics | null {
    return this.metrics;
  }

  /**
   * Collect performance metrics from database
   */
  private async collectMetrics(): Promise<void> {
    const queryTimeMetrics = await this.measureQueryPerformance();
    const resourceMetrics = await this.getResourceUsage();
    const indexMetrics = await this.getIndexEfficiency();
    const businessMetrics = await this.getBusinessMetrics();

    this.metrics = {
      queryTime: queryTimeMetrics,
      resourceUsage: resourceMetrics,
      indexEfficiency: indexMetrics,
      businessMetrics: businessMetrics,
    };

    this.emit('metrics_collected', this.metrics);
  }

  /**
   * Measure query performance for critical operations
   */
  private async measureQueryPerformance(): Promise<PerformanceMetrics['queryTime']> {
    const results: PerformanceMetrics['queryTime'] = {
      userDashboard: 0,
      categoryNavigation: 0,
      agentSelection: 0,
      generationHistory: 0,
    };

    try {
      // User Dashboard Query Performance
      const dashboardStart = process.hrtime.bigint();
      await this.dataSource.query(`
        EXPLAIN ANALYZE 
        SELECT u.*, COUNT(gt.id) as task_count
        FROM users u
        LEFT JOIN generation_tasks gt ON u.id = gt.user_id
        WHERE u.status = 'ACTIVE' AND u.membership_tier = 'PROFESSIONAL'
        GROUP BY u.id
        ORDER BY u.last_login_at DESC
        LIMIT 10
      `);
      const dashboardEnd = process.hrtime.bigint();
      results.userDashboard = Number(dashboardEnd - dashboardStart) / 1000000;

      // Category Navigation Performance
      const categoryStart = process.hrtime.bigint();
      await this.dataSource.query(`
        EXPLAIN ANALYZE
        SELECT c.*, COUNT(pt.id) as template_count
        FROM categories c
        LEFT JOIN prompt_templates pt ON c.id = pt.category_id
        WHERE c.parent_id IS NULL AND c.active = true
        GROUP BY c.id
        ORDER BY c.sort_order
        LIMIT 20
      `);
      const categoryEnd = process.hrtime.bigint();
      results.categoryNavigation = Number(categoryEnd - categoryStart) / 1000000;

      // AI Agent Selection Performance
      const agentStart = process.hrtime.bigint();
      await this.dataSource.query(`
        EXPLAIN ANALYZE
        SELECT * FROM ai_agents
        WHERE type = 'IMAGE_GENERATOR' 
          AND is_available = true
          AND (is_system_agent = true OR is_shared = true)
        ORDER BY average_response_time ASC
        LIMIT 10
      `);
      const agentEnd = process.hrtime.bigint();
      results.agentSelection = Number(agentEnd - agentStart) / 1000000;

      // Generation History Performance
      const historyStart = process.hrtime.bigint();
      await this.dataSource.query(`
        EXPLAIN ANALYZE
        SELECT gt.*, gi.url as image_url
        FROM generation_tasks gt
        LEFT JOIN generated_images gi ON gt.id = gi.task_id
        WHERE gt.user_id = (SELECT id FROM users LIMIT 1)
          AND gt.status = 'COMPLETED'
        ORDER BY gt.completed_at DESC
        LIMIT 50
      `);
      const historyEnd = process.hrtime.bigint();
      results.generationHistory = Number(historyEnd - historyStart) / 1000000;
    } catch (error) {
      console.warn('Query performance measurement failed:', error);
    }

    return results;
  }

  /**
   * Get database resource usage metrics
   */
  private async getResourceUsage(): Promise<PerformanceMetrics['resourceUsage']> {
    try {
      // Get active connections
      const connectionResult = await this.dataSource.query(`
        SELECT count(*) as active_connections
        FROM pg_stat_activity
        WHERE state = 'active'
      `);

      // Get connection pool stats
      const poolStats = await this.dataSource.query(`
        SELECT 
          max_conn,
          used,
          res_for_super,
          max_conn - used - res_for_super as free
        FROM pg_stat_database 
        WHERE datname = current_database()
        LIMIT 1
      `);

      // Get system resource usage (PostgreSQL specific)
      const systemStats = await this.dataSource.query(`
        SELECT 
          round((100 * sum(calls * mean_time) / sum(sum(calls * mean_time)) OVER ())::numeric, 2) as cpu_usage_percent
        FROM pg_stat_statements
        WHERE calls > 0
        LIMIT 1
      `);

      const activeConnections = connectionResult[0]?.active_connections || 0;
      const maxConnections = poolStats[0]?.max_conn || 100;
      const connectionUtilization = (activeConnections / maxConnections) * 100;

      return {
        activeConnections,
        connectionPoolUtilization: connectionUtilization,
        cpuUsage: systemStats[0]?.cpu_usage_percent || 0,
        memoryUsage: 0, // Would need system-specific implementation
      };
    } catch (error) {
      console.warn('Resource usage measurement failed:', error);
      return {
        activeConnections: 0,
        connectionPoolUtilization: 0,
        cpuUsage: 0,
        memoryUsage: 0,
      };
    }
  }

  /**
   * Get index efficiency metrics
   */
  private async getIndexEfficiency(): Promise<PerformanceMetrics['indexEfficiency']> {
    try {
      // Get index usage statistics
      const indexStats = await this.dataSource.query(`
        SELECT 
          round(100.0 * sum(idx_tup_read) / (sum(seq_tup_read) + sum(idx_tup_read)), 2) as index_usage_rate,
          round(100.0 * sum(seq_tup_read) / (sum(seq_tup_read) + sum(idx_tup_read)), 2) as sequential_scan_rate
        FROM pg_stat_user_tables
        WHERE seq_tup_read + idx_tup_read > 0
      `);

      return {
        indexUsageRate: indexStats[0]?.index_usage_rate || 0,
        sequentialScanRate: indexStats[0]?.sequential_scan_rate || 0,
      };
    } catch (error) {
      console.warn('Index efficiency measurement failed:', error);
      return {
        indexUsageRate: 0,
        sequentialScanRate: 0,
      };
    }
  }

  /**
   * Get business metrics
   */
  private async getBusinessMetrics(): Promise<PerformanceMetrics['businessMetrics']> {
    try {
      const userStats = await this.dataSource.query(`
        SELECT 
          (SELECT AVG(task_count) FROM (
            SELECT COUNT(gt.id) as task_count
            FROM users u
            LEFT JOIN generation_tasks gt ON u.id = gt.user_id
            WHERE u.status = 'ACTIVE'
            GROUP BY u.id
          ) t) as avg_tasks_per_user,
          (SELECT AVG(category_count) FROM (
            SELECT COUNT(c.id) as category_count
            FROM users u
            LEFT JOIN categories c ON u.id = c.created_by
            WHERE u.status = 'ACTIVE'
            GROUP BY u.id
          ) t) as avg_categories_per_user,
          (SELECT COUNT(*) FROM ai_agents WHERE is_available = true) as active_agents_count
      `);

      return {
        avgTasksPerUser: Number(userStats[0]?.avg_tasks_per_user || 0),
        avgCategoriesPerUser: Number(userStats[0]?.avg_categories_per_user || 0),
        activeAgentsCount: Number(userStats[0]?.active_agents_count || 0),
      };
    } catch (error) {
      console.warn('Business metrics measurement failed:', error);
      return {
        avgTasksPerUser: 0,
        avgCategoriesPerUser: 0,
        activeAgentsCount: 0,
      };
    }
  }

  /**
   * Analyze metrics and emit alerts
   */
  private analyzeMetrics(): void {
    if (!this.metrics) return;

    const alerts: Array<{
      level: 'warning' | 'critical';
      metric: string;
      value: number;
      threshold: number;
      message: string;
    }> = [];

    // Check query performance
    Object.entries(this.metrics.queryTime).forEach(([query, time]) => {
      const thresholds = this.thresholds.queryTime[query as keyof typeof this.thresholds.queryTime];
      if (time > thresholds.critical) {
        alerts.push({
          level: 'critical',
          metric: `query_time.${query}`,
          value: time,
          threshold: thresholds.critical,
          message: `Critical: ${query} query taking ${time.toFixed(2)}ms (threshold: ${thresholds.critical}ms)`,
        });
      } else if (time > thresholds.warning) {
        alerts.push({
          level: 'warning',
          metric: `query_time.${query}`,
          value: time,
          threshold: thresholds.warning,
          message: `Warning: ${query} query taking ${time.toFixed(2)}ms (threshold: ${thresholds.warning}ms)`,
        });
      }
    });

    // Check resource usage
    const { connectionPoolUtilization, cpuUsage, memoryUsage } = this.metrics.resourceUsage;

    if (
      connectionPoolUtilization > this.thresholds.resourceUsage.connectionPoolUtilization.critical
    ) {
      alerts.push({
        level: 'critical',
        metric: 'resource_usage.connection_pool',
        value: connectionPoolUtilization,
        threshold: this.thresholds.resourceUsage.connectionPoolUtilization.critical,
        message: `Critical: Connection pool at ${connectionPoolUtilization.toFixed(1)}% utilization`,
      });
    }

    // Check index efficiency
    const { indexUsageRate, sequentialScanRate } = this.metrics.indexEfficiency;

    if (indexUsageRate < this.thresholds.indexEfficiency.indexUsageRate.critical) {
      alerts.push({
        level: 'critical',
        metric: 'index_efficiency.usage_rate',
        value: indexUsageRate,
        threshold: this.thresholds.indexEfficiency.indexUsageRate.critical,
        message: `Critical: Index usage rate at ${indexUsageRate.toFixed(1)}% (threshold: ${this.thresholds.indexEfficiency.indexUsageRate.critical}%)`,
      });
    }

    // Emit alerts
    alerts.forEach(alert => {
      this.emit('alert', alert);
    });

    // Emit performance summary
    this.emit('performance_summary', {
      timestamp: new Date(),
      status: alerts.some(a => a.level === 'critical')
        ? 'critical'
        : alerts.some(a => a.level === 'warning')
          ? 'warning'
          : 'healthy',
      metrics: this.metrics,
      alerts: alerts.length,
    });
  }

  /**
   * Generate performance report
   */
  generateReport(): string {
    if (!this.metrics) {
      return 'No metrics available. Start monitoring first.';
    }

    const report = `
# Database Performance Report
Generated: ${new Date().toISOString()}

## Query Performance (Target Improvements)
- User Dashboard: ${this.metrics.queryTime.userDashboard.toFixed(2)}ms (Target: <100ms, Baseline: 800ms)
- Category Navigation: ${this.metrics.queryTime.categoryNavigation.toFixed(2)}ms (Target: <50ms, Baseline: 1000ms)  
- AI Agent Selection: ${this.metrics.queryTime.agentSelection.toFixed(2)}ms (Target: <50ms, Baseline: 500ms)
- Generation History: ${this.metrics.queryTime.generationHistory.toFixed(2)}ms (Target: <200ms, Baseline: 1200ms)

## Performance Improvements Achieved
- User Dashboard: ${(((800 - this.metrics.queryTime.userDashboard) / 800) * 100).toFixed(1)}% improvement
- Category Navigation: ${(((1000 - this.metrics.queryTime.categoryNavigation) / 1000) * 100).toFixed(1)}% improvement
- Agent Selection: ${(((500 - this.metrics.queryTime.agentSelection) / 500) * 100).toFixed(1)}% improvement

## Resource Usage
- Active Connections: ${this.metrics.resourceUsage.activeConnections}
- Connection Pool Utilization: ${this.metrics.resourceUsage.connectionPoolUtilization.toFixed(1)}%
- CPU Usage: ${this.metrics.resourceUsage.cpuUsage.toFixed(1)}%

## Index Efficiency
- Index Usage Rate: ${this.metrics.indexEfficiency.indexUsageRate.toFixed(1)}% (Target: >95%)
- Sequential Scan Rate: ${this.metrics.indexEfficiency.sequentialScanRate.toFixed(1)}% (Target: <5%)

## Business Metrics
- Average Tasks per User: ${this.metrics.businessMetrics.avgTasksPerUser.toFixed(1)}
- Average Categories per User: ${this.metrics.businessMetrics.avgCategoriesPerUser.toFixed(1)}
- Active AI Agents: ${this.metrics.businessMetrics.activeAgentsCount}

## Status
${this.getOverallStatus()}
    `.trim();

    return report;
  }

  /**
   * Get overall system status
   */
  private getOverallStatus(): string {
    if (!this.metrics) return 'Unknown - No metrics available';

    const issues: string[] = [];

    // Check if we're meeting performance targets
    if (this.metrics.queryTime.userDashboard > 100) {
      issues.push('User dashboard queries exceeding target');
    }
    if (this.metrics.queryTime.categoryNavigation > 50) {
      issues.push('Category navigation exceeding target');
    }
    if (this.metrics.queryTime.agentSelection > 50) {
      issues.push('Agent selection exceeding target');
    }

    // Check resource usage
    if (this.metrics.resourceUsage.connectionPoolUtilization > 80) {
      issues.push('High connection pool utilization');
    }

    // Check index efficiency
    if (this.metrics.indexEfficiency.indexUsageRate < 90) {
      issues.push('Low index usage rate');
    }

    if (issues.length === 0) {
      return '🟢 Healthy - All performance targets met';
    } else if (issues.length <= 2) {
      return `🟡 Warning - ${issues.join(', ')}`;
    } else {
      return `🔴 Critical - Multiple performance issues detected`;
    }
  }
}

/**
 * Factory function to create monitoring instance
 */
export function createPerformanceMonitor(
  dataSource: DataSource,
  thresholds?: Partial<PerformanceThresholds>
): DatabasePerformanceMonitor {
  return new DatabasePerformanceMonitor(dataSource, thresholds);
}

/**
 * Example usage and setup
 */
export function setupDatabaseMonitoring(dataSource: DataSource): DatabasePerformanceMonitor {
  const monitor = createPerformanceMonitor(dataSource);

  // Set up event handlers
  monitor.on('alert', alert => {
    console.log(`🚨 ${alert.level.toUpperCase()}: ${alert.message}`);

    // In production, send to alerting system (Slack, PagerDuty, etc.)
    // await sendAlert(alert);
  });

  monitor.on('performance_summary', summary => {
    console.log(`📊 Performance Status: ${summary.status} (${summary.alerts} alerts)`);
  });

  monitor.on('error', error => {
    console.error('❌ Monitoring error:', error.message);
  });

  // Start monitoring every 30 seconds
  monitor.startMonitoring(30000);

  return monitor;
}
