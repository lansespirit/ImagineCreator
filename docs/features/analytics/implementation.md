# Analytics System Implementation Guide

## Overview

This guide provides comprehensive instructions for implementing and using the
analytics tracking system in the ImagineCreator platform. The system provides
end-to-end analytics collection, real-time updates, dashboard visualization, and
data export capabilities.

## Architecture Overview

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│                 │    │                 │    │                 │
│ ┌─────────────┐ │    │ ┌─────────────┐ │    │ ┌─────────────┐ │
│ │ Dashboard   │ │◄──►│ │ Analytics   │ │◄──►│ │ PostgreSQL  │ │
│ │ Components  │ │    │ │ API Service │ │    │ │ Analytics   │ │
│ └─────────────┘ │    │ └─────────────┘ │    │ └─────────────┘ │
│                 │    │                 │    │                 │
│ ┌─────────────┐ │    │ ┌─────────────┐ │    │ ┌─────────────┐ │
│ │ Real-time   │ │◄──►│ │ WebSocket   │ │    │ │ Event       │ │
│ │ Updates     │ │    │ │ Gateway     │ │    │ │ System      │ │
│ └─────────────┘ │    │ └─────────────┘ │    │ └─────────────┘ │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## Installation and Setup

### Backend Setup

1. **Install Dependencies**

```bash
cd services/user-service
npm install
```

Required packages:

- `@nestjs/websockets`: WebSocket support
- `@nestjs/platform-socket.io`: Socket.IO platform
- `@nestjs/event-emitter`: Event system
- `xlsx`: Excel export functionality

2. **Database Setup**

Ensure PostgreSQL is running and create the metrics table:

```sql
-- UserMetric entity will be auto-created via TypeORM synchronization
-- or you can run migrations
```

3. **Environment Variables**

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5442
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=imagine_creator

# JWT Configuration
JWT_SECRET=your-secret-key

# WebSocket Configuration
FRONTEND_URL=http://localhost:3010
```

4. **Start the Service**

```bash
npm run start:dev
```

The analytics service will be available at `http://localhost:8095/analytics`

### Frontend Setup

1. **Install Dependencies**

```bash
cd apps/web
npm install
```

Required packages:

- `socket.io-client`: WebSocket client
- `recharts`: Chart components
- `axios`: HTTP client

2. **Environment Variables**

```env
NEXT_PUBLIC_API_URL=http://localhost:8095
```

3. **Start the Frontend**

```bash
npm run dev
```

## Backend Implementation

### 1. Service Integration

Add the MetricsModule to your main application:

```typescript
// app.module.ts
import { MetricsModule } from './metrics/metrics.module';

@Module({
  imports: [
    // ... other modules
    MetricsModule,
  ],
})
export class AppModule {}
```

### 2. Recording Metrics in Your Services

```typescript
// example-service.ts
import { Injectable } from '@nestjs/common';
import { MetricsService } from './metrics/metrics.service';

@Injectable()
export class ImageGenerationService {
  constructor(private readonly metricsService: MetricsService) {}

  async generateImage(userId: string, options: any) {
    const startTime = Date.now();

    try {
      // Your image generation logic here
      const result = await this.performImageGeneration(options);

      // Record successful usage metric
      await this.metricsService.recordUsageMetric(userId, {
        category: 'image_generation',
        action: 'generate_image',
        value: 1,
        metadata: {
          template_id: options.templateId,
          style: options.style,
          resolution: options.resolution,
        },
      });

      // Record performance metric
      await this.metricsService.recordPerformanceMetric(userId, {
        category: 'api_response',
        operation: 'image_generation',
        duration: Date.now() - startTime,
        status: 'success',
        endpoint: '/api/v1/generate',
      });

      return result;
    } catch (error) {
      // Record failed performance metric
      await this.metricsService.recordPerformanceMetric(userId, {
        category: 'api_response',
        operation: 'image_generation',
        duration: Date.now() - startTime,
        status: 'error',
        endpoint: '/api/v1/generate',
        metadata: {
          error: error.message,
        },
      });

      throw error;
    }
  }
}
```

### 3. Middleware for Automatic Tracking

Create middleware to automatically track API performance:

```typescript
// metrics-middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { MetricsService } from './metrics/metrics.service';

@Injectable()
export class MetricsMiddleware implements NestMiddleware {
  constructor(private readonly metricsService: MetricsService) {}

  use(req: Request, res: Response, next: NextFunction) {
    const startTime = Date.now();
    const originalSend = res.send;

    res.send = function (data) {
      const duration = Date.now() - startTime;
      const userId = req.user?.id; // Assuming user is attached to request

      if (userId) {
        // Record API performance metric
        metricsService
          .recordPerformanceMetric(userId, {
            category: 'api_response',
            operation: req.route?.path || req.path,
            duration,
            status: res.statusCode < 400 ? 'success' : 'error',
            endpoint: req.path,
            metadata: {
              method: req.method,
              statusCode: res.statusCode,
              userAgent: req.get('User-Agent'),
            },
          })
          .catch(console.error);
      }

      return originalSend.call(this, data);
    };

    next();
  }
}
```

Apply the middleware:

```typescript
// app.module.ts
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(MetricsMiddleware).forRoutes('*');
  }
}
```

## Frontend Implementation

### 1. Dashboard Integration

```typescript
// pages/dashboard/metrics.tsx
import React from 'react';
import { MetricsDashboard } from '@/components/metrics/MetricsDashboard';
import { RealTimeMetricsIndicator } from '@/components/metrics/RealTimeMetricsIndicator';
import { MetricType } from '@imagine-creator/shared';

export default function MetricsPage() {
  return (
    <div className="container mx-auto p-6 space-y-6">
      <h1 className="text-3xl font-bold">Metrics Dashboard</h1>

      {/* Real-time indicator */}
      <RealTimeMetricsIndicator
        subscribeToTypes={[MetricType.USAGE, MetricType.PERFORMANCE]}
        subscribeToCategories={['image_generation', 'api_response']}
        showRecentUpdates={true}
        maxRecentUpdates={5}
      />

      {/* Main dashboard */}
      <MetricsDashboard />
    </div>
  );
}
```

### 2. Client-Side Metric Recording

```typescript
// hooks/useMetricsTracking.ts
import { useCallback } from 'react';
import { useMetrics } from '@/hooks/useMetrics';

export const useMetricsTracking = () => {
  const { recordUsageMetric, recordActivityMetric } = useMetrics({
    startDate: new Date(),
    endDate: new Date(),
  });

  const trackPageView = useCallback(
    async (page: string, referrer?: string) => {
      await recordActivityMetric({
        category: 'user_session',
        activity: 'page_view',
        duration: 1,
        sessionId: sessionStorage.getItem('sessionId') || undefined,
        userAgent: navigator.userAgent,
        metadata: {
          page,
          referrer,
          timestamp: new Date().toISOString(),
        },
      });
    },
    [recordActivityMetric]
  );

  const trackFeatureUsage = useCallback(
    async (feature: string, action: string, metadata?: any) => {
      await recordUsageMetric({
        category: feature,
        action,
        value: 1,
        metadata,
      });
    },
    [recordUsageMetric]
  );

  const trackButtonClick = useCallback(
    async (buttonId: string, context?: string) => {
      await recordUsageMetric({
        category: 'ui_interaction',
        action: 'button_click',
        value: 1,
        metadata: {
          buttonId,
          context,
          timestamp: new Date().toISOString(),
        },
      });
    },
    [recordUsageMetric]
  );

  return {
    trackPageView,
    trackFeatureUsage,
    trackButtonClick,
  };
};
```

### 3. Automatic Page View Tracking

```typescript
// hooks/usePageTracking.ts
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useMetricsTracking } from './useMetricsTracking';

export const usePageTracking = () => {
  const router = useRouter();
  const { trackPageView } = useMetricsTracking();

  useEffect(() => {
    const handleRouteChange = (url: string, { shallow }: any) => {
      if (!shallow) {
        trackPageView(url, document.referrer);
      }
    };

    router.events.on('routeChangeComplete', handleRouteChange);

    // Track initial page load
    trackPageView(router.asPath);

    return () => {
      router.events.off('routeChangeComplete', handleRouteChange);
    };
  }, [router, trackPageView]);
};
```

### 4. Component Usage Example

```typescript
// components/ImageGenerator.tsx
import React, { useState } from 'react';
import { useMetricsTracking } from '@/hooks/useMetricsTracking';

export const ImageGenerator: React.FC = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const { trackFeatureUsage } = useMetricsTracking();

  const handleGenerateImage = async (options: any) => {
    setIsGenerating(true);
    const startTime = Date.now();

    try {
      // Track feature usage
      await trackFeatureUsage('image_generation', 'generate_image', {
        template_id: options.templateId,
        style: options.style,
        resolution: options.resolution,
      });

      // Your image generation logic here
      const result = await generateImage(options);

      // Track successful generation
      await trackFeatureUsage('image_generation', 'generation_success', {
        duration: Date.now() - startTime,
        template_id: options.templateId,
      });

      return result;
    } catch (error) {
      // Track failed generation
      await trackFeatureUsage('image_generation', 'generation_error', {
        duration: Date.now() - startTime,
        error: error.message,
      });

      throw error;
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div>
      {/* Your component UI */}
      <button onClick={() => handleGenerateImage(options)}>
        Generate Image
      </button>
    </div>
  );
};
```

## Real-Time Updates

### 1. Frontend Real-Time Integration

```typescript
// components/LiveMetricsWidget.tsx
import React, { useEffect, useState } from 'react';
import { useRealTimeMetrics } from '@/hooks/useRealTimeMetrics';
import { MetricType } from '@imagine-creator/shared';

export const LiveMetricsWidget: React.FC = () => {
  const [recentMetrics, setRecentMetrics] = useState<any[]>([]);

  const { isConnected, lastUpdate, subscribe } = useRealTimeMetrics({
    onMetricUpdate: (update) => {
      setRecentMetrics(prev => [update, ...prev.slice(0, 9)]); // Keep last 10
    },
    onConnectionStatusChange: (connected) => {
      console.log(`Metrics WebSocket ${connected ? 'connected' : 'disconnected'}`);
    },
  });

  useEffect(() => {
    if (isConnected) {
      // Subscribe to specific metrics
      subscribe([MetricType.USAGE, MetricType.PERFORMANCE]);
    }
  }, [isConnected, subscribe]);

  return (
    <div className="bg-white p-4 rounded-lg shadow">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Live Metrics</h3>
        <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
      </div>

      <div className="space-y-2">
        {recentMetrics.map((metric, index) => (
          <div key={index} className="text-sm p-2 bg-gray-50 rounded">
            <span className="font-medium">{metric.category}</span>
            <span className="text-gray-600 ml-2">{metric.action}</span>
            <span className="text-gray-500 ml-2 text-xs">
              {new Date(metric.timestamp).toLocaleTimeString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
```

### 2. Dashboard Real-Time Updates

```typescript
// components/MetricsDashboardWithRealTime.tsx
import React, { useEffect } from 'react';
import { MetricsDashboard } from './MetricsDashboard';
import { useRealTimeMetrics } from '@/hooks/useRealTimeMetrics';
import { useMetrics } from '@/hooks/useMetrics';

export const MetricsDashboardWithRealTime: React.FC = () => {
  const { refetch } = useMetrics({
    startDate: new Date(Date.now() - 24 * 60 * 60 * 1000),
    endDate: new Date(),
  });

  const { subscribe } = useRealTimeMetrics({
    onMetricUpdate: () => {
      // Refetch dashboard data when new metrics arrive
      refetch();
    },
    autoRefresh: true,
  });

  useEffect(() => {
    // Subscribe to all metric types for dashboard updates
    subscribe();
  }, [subscribe]);

  return <MetricsDashboard />;
};
```

## Data Export and Reporting

### 1. Scheduled Exports

```typescript
// services/metrics-report.service.ts
import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { MetricsService } from './metrics.service';
import { MetricsExportService } from './services/metrics-export.service';
import { EmailService } from '../email/email.service';

@Injectable()
export class MetricsReportService {
  constructor(
    private readonly metricsService: MetricsService,
    private readonly exportService: MetricsExportService,
    private readonly emailService: EmailService
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_6AM)
  async generateDailyReport() {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);

    const endDate = new Date(yesterday);
    endDate.setHours(23, 59, 59, 999);

    // Get system-wide metrics
    const metrics = await this.metricsService.queryMetrics({
      startDate: yesterday,
      endDate,
    });

    // Export as Excel
    const exportResult = await this.exportService.exportMetrics(metrics, {
      format: 'xlsx',
      filename: `daily-report-${yesterday.toISOString().split('T')[0]}.xlsx`,
    });

    // Send email to admins
    await this.emailService.sendDailyReport(exportResult);
  }

  @Cron(CronExpression.EVERY_1ST_DAY_OF_MONTH_AT_MIDNIGHT)
  async generateMonthlyReport() {
    const lastMonth = new Date();
    lastMonth.setMonth(lastMonth.getMonth() - 1);
    lastMonth.setDate(1);
    lastMonth.setHours(0, 0, 0, 0);

    const endDate = new Date(lastMonth);
    endDate.setMonth(endDate.getMonth() + 1);
    endDate.setDate(0);
    endDate.setHours(23, 59, 59, 999);

    // Generate comprehensive monthly report
    const aggregatedMetrics = await this.metricsService.getAggregatedMetrics(
      'DAY',
      lastMonth,
      endDate
    );

    // Export and distribute
    const exportResult = await this.exportService.exportMetrics(
      aggregatedMetrics,
      {
        format: 'xlsx',
        filename: `monthly-report-${lastMonth.getFullYear()}-${lastMonth.getMonth() + 1}.xlsx`,
      }
    );

    await this.emailService.sendMonthlyReport(exportResult);
  }
}
```

### 2. Custom Report Generation

```typescript
// components/CustomReportGenerator.tsx
import React, { useState } from 'react';
import { useMetrics } from '@/hooks/useMetrics';
import { MetricType, AggregationPeriod } from '@imagine-creator/shared';

export const CustomReportGenerator: React.FC = () => {
  const [config, setConfig] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    endDate: new Date(),
    types: [MetricType.USAGE],
    categories: [],
    format: 'xlsx' as const,
    aggregationPeriod: AggregationPeriod.DAY,
  });

  const { exportMetrics, isLoading } = useMetrics({
    startDate: config.startDate,
    endDate: config.endDate,
  });

  const handleGenerateReport = async () => {
    await exportMetrics(config.format, {
      startDate: config.startDate,
      endDate: config.endDate,
      types: config.types,
      categories: config.categories,
    });
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Custom Report Generator</h3>

      {/* Date range picker */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label>Start Date</label>
          <input
            type="date"
            value={config.startDate.toISOString().split('T')[0]}
            onChange={(e) => setConfig(prev => ({
              ...prev,
              startDate: new Date(e.target.value)
            }))}
          />
        </div>
        <div>
          <label>End Date</label>
          <input
            type="date"
            value={config.endDate.toISOString().split('T')[0]}
            onChange={(e) => setConfig(prev => ({
              ...prev,
              endDate: new Date(e.target.value)
            }))}
          />
        </div>
      </div>

      {/* Metric types selection */}
      <div>
        <label>Metric Types</label>
        <div className="space-x-2">
          {Object.values(MetricType).map(type => (
            <label key={type} className="inline-flex items-center">
              <input
                type="checkbox"
                checked={config.types.includes(type)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setConfig(prev => ({
                      ...prev,
                      types: [...prev.types, type]
                    }));
                  } else {
                    setConfig(prev => ({
                      ...prev,
                      types: prev.types.filter(t => t !== type)
                    }));
                  }
                }}
              />
              <span className="ml-1">{type}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Export format */}
      <div>
        <label>Export Format</label>
        <select
          value={config.format}
          onChange={(e) => setConfig(prev => ({
            ...prev,
            format: e.target.value as any
          }))}
        >
          <option value="xlsx">Excel (XLSX)</option>
          <option value="csv">CSV</option>
          <option value="json">JSON</option>
        </select>
      </div>

      <button
        onClick={handleGenerateReport}
        disabled={isLoading}
        className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
      >
        {isLoading ? 'Generating...' : 'Generate Report'}
      </button>
    </div>
  );
};
```

## Performance Optimization

### 1. Database Indexing

Ensure proper database indexing for performance:

```sql
-- Create indexes for common query patterns
CREATE INDEX idx_user_metric_user_id ON user_metric (user_id);
CREATE INDEX idx_user_metric_timestamp ON user_metric (timestamp);
CREATE INDEX idx_user_metric_type ON user_metric (type);
CREATE INDEX idx_user_metric_category ON user_metric (category);
CREATE INDEX idx_user_metric_user_timestamp ON user_metric (user_id, timestamp);
CREATE INDEX idx_user_metric_type_category ON user_metric (type, category);

-- Composite indexes for common filter combinations
CREATE INDEX idx_user_metric_user_type_timestamp ON user_metric (user_id, type, timestamp);
CREATE INDEX idx_user_metric_category_timestamp ON user_metric (category, timestamp);
```

### 2. Caching Strategy

```typescript
// metrics-cache.service.ts
import { Injectable } from '@nestjs/common';
import { Redis } from 'ioredis';

@Injectable()
export class MetricsCacheService {
  constructor(private readonly redis: Redis) {}

  async getCachedSummary(userId: string, startDate: Date, endDate: Date) {
    const key = `metrics:summary:${userId}:${startDate.toISOString()}:${endDate.toISOString()}`;
    const cached = await this.redis.get(key);

    if (cached) {
      return JSON.parse(cached);
    }

    return null;
  }

  async setCachedSummary(
    userId: string,
    startDate: Date,
    endDate: Date,
    summary: any,
    ttl: number = 300 // 5 minutes
  ) {
    const key = `metrics:summary:${userId}:${startDate.toISOString()}:${endDate.toISOString()}`;
    await this.redis.setex(key, ttl, JSON.stringify(summary));
  }

  async invalidateUserCache(userId: string) {
    const pattern = `metrics:summary:${userId}:*`;
    const keys = await this.redis.keys(pattern);

    if (keys.length > 0) {
      await this.redis.del(...keys);
    }
  }
}
```

### 3. Batch Processing

```typescript
// metrics-batch.service.ts
import { Injectable } from '@nestjs/common';
import { Queue } from 'bull';

@Injectable()
export class MetricsBatchService {
  private batchQueue: any[] = [];
  private batchSize = 100;
  private flushInterval = 5000; // 5 seconds

  constructor() {
    // Set up periodic flush
    setInterval(() => {
      this.flushBatch();
    }, this.flushInterval);
  }

  addToBatch(metric: any) {
    this.batchQueue.push(metric);

    if (this.batchQueue.length >= this.batchSize) {
      this.flushBatch();
    }
  }

  private async flushBatch() {
    if (this.batchQueue.length === 0) return;

    const batch = this.batchQueue.splice(0, this.batchSize);

    try {
      // Bulk insert metrics
      await this.bulkInsertMetrics(batch);
    } catch (error) {
      console.error('Failed to flush metrics batch:', error);
      // Re-add failed metrics to queue
      this.batchQueue.unshift(...batch);
    }
  }

  private async bulkInsertMetrics(metrics: any[]) {
    // Implementation for bulk insert
    // This could use repository.save(metrics) or raw SQL for better performance
  }
}
```

## Testing

### 1. Unit Testing

```typescript
// metrics.service.spec.ts
describe('MetricsService', () => {
  // Implementation shown in previous test files
});
```

### 2. Integration Testing

```typescript
// metrics-api.integration.spec.ts
describe('Metrics API', () => {
  // Implementation shown in previous test files
});
```

### 3. Load Testing

```bash
# Install artillery for load testing
npm install -g artillery

# Create load test config
# artillery.yml
config:
  target: 'http://localhost:8095'
  phases:
    - duration: 60
      arrivalRate: 10
scenarios:
  - name: "Record metrics"
    requests:
      - post:
          url: "/api/metrics/usage"
          headers:
            Authorization: "Bearer YOUR_TEST_TOKEN"
          json:
            category: "test_category"
            action: "test_action"
            value: 1

# Run load test
artillery run artillery.yml
```

## Monitoring and Alerting

### 1. Health Checks

```typescript
// metrics-health.controller.ts
import { Controller, Get } from '@nestjs/common';
import {
  HealthCheck,
  HealthCheckService,
  TypeOrmHealthIndicator,
} from '@nestjs/terminus';

@Controller('metrics/health')
export class MetricsHealthController {
  constructor(
    private health: HealthCheckService,
    private db: TypeOrmHealthIndicator
  ) {}

  @Get()
  @HealthCheck()
  check() {
    return this.health.check([
      () => this.db.pingCheck('database'),
      () => this.checkMetricsService(),
    ]);
  }

  private async checkMetricsService() {
    // Custom health check for analytics service
    return { metrics: { status: 'up' } };
  }
}
```

### 2. Metrics Collection for Monitoring

```typescript
// monitoring.service.ts
import { Injectable } from '@nestjs/common';
import { MetricsService } from './metrics.service';

@Injectable()
export class MonitoringService {
  constructor(private readonly metricsService: MetricsService) {}

  async collectSystemMetrics() {
    // CPU usage
    await this.metricsService.recordSystemMetric({
      category: 'system_performance',
      component: 'cpu_usage',
      value: await this.getCpuUsage(),
      unit: 'percentage',
      threshold: 80,
    });

    // Memory usage
    await this.metricsService.recordSystemMetric({
      category: 'system_performance',
      component: 'memory_usage',
      value: await this.getMemoryUsage(),
      unit: 'percentage',
      threshold: 85,
    });

    // Database connection pool
    await this.metricsService.recordSystemMetric({
      category: 'database',
      component: 'connection_pool',
      value: await this.getDbConnectionCount(),
      unit: 'count',
      threshold: 90,
    });
  }

  private async getCpuUsage(): Promise<number> {
    // Implementation to get CPU usage
    return 0;
  }

  private async getMemoryUsage(): Promise<number> {
    // Implementation to get memory usage
    return 0;
  }

  private async getDbConnectionCount(): Promise<number> {
    // Implementation to get DB connection count
    return 0;
  }
}
```

## Troubleshooting

### Common Issues

1. **WebSocket Connection Issues**
   - Check JWT token validity
   - Verify CORS configuration
   - Ensure WebSocket port is accessible

2. **High Database Load**
   - Implement batching for high-frequency metrics
   - Add proper database indexes
   - Consider archiving old data

3. **Memory Leaks in Real-time Updates**
   - Properly cleanup WebSocket connections
   - Limit the number of cached metrics on frontend
   - Implement connection pooling

4. **Export Timeouts**
   - Implement pagination for large exports
   - Use background jobs for large datasets
   - Add progress indicators

### Debug Mode

Enable debug logging:

```env
DEBUG=metrics:*
LOG_LEVEL=debug
```

### Performance Monitoring

```typescript
// metrics-profiler.service.ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class MetricsProfilerService {
  async profileQuery(queryFunction: () => Promise<any>) {
    const startTime = process.hrtime.bigint();
    const startMemory = process.memoryUsage();

    const result = await queryFunction();

    const endTime = process.hrtime.bigint();
    const endMemory = process.memoryUsage();

    const duration = Number(endTime - startTime) / 1000000; // Convert to milliseconds
    const memoryUsed = endMemory.heapUsed - startMemory.heapUsed;

    console.log(`Query took ${duration}ms and used ${memoryUsed} bytes`);

    return result;
  }
}
```

This implementation guide provides a comprehensive foundation for implementing
the metrics system. Adjust the configurations and implementations based on your
specific requirements and infrastructure setup.
