import { useState, useEffect, useCallback } from 'react';
import { MetricsData, MetricType, AggregationPeriod } from '@imagine-creator/shared';

interface UseMetricsOptions {
  startDate: Date;
  endDate: Date;
  types?: MetricType[];
  categories?: string[];
  aggregationPeriod?: AggregationPeriod;
  limit?: number;
  autoRefresh?: boolean;
  refreshInterval?: number; // in milliseconds
}

interface MetricsSummary {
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

interface AggregatedMetricsData {
  period: string;
  type: MetricType;
  category: string;
  statistics: {
    count: number;
    average: number;
    total: number;
    minimum: number;
    maximum: number;
  };
}

interface UseMetricsReturn {
  metrics: MetricsData[] | null;
  aggregatedMetrics: AggregatedMetricsData[] | null;
  summary: MetricsSummary | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
  exportMetrics: (format: 'json' | 'csv' | 'xlsx', options?: {
    startDate?: Date;
    endDate?: Date;
    types?: MetricType[];
    categories?: string[];
  }) => Promise<void>;
  recordUsageMetric: (metric: {
    category: string;
    action: string;
    value: number;
    metadata?: Record<string, any>;
  }) => Promise<void>;
  recordPerformanceMetric: (metric: {
    category: string;
    operation: string;
    duration: number;
    status: string;
    endpoint?: string;
    metadata?: Record<string, any>;
  }) => Promise<void>;
  recordActivityMetric: (metric: {
    category: string;
    activity: string;
    duration?: number;
    sessionId?: string;
    userAgent?: string;
    ipAddress?: string;
    metadata?: Record<string, any>;
  }) => Promise<void>;
}

// Mock API functions - replace with actual API calls
const metricsApi = {
  async queryMetrics(options: {
    startDate: Date;
    endDate: Date;
    types?: MetricType[];
    categories?: string[];
    limit?: number;
    offset?: number;
  }): Promise<MetricsData[]> {
    // Mock implementation - replace with actual API call
    const response = await fetch('/api/metrics/query?' + new URLSearchParams({
      startDate: options.startDate.toISOString(),
      endDate: options.endDate.toISOString(),
      ...(options.types && { types: options.types.join(',') }),
      ...(options.categories && { categories: options.categories.join(',') }),
      ...(options.limit && { limit: options.limit.toString() }),
      ...(options.offset && { offset: options.offset.toString() }),
    }));
    
    if (!response.ok) {
      throw new Error('Failed to fetch metrics');
    }
    
    return response.json();
  },

  async getAggregatedMetrics(options: {
    period: AggregationPeriod;
    startDate: Date;
    endDate: Date;
    types?: MetricType[];
    categories?: string[];
  }): Promise<AggregatedMetricsData[]> {
    const response = await fetch('/api/metrics/aggregated?' + new URLSearchParams({
      period: options.period,
      startDate: options.startDate.toISOString(),
      endDate: options.endDate.toISOString(),
      ...(options.types && { types: options.types.join(',') }),
      ...(options.categories && { categories: options.categories.join(',') }),
    }));
    
    if (!response.ok) {
      throw new Error('Failed to fetch aggregated metrics');
    }
    
    return response.json();
  },

  async getUserMetricsSummary(startDate: Date, endDate: Date): Promise<MetricsSummary> {
    const response = await fetch('/api/metrics/summary?' + new URLSearchParams({
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
    }));
    
    if (!response.ok) {
      throw new Error('Failed to fetch metrics summary');
    }
    
    return response.json();
  },

  async exportMetrics(format: 'json' | 'csv' | 'xlsx', options: {
    startDate: Date;
    endDate: Date;
    types?: MetricType[];
    categories?: string[];
    filename?: string;
  }): Promise<void> {
    const response = await fetch('/api/metrics/export?' + new URLSearchParams({
      format,
      startDate: options.startDate.toISOString(),
      endDate: options.endDate.toISOString(),
      ...(options.types && { types: options.types.join(',') }),
      ...(options.categories && { categories: options.categories.join(',') }),
      ...(options.filename && { filename: options.filename }),
    }));
    
    if (!response.ok) {
      throw new Error('Failed to export metrics');
    }
    
    // Handle file download
    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `metrics-export-${Date.now()}.${format}`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  },

  async recordUsageMetric(metric: {
    category: string;
    action: string;
    value: number;
    metadata?: Record<string, any>;
  }): Promise<void> {
    const response = await fetch('/api/metrics/usage', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(metric),
    });
    
    if (!response.ok) {
      throw new Error('Failed to record usage metric');
    }
  },

  async recordPerformanceMetric(metric: {
    category: string;
    operation: string;
    duration: number;
    status: string;
    endpoint?: string;
    metadata?: Record<string, any>;
  }): Promise<void> {
    const response = await fetch('/api/metrics/performance', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(metric),
    });
    
    if (!response.ok) {
      throw new Error('Failed to record performance metric');
    }
  },

  async recordActivityMetric(metric: {
    category: string;
    activity: string;
    duration?: number;
    sessionId?: string;
    userAgent?: string;
    ipAddress?: string;
    metadata?: Record<string, any>;
  }): Promise<void> {
    const response = await fetch('/api/metrics/activity', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(metric),
    });
    
    if (!response.ok) {
      throw new Error('Failed to record activity metric');
    }
  },
};

export const useMetrics = (options: UseMetricsOptions): UseMetricsReturn => {
  const [metrics, setMetrics] = useState<MetricsData[] | null>(null);
  const [aggregatedMetrics, setAggregatedMetrics] = useState<AggregatedMetricsData[] | null>(null);
  const [summary, setSummary] = useState<MetricsSummary | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const {
    startDate,
    endDate,
    types,
    categories,
    aggregationPeriod = AggregationPeriod.DAY,
    limit,
    autoRefresh = false,
    refreshInterval = 60000, // 1 minute
  } = options;

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Fetch all data in parallel
      const [metricsData, aggregatedData, summaryData] = await Promise.all([
        metricsApi.queryMetrics({
          startDate,
          endDate,
          types,
          categories,
          limit,
        }),
        metricsApi.getAggregatedMetrics({
          period: aggregationPeriod,
          startDate,
          endDate,
          types,
          categories,
        }),
        metricsApi.getUserMetricsSummary(startDate, endDate),
      ]);

      setMetrics(metricsData);
      setAggregatedMetrics(aggregatedData);
      setSummary(summaryData);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('An error occurred'));
    } finally {
      setIsLoading(false);
    }
  }, [startDate, endDate, types, categories, aggregationPeriod, limit]);

  // Initial fetch and dependency updates
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Auto-refresh functionality
  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(fetchData, refreshInterval);
    return () => clearInterval(interval);
  }, [fetchData, autoRefresh, refreshInterval]);

  // Export function
  const exportMetrics = useCallback(async (
    format: 'json' | 'csv' | 'xlsx',
    exportOptions?: {
      startDate?: Date;
      endDate?: Date;
      types?: MetricType[];
      categories?: string[];
    }
  ) => {
    await metricsApi.exportMetrics(format, {
      startDate: exportOptions?.startDate || startDate,
      endDate: exportOptions?.endDate || endDate,
      types: exportOptions?.types || types,
      categories: exportOptions?.categories || categories,
    });
  }, [startDate, endDate, types, categories]);

  // Record metric functions
  const recordUsageMetric = useCallback(async (metric: {
    category: string;
    action: string;
    value: number;
    metadata?: Record<string, any>;
  }) => {
    await metricsApi.recordUsageMetric(metric);
    // Optionally refetch data after recording
    if (autoRefresh) {
      await fetchData();
    }
  }, [fetchData, autoRefresh]);

  const recordPerformanceMetric = useCallback(async (metric: {
    category: string;
    operation: string;
    duration: number;
    status: string;
    endpoint?: string;
    metadata?: Record<string, any>;
  }) => {
    await metricsApi.recordPerformanceMetric(metric);
    if (autoRefresh) {
      await fetchData();
    }
  }, [fetchData, autoRefresh]);

  const recordActivityMetric = useCallback(async (metric: {
    category: string;
    activity: string;
    duration?: number;
    sessionId?: string;
    userAgent?: string;
    ipAddress?: string;
    metadata?: Record<string, any>;
  }) => {
    await metricsApi.recordActivityMetric(metric);
    if (autoRefresh) {
      await fetchData();
    }
  }, [fetchData, autoRefresh]);

  return {
    metrics,
    aggregatedMetrics,
    summary,
    isLoading,
    error,
    refetch: fetchData,
    exportMetrics,
    recordUsageMetric,
    recordPerformanceMetric,
    recordActivityMetric,
  };
};