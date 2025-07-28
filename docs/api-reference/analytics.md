# Analytics API Documentation

## Overview

The Analytics API provides comprehensive analytics and usage tracking
capabilities for the ImagineCreator platform. This independent service collects,
processes, and exposes user activity metrics, system performance data, and
business intelligence insights.

## Service Information

- **Service Name**: Analytics Service
- **Version**: v1.0
- **Port**: 8095
- **Base URL**: `/api/v1/analytics`
- **Health Check**: `GET /health`
- **OpenAPI Documentation**: `/api-docs`

## Data Models

### User Metrics

```typescript
interface UserMetrics {
  userId: string;
  period: MetricPeriod;
  imageGeneration: {
    total: number;
    successful: number;
    failed: number;
    averageProcessingTime: number;
  };
  apiUsage: {
    totalCalls: number;
    successRate: number;
    errorRate: number;
  };
  storageUsage: {
    totalBytes: number;
    imagesCount: number;
    averageImageSize: number;
  };
  sessionMetrics: {
    totalSessions: number;
    averageSessionDuration: number;
    uniqueDevices: number;
  };
  timestamp: Date;
}

enum MetricPeriod {
  HOUR = 'hour',
  DAY = 'day',
  WEEK = 'week',
  MONTH = 'month',
  YEAR = 'year',
}
```

### System Metrics

```typescript
interface SystemMetrics {
  timestamp: Date;
  services: {
    [serviceName: string]: {
      status: 'healthy' | 'degraded' | 'down';
      responseTime: number;
      errorRate: number;
      requestCount: number;
    };
  };
  infrastructure: {
    cpu: number;
    memory: number;
    disk: number;
    network: number;
  };
  database: {
    connections: number;
    queryTime: number;
    deadlocks: number;
  };
}
```

## User Analytics Endpoints

### Get User Analytics

```http
GET /api/v1/analytics/users/{userId}
Authorization: Bearer <access-token>
Query Parameters:
  - period: hour|day|week|month|year
  - startDate: ISO date string
  - endDate: ISO date string
  - granularity: hour|day|week
```

**Example Request**:

```http
GET /api/v1/analytics/users/user_123456?period=week&granularity=day
```

**Response Example**:

```json
{
  "success": true,
  "data": {
    "userId": "user_123456",
    "period": "week",
    "metrics": [
      {
        "date": "2025-07-19",
        "imageGeneration": {
          "total": 45,
          "successful": 42,
          "failed": 3,
          "averageProcessingTime": 3.2
        },
        "apiUsage": {
          "totalCalls": 156,
          "successRate": 0.98,
          "errorRate": 0.02
        },
        "storageUsage": {
          "totalBytes": 157286400,
          "imagesCount": 42,
          "averageImageSize": 3744438
        }
      }
    ],
    "summary": {
      "totalImages": 289,
      "successRate": 0.95,
      "totalStorageUsed": 1073741824
    }
  }
}
```

### Get Current User Analytics

```http
GET /api/v1/analytics/profile
Authorization: Bearer <access-token>
```

### Export User Analytics

```http
GET /api/v1/analytics/users/{userId}/export
Authorization: Bearer <access-token>
Query Parameters:
  - format: json|csv|xlsx
  - period: day|week|month|year
  - startDate: ISO date string
  - endDate: ISO date string
```

**Example Request**:

```http
GET /api/v1/analytics/users/user_123456/export?format=csv&period=month
```

## System Analytics Endpoints (Admin)

### Get System Overview

```http
GET /api/v1/analytics/system/overview
Authorization: Bearer <admin-token>
```

**Response Example**:

```json
{
  "success": true,
  "data": {
    "timestamp": "2025-07-19T10:30:00Z",
    "services": {
      "api-gateway": {
        "status": "healthy",
        "responseTime": 45,
        "errorRate": 0.001,
        "requestCount": 15420
      },
      "user-service": {
        "status": "healthy",
        "responseTime": 23,
        "errorRate": 0.002,
        "requestCount": 8934
      },
      "generation-service": {
        "status": "degraded",
        "responseTime": 2340,
        "errorRate": 0.05,
        "requestCount": 4567
      }
    },
    "infrastructure": {
      "cpu": 68.5,
      "memory": 72.3,
      "disk": 45.2,
      "network": 234.5
    }
  }
}
```

### Get Service Analytics

```http
GET /api/v1/analytics/system/services/{serviceName}
Authorization: Bearer <admin-token>
Query Parameters:
  - timeRange: 1h|6h|24h|7d|30d
  - granularity: 1m|5m|1h|1d
```

### Get Platform Analytics

```http
GET /api/v1/analytics/platform/analytics
Authorization: Bearer <admin-token>
Query Parameters:
  - period: day|week|month|year
  - metrics: users,images,api_calls,storage
```

**Response Example**:

```json
{
  "success": true,
  "data": {
    "period": "month",
    "summary": {
      "totalUsers": 12543,
      "activeUsers": 8765,
      "totalImages": 156789,
      "totalApiCalls": 1234567,
      "totalStorage": "2.3TB"
    },
    "trends": {
      "userGrowth": 0.15,
      "imageGenerationGrowth": 0.23,
      "apiUsageGrowth": 0.18
    },
    "topUsers": [
      {
        "userId": "user_top1",
        "imagesGenerated": 1234,
        "apiCalls": 5678
      }
    ]
  }
}
```

## Real-time Analytics

### WebSocket Connection

```javascript
const ws = new WebSocket('wss://api.imagecreator.com/ws/analytics');

// Subscribe to user analytics
ws.send(
  JSON.stringify({
    type: 'subscribe',
    channel: 'user-analytics',
    userId: 'user_123456',
  })
);

// Subscribe to system analytics (admin only)
ws.send(
  JSON.stringify({
    type: 'subscribe',
    channel: 'system-analytics',
  })
);
```

### Real-time Updates

```json
{
  "type": "analytics-update",
  "channel": "user-analytics",
  "data": {
    "userId": "user_123456",
    "timestamp": "2025-07-19T10:30:00Z",
    "event": "image_generated",
    "details": {
      "imageId": "img_abc123",
      "processingTime": 3.4,
      "success": true
    }
  }
}
```

## Analytics Collection

### Record Custom Event

```http
POST /api/v1/analytics/events
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "eventType": "feature_used",
  "eventData": {
    "feature": "advanced_editor",
    "duration": 45.6,
    "success": true
  },
  "metadata": {
    "userAgent": "Mozilla/5.0...",
    "sessionId": "session_abc123"
  }
}
```

### Batch Record Events

```http
POST /api/v1/analytics/events/batch
Authorization: Bearer <access-token>
Content-Type: application/json

{
  "events": [
    {
      "timestamp": "2025-07-19T10:30:00Z",
      "eventType": "page_view",
      "eventData": { "page": "/dashboard" }
    },
    {
      "timestamp": "2025-07-19T10:31:00Z",
      "eventType": "button_click",
      "eventData": { "button": "generate_image" }
    }
  ]
}
```

## Error Codes

| Error Code                   | HTTP Status | Description               | Solution                     |
| ---------------------------- | ----------- | ------------------------- | ---------------------------- |
| `ANALYTICS_NOT_FOUND`        | 404         | Analytics data not found  | Check user ID and date range |
| `ANALYTICS_ACCESS_DENIED`    | 403         | Insufficient permissions  | Ensure proper authorization  |
| `ANALYTICS_INVALID_PERIOD`   | 400         | Invalid time period       | Use valid period values      |
| `ANALYTICS_INVALID_FORMAT`   | 400         | Invalid export format     | Use json, csv, or xlsx       |
| `ANALYTICS_RATE_LIMIT`       | 429         | Too many requests         | Reduce request frequency     |
| `ANALYTICS_PROCESSING_ERROR` | 500         | Internal processing error | Try again later              |

## Rate Limits

| Endpoint Category | Limit         | Time Window | Description            |
| ----------------- | ------------- | ----------- | ---------------------- |
| User Analytics    | 100 requests  | 1 hour      | Get user analytics     |
| Export            | 10 requests   | 1 hour      | Export operations      |
| Real-time         | 1000 messages | 1 hour      | WebSocket messages     |
| System Analytics  | 500 requests  | 1 hour      | Admin system analytics |
| Event Recording   | 1000 events   | 1 hour      | Custom event recording |

## Example Usage

### JavaScript/TypeScript Client

```typescript
import { AnalyticsAPI } from '@imagine-creator/api-sdk';

const analyticsAPI = new AnalyticsAPI({
  baseURL: 'https://api.imagecreator.com',
  apiKey: 'your-api-key',
});

// Get user analytics
const userAnalytics = await analyticsAPI.getUserAnalytics('user_123456', {
  period: 'week',
  granularity: 'day',
});

// Export analytics
const exportUrl = await analyticsAPI.exportAnalytics('user_123456', {
  format: 'csv',
  period: 'month',
});

// Record custom event
await analyticsAPI.recordEvent({
  eventType: 'feature_used',
  eventData: { feature: 'ai_enhancement' },
});

// Real-time analytics
const ws = analyticsAPI.subscribeToRealTime(update => {
  console.log('Analytics update:', update);
});
```

### cURL Examples

```bash
# Get user analytics
curl -X GET "https://api.imagecreator.com/api/v1/analytics/users/user_123456?period=week" \
  -H "Authorization: Bearer your-jwt-token"

# Export analytics as CSV
curl -X GET "https://api.imagecreator.com/api/v1/analytics/users/user_123456/export?format=csv&period=month" \
  -H "Authorization: Bearer your-jwt-token"

# Record custom event
curl -X POST https://api.imagecreator.com/api/v1/analytics/events \
  -H "Authorization: Bearer your-jwt-token" \
  -H "Content-Type: application/json" \
  -d '{
    "eventType": "feature_used",
    "eventData": {
      "feature": "advanced_editor",
      "success": true
    }
  }'
```

## Related Documentation

- [Analytics Dashboard Guide](../features/analytics-dashboard.md)
- [Real-time Metrics Implementation](../technical/real-time-metrics.md)
- [Data Privacy and Retention](../security/data-privacy.md)
- [API Gateway Configuration](./api-gateway.md)

---

**Service Owner**: Analytics Team  
**Documentation Version**: v1.0  
**Last Updated**: 2025-07-19
