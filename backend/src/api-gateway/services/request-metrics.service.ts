import { Injectable, Logger } from '@nestjs/common';
import { 
  PerformanceMetrics,
  RequestMetrics,
  LatencyMetrics,
  ModuleMetrics,
  SystemMetrics,
} from '../../common/types/api.types';

interface RequestRecord {
  module: string;
  action: string;
  method: string;
  statusCode: number;
  duration: number;
  timestamp: number;
  userId?: string;
}

@Injectable()
export class RequestMetricsService {
  private readonly logger = new Logger(RequestMetricsService.name);
  private readonly requests: RequestRecord[] = [];
  private readonly maxRecords = 10000; // Keep last 10k requests
  private readonly metricsWindow = 3600000; // 1 hour in milliseconds

  /**
   * Record a new request
   */
  recordRequest(record: Omit<RequestRecord, 'timestamp'>): void {
    const requestRecord: RequestRecord = {
      ...record,
      timestamp: Date.now(),
    };

    this.requests.push(requestRecord);

    // Clean up old records to prevent memory leaks
    if (this.requests.length > this.maxRecords) {
      this.requests.splice(0, this.requests.length - this.maxRecords);
    }

    // Clean up records older than metrics window
    const cutoffTime = Date.now() - this.metricsWindow;
    const firstValidIndex = this.requests.findIndex(r => r.timestamp > cutoffTime);
    if (firstValidIndex > 0) {
      this.requests.splice(0, firstValidIndex);
    }
  }

  /**
   * Get comprehensive performance metrics
   */
  getMetrics(): PerformanceMetrics {
    const now = Date.now();
    const windowStart = now - this.metricsWindow;
    const recentRequests = this.requests.filter(r => r.timestamp > windowStart);

    return {
      requests: this.calculateRequestMetrics(recentRequests, now),
      latency: this.calculateLatencyMetrics(recentRequests),
      modules: this.calculateModuleMetrics(recentRequests),
      system: this.calculateSystemMetrics(),
    };
  }

  /**
   * Get metrics for a specific module
   */
  getModuleMetrics(module: string): ModuleMetrics {
    const now = Date.now();
    const windowStart = now - this.metricsWindow;
    const moduleRequests = this.requests.filter(
      r => r.timestamp > windowStart && r.module === module
    );

    return this.calculateSingleModuleMetrics(module, moduleRequests);
  }

  /**
   * Get request count for the last period
   */
  getRequestCount(periodMs: number = 60000): number {
    const cutoff = Date.now() - periodMs;
    return this.requests.filter(r => r.timestamp > cutoff).length;
  }

  /**
   * Get error rate for the last period
   */
  getErrorRate(periodMs: number = 60000): number {
    const cutoff = Date.now() - periodMs;
    const periodRequests = this.requests.filter(r => r.timestamp > cutoff);
    
    if (periodRequests.length === 0) return 0;
    
    const errors = periodRequests.filter(r => r.statusCode >= 400).length;
    return errors / periodRequests.length;
  }

  /**
   * Get average response time for the last period
   */
  getAverageResponseTime(periodMs: number = 60000): number {
    const cutoff = Date.now() - periodMs;
    const periodRequests = this.requests.filter(r => r.timestamp > cutoff);
    
    if (periodRequests.length === 0) return 0;
    
    const totalDuration = periodRequests.reduce((sum, r) => sum + r.duration, 0);
    return totalDuration / periodRequests.length;
  }

  /**
   * Clear all stored metrics
   */
  clearMetrics(): void {
    this.requests.length = 0;
    this.logger.log('Metrics cleared');
  }

  /**
   * Get metrics summary as text
   */
  getMetricsSummary(): string {
    const metrics = this.getMetrics();
    return `
Requests: ${metrics.requests.total} (${metrics.requests.rate.toFixed(2)}/min)
Errors: ${metrics.requests.errors} (${(metrics.requests.errorRate * 100).toFixed(2)}%)
Avg Latency: ${metrics.latency.avg.toFixed(2)}ms
P95 Latency: ${metrics.latency.p95.toFixed(2)}ms
Active Modules: ${Object.keys(metrics.modules).length}
    `.trim();
  }

  /**
   * Calculate request-specific metrics
   */
  private calculateRequestMetrics(requests: RequestRecord[], now: number): RequestMetrics {
    const total = requests.length;
    const windowHours = this.metricsWindow / 3600000;
    const rate = total / (windowHours * 60); // requests per minute
    
    const errors = requests.filter(r => r.statusCode >= 400).length;
    const errorRate = total > 0 ? errors / total : 0;

    const byStatus: Record<number, number> = {};
    const byMethod: Record<string, number> = {};

    requests.forEach(req => {
      byStatus[req.statusCode] = (byStatus[req.statusCode] || 0) + 1;
      byMethod[req.method] = (byMethod[req.method] || 0) + 1;
    });

    return {
      total,
      rate,
      errors,
      errorRate,
      byStatus,
      byMethod,
    };
  }

  /**
   * Calculate latency metrics
   */
  private calculateLatencyMetrics(requests: RequestRecord[]): LatencyMetrics {
    if (requests.length === 0) {
      return {
        p50: 0,
        p95: 0,
        p99: 0,
        avg: 0,
        min: 0,
        max: 0,
      };
    }

    const durations = requests.map(r => r.duration).sort((a, b) => a - b);
    const total = durations.reduce((sum, d) => sum + d, 0);

    return {
      p50: this.percentile(durations, 0.5),
      p95: this.percentile(durations, 0.95),
      p99: this.percentile(durations, 0.99),
      avg: total / durations.length,
      min: durations[0],
      max: durations[durations.length - 1],
    };
  }

  /**
   * Calculate module-specific metrics
   */
  private calculateModuleMetrics(requests: RequestRecord[]): Record<string, ModuleMetrics> {
    const moduleGroups: Record<string, RequestRecord[]> = {};
    
    requests.forEach(req => {
      if (!moduleGroups[req.module]) {
        moduleGroups[req.module] = [];
      }
      moduleGroups[req.module].push(req);
    });

    const moduleMetrics: Record<string, ModuleMetrics> = {};
    
    Object.entries(moduleGroups).forEach(([module, moduleRequests]) => {
      moduleMetrics[module] = this.calculateSingleModuleMetrics(module, moduleRequests);
    });

    return moduleMetrics;
  }

  /**
   * Calculate metrics for a single module
   */
  private calculateSingleModuleMetrics(module: string, requests: RequestRecord[]): ModuleMetrics {
    const total = requests.length;
    const errors = requests.filter(r => r.statusCode >= 400).length;
    const totalDuration = requests.reduce((sum, r) => sum + r.duration, 0);
    const avgLatency = total > 0 ? totalDuration / total : 0;

    return {
      requests: total,
      errors,
      avgLatency,
      // Could add module-specific metrics like cache hit rate, slow queries, etc.
    };
  }

  /**
   * Calculate system metrics
   */
  private calculateSystemMetrics(): SystemMetrics {
    const memUsage = process.memoryUsage();
    
    return {
      cpu: process.cpuUsage().user / 1000000, // Convert to seconds
      memory: memUsage.rss / (1024 * 1024), // Convert to MB
      connections: this.requests.length, // Approximate active connections
      heap: {
        used: memUsage.heapUsed / (1024 * 1024), // Convert to MB
        total: memUsage.heapTotal / (1024 * 1024), // Convert to MB
      },
      uptime: process.uptime(),
    };
  }

  /**
   * Calculate percentile for sorted array
   */
  private percentile(sortedArray: number[], percentile: number): number {
    if (sortedArray.length === 0) return 0;
    
    const index = Math.ceil(sortedArray.length * percentile) - 1;
    return sortedArray[Math.max(0, Math.min(index, sortedArray.length - 1))];
  }
}