# Analytics API Documentation

## Overview

The Analytics API provides comprehensive tracking and analytics capabilities for
the ImagineCreator platform. It allows users to record, query, aggregate, and
export various types of analytics including usage, performance, user activity,
and system analytics.

## Base URL

```
http://localhost:8095/api/metrics
```

## Authentication

All endpoints require JWT authentication via the `Authorization` header:

```
Authorization: Bearer <jwt_token>
```

## Metric Types

The system supports four types of metrics:

- **USAGE**: Tracks feature usage and user actions
- **PERFORMANCE**: Tracks system performance and response times
- **USER_ACTIVITY**: Tracks user behavior and session data
- **SYSTEM**: Tracks system-level metrics (CPU, memory, etc.)

## Endpoints

### Record Usage Metric

Record a usage metric for the authenticated user.

**POST** `/usage`

#### Request Body

```json
{
  "category": "string", // Required: Category of the usage metric
  "action": "string", // Required: Action performed
  "value": "number", // Required: Numeric value (positive)
  "metadata": "object" // Optional: Additional metadata
}
```

#### Example Request

```json
{
  "category": "image_generation",
  "action": "generate_image",
  "value": 1,
  "metadata": {
    "template_id": "template-123",
    "style": "realistic",
    "resolution": "1024x1024"
  }
}
```

#### Response

```json
{
  "message": "Usage metric recorded successfully"
}
```

#### Status Codes

- `201 Created`: Metric recorded successfully
- `400 Bad Request`: Invalid request data
- `401 Unauthorized`: Missing or invalid authentication

---

### Record Performance Metric

Record a performance metric for the authenticated user.

**POST** `/performance`

#### Request Body

```json
{
  "category": "string", // Required: Category of the performance metric
  "operation": "string", // Required: Operation being measured
  "duration": "number", // Required: Duration in milliseconds (positive)
  "status": "string", // Required: Status of the operation
  "endpoint": "string", // Optional: API endpoint
  "metadata": "object" // Optional: Additional metadata
}
```

#### Example Request

```json
{
  "category": "api_response",
  "operation": "image_generation",
  "duration": 1500,
  "status": "success",
  "endpoint": "/api/v1/generate",
  "metadata": {
    "user_agent": "Mozilla/5.0",
    "server": "web-01"
  }
}
```

#### Response

```json
{
  "message": "Performance metric recorded successfully"
}
```

---

### Record Activity Metric

Record a user activity metric for the authenticated user.

**POST** `/activity`

#### Request Body

```json
{
  "category": "string", // Required: Category of the activity metric
  "activity": "string", // Required: Activity performed
  "duration": "number", // Optional: Duration in seconds
  "sessionId": "string", // Optional: Session identifier
  "userAgent": "string", // Optional: User agent string
  "ipAddress": "string", // Optional: IP address
  "metadata": "object" // Optional: Additional metadata
}
```

#### Example Request

```json
{
  "category": "user_session",
  "activity": "page_view",
  "duration": 300,
  "sessionId": "sess_12345",
  "userAgent": "Mozilla/5.0",
  "ipAddress": "192.168.1.1",
  "metadata": {
    "page": "/dashboard",
    "referrer": "/home"
  }
}
```

#### Response

```json
{
  "message": "Activity metric recorded successfully"
}
```

---

### Record System Metric

Record a system metric (admin only).

**POST** `/system`

#### Request Body

```json
{
  "category": "string", // Required: Category of the system metric
  "component": "string", // Required: System component being measured
  "value": "number", // Required: Numeric value (positive)
  "unit": "string", // Optional: Unit of measurement
  "threshold": "number", // Optional: Threshold value for alerts
  "metadata": "object" // Optional: Additional metadata
}
```

#### Example Request

```json
{
  "category": "system_performance",
  "component": "cpu_usage",
  "value": 75.5,
  "unit": "percentage",
  "threshold": 80,
  "metadata": {
    "server": "web-01",
    "region": "us-east-1"
  }
}
```

#### Response

```json
{
  "message": "System metric recorded successfully"
}
```

#### Status Codes

- `201 Created`: Metric recorded successfully
- `400 Bad Request`: Invalid request data
- `401 Unauthorized`: Missing or invalid authentication
- `403 Forbidden`: Insufficient permissions (admin required)

---

### Query Metrics

Query metrics with filtering and pagination.

**GET** `/query`

#### Query Parameters

| Parameter    | Type                     | Required | Description                                           |
| ------------ | ------------------------ | -------- | ----------------------------------------------------- |
| `startDate`  | string (ISO 8601)        | Yes      | Start date for the query                              |
| `endDate`    | string (ISO 8601)        | Yes      | End date for the query                                |
| `types`      | string (comma-separated) | No       | Metric types to filter by                             |
| `categories` | string (comma-separated) | No       | Categories to filter by                               |
| `actions`    | string (comma-separated) | No       | Actions to filter by                                  |
| `limit`      | number                   | No       | Maximum number of results (max 1000)                  |
| `offset`     | number                   | No       | Number of results to skip                             |
| `orderBy`    | string                   | No       | Order by timestamp (`ASC` or `DESC`, default: `DESC`) |

#### Example Request

```
GET /query?startDate=2024-01-01T00:00:00Z&endDate=2024-01-31T23:59:59Z&types=USAGE,PERFORMANCE&categories=image_generation&limit=100
```

#### Response

```json
[
  {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "userId": "user-123",
    "type": "USAGE",
    "category": "image_generation",
    "action": "generate_image",
    "value": 1,
    "metadata": {
      "template_id": "template-123"
    },
    "timestamp": "2024-01-15T10:30:00Z"
  }
]
```

---

### Get Aggregated Metrics

Get aggregated metrics for a specific period.

**GET** `/aggregated`

#### Query Parameters

| Parameter    | Type                     | Required | Description                                         |
| ------------ | ------------------------ | -------- | --------------------------------------------------- |
| `period`     | string                   | Yes      | Aggregation period (`HOUR`, `DAY`, `WEEK`, `MONTH`) |
| `startDate`  | string (ISO 8601)        | Yes      | Start date for aggregation                          |
| `endDate`    | string (ISO 8601)        | Yes      | End date for aggregation                            |
| `types`      | string (comma-separated) | No       | Metric types to filter by                           |
| `categories` | string (comma-separated) | No       | Categories to filter by                             |
| `actions`    | string (comma-separated) | No       | Actions to filter by                                |

#### Example Request

```
GET /aggregated?period=DAY&startDate=2024-01-01T00:00:00Z&endDate=2024-01-31T23:59:59Z&types=USAGE
```

#### Response

```json
[
  {
    "period": "2024-01-15T00:00:00Z",
    "type": "USAGE",
    "category": "image_generation",
    "statistics": {
      "count": 25,
      "average": 1.2,
      "total": 30,
      "minimum": 1,
      "maximum": 3
    }
  }
]
```

---

### Get User Metrics Summary

Get a summary of metrics for the authenticated user.

**GET** `/summary`

#### Query Parameters

| Parameter   | Type              | Required | Description                |
| ----------- | ----------------- | -------- | -------------------------- |
| `startDate` | string (ISO 8601) | Yes      | Start date for the summary |
| `endDate`   | string (ISO 8601) | Yes      | End date for the summary   |

#### Example Request

```
GET /summary?startDate=2024-01-01T00:00:00Z&endDate=2024-01-31T23:59:59Z
```

#### Response

```json
{
  "userId": "user-123",
  "period": {
    "startDate": "2024-01-01T00:00:00Z",
    "endDate": "2024-01-31T23:59:59Z"
  },
  "usage": [
    {
      "category": "image_generation",
      "count": 50,
      "total": 50
    },
    {
      "category": "template_usage",
      "count": 25,
      "total": 25
    }
  ],
  "activity": {
    "activeDays": 15,
    "totalActivities": 100,
    "averageSessionDuration": 1800
  }
}
```

---

### Export Metrics

Export metrics in various formats.

**GET** `/export`

#### Query Parameters

| Parameter    | Type                     | Required | Description                                            |
| ------------ | ------------------------ | -------- | ------------------------------------------------------ |
| `format`     | string                   | No       | Export format (`json`, `csv`, `xlsx`, default: `json`) |
| `startDate`  | string (ISO 8601)        | Yes      | Start date for export                                  |
| `endDate`    | string (ISO 8601)        | Yes      | End date for export                                    |
| `types`      | string (comma-separated) | No       | Metric types to include                                |
| `categories` | string (comma-separated) | No       | Categories to include                                  |
| `filename`   | string                   | No       | Custom filename for the export                         |

#### Example Request

```
GET /export?format=csv&startDate=2024-01-01T00:00:00Z&endDate=2024-01-31T23:59:59Z&types=USAGE
```

#### Response

The response will be a file download with appropriate headers:

```
Content-Type: text/csv (or application/json, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet)
Content-Disposition: attachment; filename="metrics-export-2024-01-15T10-30-00.csv"
```

---

## Admin Endpoints

### Get System Metrics

Get system-wide metrics (admin only).

**GET** `/admin/system`

#### Query Parameters

| Parameter   | Type              | Required | Description                         |
| ----------- | ----------------- | -------- | ----------------------------------- |
| `startDate` | string (ISO 8601) | Yes      | Start date for the query            |
| `endDate`   | string (ISO 8601) | Yes      | End date for the query              |
| `period`    | string            | No       | Aggregation period (default: `DAY`) |

#### Response

```json
[
  {
    "period": "2024-01-15T00:00:00Z",
    "type": "SYSTEM",
    "category": "system_performance",
    "statistics": {
      "count": 1440,
      "average": 45.2,
      "total": 65088,
      "minimum": 20.1,
      "maximum": 89.7
    }
  }
]
```

---

### Cleanup Old Metrics

Clean up old metrics data (admin only).

**POST** `/admin/cleanup`

#### Query Parameters

| Parameter       | Type   | Required | Description                             |
| --------------- | ------ | -------- | --------------------------------------- |
| `retentionDays` | number | No       | Number of days to retain (default: 365) |

#### Response

```json
{
  "message": "Old metrics cleaned up successfully",
  "deletedCount": 15000
}
```

---

## WebSocket API

### Connection

Connect to real-time metrics updates via WebSocket.

**WebSocket** `/metrics` (namespace)

#### Authentication

Include the JWT token in the auth payload:

```javascript
const socket = io('/metrics', {
  auth: {
    token: 'your-jwt-token',
  },
});
```

#### Events

##### Client to Server

**subscribe_metrics** Subscribe to specific metric types and categories.

```javascript
socket.emit('subscribe_metrics', {
  types: ['USAGE', 'PERFORMANCE'],
  categories: ['image_generation', 'api_response'],
});
```

**unsubscribe_metrics** Unsubscribe from all metrics.

```javascript
socket.emit('unsubscribe_metrics');
```

**get_live_stats** Request current live statistics.

```javascript
socket.emit('get_live_stats');
```

**ping** Send a ping to check connection.

```javascript
socket.emit('ping');
```

##### Server to Client

**connected** Acknowledgment of successful connection.

```javascript
socket.on('connected', data => {
  console.log(data.message); // "Successfully connected to metrics updates"
  console.log(data.userId); // "user-123"
});
```

**metric_update** Real-time metric update for user metrics.

```javascript
socket.on('metric_update', data => {
  console.log(data.type); // "USAGE"
  console.log(data.category); // "image_generation"
  console.log(data.action); // "generate_image"
  console.log(data.value); // 1
  console.log(data.timestamp); // "2024-01-15T10:30:00Z"
});
```

**system_metric_update** Real-time system metric update.

```javascript
socket.on('system_metric_update', data => {
  console.log(data.type); // "SYSTEM"
  console.log(data.category); // "system_performance"
  console.log(data.action); // "cpu_usage"
  console.log(data.value); // 75.5
});
```

**live_stats** Live statistics for the user.

```javascript
socket.on('live_stats', data => {
  console.log(data.userId); // "user-123"
  console.log(data.stats); // { totalMetrics: 100, recentActivity: 5, ... }
});
```

**subscription_updated** Confirmation of subscription changes.

```javascript
socket.on('subscription_updated', data => {
  console.log(data.types); // ["USAGE", "PERFORMANCE"]
  console.log(data.categories); // ["image_generation"]
});
```

**pong** Response to ping.

```javascript
socket.on('pong', data => {
  console.log(data.timestamp); // "2024-01-15T10:30:00Z"
  console.log(data.clientId); // "socket-123"
});
```

**error** Error message.

```javascript
socket.on('error', data => {
  console.log(data.message); // Error description
});
```

---

## Error Responses

All endpoints return standardized error responses:

### 400 Bad Request

```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "error": "Bad Request"
}
```

### 401 Unauthorized

```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Unauthorized"
}
```

### 404 Not Found

```json
{
  "statusCode": 404,
  "message": "Resource not found",
  "error": "Not Found"
}
```

### 500 Internal Server Error

```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "error": "Internal Server Error"
}
```

---

## Rate Limiting

The API implements rate limiting to prevent abuse:

- **Recording endpoints**: 100 requests per minute per user
- **Query endpoints**: 50 requests per minute per user
- **Export endpoints**: 10 requests per minute per user

Rate limit headers are included in responses:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1642678800
```

---

## Data Retention

- **User metrics**: Retained for 2 years by default
- **System metrics**: Retained for 1 year by default
- **Performance metrics**: Retained for 6 months by default
- **Activity metrics**: Retained for 1 year by default

Retention policies can be configured per metric type.

---

## Examples

### JavaScript/TypeScript Client Example

```typescript
import axios from 'axios';
import { io } from 'socket.io-client';

class MetricsClient {
  private baseURL = 'http://localhost:8095/api/metrics';
  private token: string;
  private socket: any;

  constructor(token: string) {
    this.token = token;
  }

  // Record a usage metric
  async recordUsage(metric: {
    category: string;
    action: string;
    value: number;
    metadata?: any;
  }) {
    await axios.post(`${this.baseURL}/usage`, metric, {
      headers: { Authorization: `Bearer ${this.token}` },
    });
  }

  // Query metrics
  async queryMetrics(options: {
    startDate: Date;
    endDate: Date;
    types?: string[];
    categories?: string[];
    limit?: number;
  }) {
    const params = new URLSearchParams({
      startDate: options.startDate.toISOString(),
      endDate: options.endDate.toISOString(),
      ...(options.types && { types: options.types.join(',') }),
      ...(options.categories && { categories: options.categories.join(',') }),
      ...(options.limit && { limit: options.limit.toString() }),
    });

    const response = await axios.get(`${this.baseURL}/query?${params}`, {
      headers: { Authorization: `Bearer ${this.token}` },
    });

    return response.data;
  }

  // Connect to real-time updates
  connectRealTime() {
    this.socket = io('/metrics', {
      auth: { token: this.token },
    });

    this.socket.on('metric_update', (data: any) => {
      console.log('New metric:', data);
    });

    return this.socket;
  }

  // Export metrics
  async exportMetrics(
    format: 'json' | 'csv' | 'xlsx',
    options: {
      startDate: Date;
      endDate: Date;
      types?: string[];
    }
  ) {
    const params = new URLSearchParams({
      format,
      startDate: options.startDate.toISOString(),
      endDate: options.endDate.toISOString(),
      ...(options.types && { types: options.types.join(',') }),
    });

    const response = await axios.get(`${this.baseURL}/export?${params}`, {
      headers: { Authorization: `Bearer ${this.token}` },
      responseType: 'blob',
    });

    // Handle file download
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const a = document.createElement('a');
    a.href = url;
    a.download = `metrics-export.${format}`;
    a.click();
  }
}
```

### cURL Examples

**Record a usage metric:**

```bash
curl -X POST http://localhost:8095/api/metrics/usage \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "category": "image_generation",
    "action": "generate_image",
    "value": 1,
    "metadata": {"template_id": "template-123"}
  }'
```

**Query metrics:**

```bash
curl "http://localhost:8095/api/metrics/query?startDate=2024-01-01T00:00:00Z&endDate=2024-01-31T23:59:59Z&types=USAGE&limit=10" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

**Export metrics as CSV:**

```bash
curl "http://localhost:8095/api/metrics/export?format=csv&startDate=2024-01-01T00:00:00Z&endDate=2024-01-31T23:59:59Z" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -o metrics-export.csv
```

---

## Best Practices

1. **Batch metric recording**: For high-frequency metrics, consider batching
   requests to reduce API calls.

2. **Use appropriate aggregation periods**: Choose the right aggregation period
   for your use case to balance detail and performance.

3. **Implement client-side caching**: Cache metrics data on the client side to
   reduce API calls for dashboard views.

4. **Monitor rate limits**: Implement exponential backoff when rate limits are
   hit.

5. **Use WebSocket for real-time updates**: For dashboards requiring real-time
   data, use the WebSocket API instead of polling.

6. **Include meaningful metadata**: Add relevant metadata to metrics for better
   analysis and debugging.

7. **Regular data cleanup**: Use the cleanup endpoint regularly to maintain
   database performance.

8. **Export large datasets**: For large date ranges, use the export
   functionality instead of query endpoints.
