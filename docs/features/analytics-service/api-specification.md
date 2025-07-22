# Analytics Service - API Specification

## Overview

This document provides comprehensive API specification for the Analytics Service, covering all endpoints for data ingestion, querying, dashboard management, real-time analytics, and reporting. The API supports both REST and GraphQL interfaces, along with WebSocket connections for real-time data streaming.

## Base Configuration

```yaml
openapi: 3.0.3
info:
  title: ImagineCreator Analytics Service
  version: 1.0.0
  description: Enterprise analytics and business intelligence service
  contact:
    name: Platform Team
    url: https://github.com/imaginecreator/analytics-service
    email: platform@imaginecreator.com
  license:
    name: MIT
    url: https://opensource.org/licenses/MIT
servers:
  - url: http://localhost:8095
    description: Development server
  - url: https://api.imaginecreator.com
    description: Production server (via API Gateway)
security:
  - bearerAuth: []
  - apiKeyAuth: []
```

## Authentication

```yaml
components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
      description: JWT token for user authentication
    apiKeyAuth:
      type: apiKey
      in: header
      name: X-API-Key
      description: API key for service-to-service communication
    adminAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
      description: Admin JWT token for administrative endpoints
```

## Data Ingestion APIs

### 1. Event Ingestion

#### Ingest Analytics Events
```yaml
/api/v1/analytics/ingest/events:
  post:
    summary: Ingest analytics events
    description: Accepts batch of analytics events for processing
    operationId: ingestEvents
    security:
      - apiKeyAuth: []
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/EventBatchRequest'
          example:
            events:
              - type: "user_action"
                timestamp: "2024-01-15T10:30:00Z"
                data:
                  userId: "user-123"
                  action: "image_generated"
                  generationId: "gen-456"
                  model: "gpt-image-1"
                  responseTime: 25.5
                  success: true
                metadata:
                  source: "web-app"
                  version: "1.0.0"
              - type: "system_metric"
                timestamp: "2024-01-15T10:30:00Z"
                data:
                  service: "image-generation"
                  metric: "queue_length"
                  value: 15
                  tags:
                    priority: "normal"
                    region: "us-east-1"
    responses:
      200:
        description: Events accepted successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/IngestionResponse'
            example:
              accepted: 2
              rejected: 0
              processingTime: 45
              batchId: "batch-789"
      400:
        $ref: '#/components/responses/BadRequest'
      401:
        $ref: '#/components/responses/Unauthorized'
      429:
        $ref: '#/components/responses/RateLimited'
    tags: [Ingestion]
```

#### Ingest Metrics (Prometheus Format)
```yaml
/api/v1/analytics/ingest/metrics:
  post:
    summary: Ingest Prometheus-format metrics
    description: Accepts Prometheus exposition format metrics
    operationId: ingestMetrics
    security:
      - apiKeyAuth: []
    requestBody:
      required: true
      content:
        text/plain:
          schema:
            type: string
          example: |
            # HELP http_requests_total Total HTTP requests
            # TYPE http_requests_total counter
            http_requests_total{method="GET",endpoint="/api/v1/generate"} 1234
            http_requests_total{method="POST",endpoint="/api/v1/generate"} 5678
            
            # HELP generation_time_seconds Time taken for image generation
            # TYPE generation_time_seconds histogram
            generation_time_seconds_bucket{model="gpt-image-1",le="10"} 45
            generation_time_seconds_bucket{model="gpt-image-1",le="20"} 120
            generation_time_seconds_bucket{model="gpt-image-1",le="+Inf"} 150
    responses:
      200:
        description: Metrics ingested successfully
        content:
          application/json:
            schema:
              type: object
              properties:
                status:
                  type: string
                  example: "success"
                metricsProcessed:
                  type: integer
                  example: 15
      400:
        $ref: '#/components/responses/BadRequest'
    tags: [Ingestion]
```

### 2. Log Ingestion

#### Ingest Application Logs
```yaml
/api/v1/analytics/ingest/logs:
  post:
    summary: Ingest application logs
    description: Accepts structured application logs for analysis
    operationId: ingestLogs
    security:
      - apiKeyAuth: []
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/LogBatchRequest'
          example:
            logs:
              - timestamp: "2024-01-15T10:30:00.123Z"
                level: "INFO"
                message: "Image generation completed successfully"
                service: "image-generation"
                traceId: "trace-123"
                spanId: "span-456"
                userId: "user-789"
                metadata:
                  generationId: "gen-abc"
                  model: "gpt-image-1"
                  processingTime: 23.5
              - timestamp: "2024-01-15T10:30:01.456Z"
                level: "ERROR"
                message: "AI model timeout"
                service: "image-generation"
                error:
                  type: "TimeoutException"
                  stack: "..."
    responses:
      200:
        description: Logs ingested successfully
      400:
        $ref: '#/components/responses/BadRequest'
    tags: [Ingestion]
```

## Query and Analytics APIs

### 1. Metrics Querying

#### Query Metrics
```yaml
/api/v1/analytics/metrics:
  get:
    summary: Query analytics metrics
    description: Retrieve aggregated metrics with filtering and grouping
    operationId: queryMetrics
    security:
      - bearerAuth: []
    parameters:
      - name: metrics
        in: query
        required: true
        schema:
          type: array
          items:
            type: string
        description: List of metrics to retrieve
        example: ["generation_count", "avg_response_time", "error_rate"]
      - name: start
        in: query
        required: true
        schema:
          type: string
          format: date-time
        description: Start time for the query range
        example: "2024-01-15T00:00:00Z"
      - name: end
        in: query
        required: true
        schema:
          type: string
          format: date-time
        description: End time for the query range
        example: "2024-01-15T23:59:59Z"
      - name: groupBy
        in: query
        schema:
          type: array
          items:
            type: string
        description: Dimensions to group results by
        example: ["service", "model", "user_tier"]
      - name: filters
        in: query
        schema:
          type: string
        description: JSON-encoded filters object
        example: '{"service": "image-generation", "model": "gpt-image-1"}'
      - name: aggregation
        in: query
        schema:
          type: string
          enum: [sum, avg, count, min, max, p50, p95, p99]
          default: avg
        description: Aggregation function to apply
      - name: interval
        in: query
        schema:
          type: string
          enum: ["1m", "5m", "1h", "1d", "1w"]
        description: Time interval for data points
      - name: limit
        in: query
        schema:
          type: integer
          minimum: 1
          maximum: 10000
          default: 1000
        description: Maximum number of data points to return
    responses:
      200:
        description: Metrics data retrieved successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/MetricsResponse'
            example:
              timeRange:
                start: "2024-01-15T00:00:00Z"
                end: "2024-01-15T23:59:59Z"
              interval: "1h"
              metrics:
                - name: "generation_count"
                  data:
                    - timestamp: "2024-01-15T00:00:00Z"
                      value: 145
                      groups:
                        service: "image-generation"
                        model: "gpt-image-1"
                    - timestamp: "2024-01-15T01:00:00Z"
                      value: 167
                      groups:
                        service: "image-generation"
                        model: "gpt-image-1"
                - name: "avg_response_time"
                  data:
                    - timestamp: "2024-01-15T00:00:00Z"
                      value: 23.4
                    - timestamp: "2024-01-15T01:00:00Z"
                      value: 24.1
      400:
        $ref: '#/components/responses/BadRequest'
      401:
        $ref: '#/components/responses/Unauthorized'
    tags: [Metrics]
```

#### Query Single Metric Value
```yaml
/api/v1/analytics/metrics/single:
  get:
    summary: Get single aggregated metric value
    description: Retrieve a single aggregated metric value for dashboards
    operationId: getSingleMetric
    security:
      - bearerAuth: []
    parameters:
      - name: metric
        in: query
        required: true
        schema:
          type: string
        description: Metric name to retrieve
        example: "total_generations_today"
      - name: aggregation
        in: query
        schema:
          type: string
          enum: [sum, avg, count, min, max]
          default: sum
      - name: filters
        in: query
        schema:
          type: string
        description: JSON-encoded filters
        example: '{"user_tier": "professional"}'
      - name: compareWith
        in: query
        schema:
          type: string
          enum: [previous_period, previous_day, previous_week, previous_month]
        description: Comparison period for trend analysis
    responses:
      200:
        description: Single metric value retrieved
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/SingleMetricResponse'
            example:
              metric: "total_generations_today"
              value: 1247
              unit: "count"
              change: 156
              percentChange: 14.3
              trend: "up"
              comparison:
                period: "previous_day"
                value: 1091
              lastUpdated: "2024-01-15T15:30:00Z"
      400:
        $ref: '#/components/responses/BadRequest'
    tags: [Metrics]
```

### 2. Advanced Analytics

#### Run Custom Query
```yaml
/api/v1/analytics/query:
  post:
    summary: Execute custom analytics query
    description: Run custom SQL or structured query for advanced analytics
    operationId: executeCustomQuery
    security:
      - bearerAuth: []
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/CustomQueryRequest'
          example:
            query: |
              SELECT 
                toStartOfHour(timestamp) as hour,
                service_id,
                count() as request_count,
                avg(response_time) as avg_response_time,
                quantile(0.95)(response_time) as p95_response_time
              FROM analytics_events 
              WHERE timestamp >= now() - INTERVAL 24 HOUR
                AND event_type = 'request_completed'
              GROUP BY hour, service_id
              ORDER BY hour DESC
            parameters: {}
            format: "json"
            maxRows: 10000
    responses:
      200:
        description: Query executed successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/QueryResponse'
            example:
              columns:
                - name: "hour"
                  type: "timestamp"
                - name: "service_id" 
                  type: "string"
                - name: "request_count"
                  type: "number"
                - name: "avg_response_time"
                  type: "number"
              rows:
                - ["2024-01-15T15:00:00Z", "image-generation", 156, 23.4]
                - ["2024-01-15T14:00:00Z", "image-generation", 142, 24.1]
              totalRows: 24
              executionTime: 234
              queryId: "query-abc123"
      400:
        $ref: '#/components/responses/BadRequest'
    tags: [Analytics]
```

#### Get Query Results
```yaml
/api/v1/analytics/query/{queryId}/results:
  get:
    summary: Get results from a previously executed query
    description: Retrieve cached results from an async query execution
    operationId: getQueryResults
    security:
      - bearerAuth: []
    parameters:
      - name: queryId
        in: path
        required: true
        schema:
          type: string
        description: Query execution ID
      - name: format
        in: query
        schema:
          type: string
          enum: [json, csv, xlsx, parquet]
          default: json
        description: Response format
      - name: page
        in: query
        schema:
          type: integer
          minimum: 1
          default: 1
        description: Page number for paginated results
      - name: pageSize
        in: query
        schema:
          type: integer
          minimum: 10
          maximum: 1000
          default: 100
    responses:
      200:
        description: Query results retrieved successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/QueryResponse'
          text/csv:
            schema:
              type: string
      404:
        description: Query results not found or expired
    tags: [Analytics]
```

## Dashboard Management APIs

### 1. Dashboard Operations

#### Get User Dashboards
```yaml
/api/v1/analytics/dashboards:
  get:
    summary: Get user dashboards
    description: Retrieve list of dashboards accessible to the user
    operationId: getUserDashboards
    security:
      - bearerAuth: []
    parameters:
      - name: category
        in: query
        schema:
          type: string
          enum: [executive, operational, user, custom]
        description: Filter by dashboard category
      - name: search
        in: query
        schema:
          type: string
        description: Search dashboards by name or description
      - name: limit
        in: query
        schema:
          type: integer
          minimum: 1
          maximum: 100
          default: 20
      - name: offset
        in: query
        schema:
          type: integer
          minimum: 0
          default: 0
    responses:
      200:
        description: Dashboards retrieved successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/DashboardListResponse'
            example:
              dashboards:
                - id: "dash-executive-001"
                  name: "Executive Summary"
                  description: "Key business metrics and KPIs"
                  category: "executive"
                  isPublic: false
                  createdBy: "admin"
                  createdAt: "2024-01-01T00:00:00Z"
                  lastModified: "2024-01-15T10:30:00Z"
                  widgetCount: 8
                  tags: ["kpis", "business", "summary"]
                - id: "dash-ops-001"
                  name: "System Monitoring"
                  description: "Real-time system health and performance"
                  category: "operational"
                  isPublic: true
                  refreshInterval: 30000
                  widgetCount: 12
              total: 25
              page: 1
              pageSize: 20
      401:
        $ref: '#/components/responses/Unauthorized'
    tags: [Dashboards]
```

#### Get Dashboard
```yaml
/api/v1/analytics/dashboards/{dashboardId}:
  get:
    summary: Get dashboard with data
    description: Retrieve dashboard configuration and widget data
    operationId: getDashboard
    security:
      - bearerAuth: []
    parameters:
      - name: dashboardId
        in: path
        required: true
        schema:
          type: string
        description: Dashboard identifier
      - name: timeRange
        in: query
        schema:
          type: string
          enum: [1h, 6h, 24h, 7d, 30d, custom]
          default: 24h
        description: Time range for dashboard data
      - name: startTime
        in: query
        schema:
          type: string
          format: date-time
        description: Custom start time (when timeRange=custom)
      - name: endTime
        in: query
        schema:
          type: string
          format: date-time
        description: Custom end time (when timeRange=custom)
      - name: refresh
        in: query
        schema:
          type: boolean
          default: false
        description: Force refresh of cached data
    responses:
      200:
        description: Dashboard retrieved successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/DashboardResponse'
            example:
              id: "dash-executive-001"
              name: "Executive Summary"
              description: "Key business metrics and KPIs"
              timeRange:
                start: "2024-01-14T15:30:00Z"
                end: "2024-01-15T15:30:00Z"
              widgets:
                - id: "widget-001"
                  type: "single_stat"
                  title: "Total Generations Today"
                  position: { x: 0, y: 0, w: 6, h: 3 }
                  data:
                    value: 1247
                    unit: "count"
                    change: 156
                    percentChange: 14.3
                    trend: "up"
                - id: "widget-002"
                  type: "line_chart"
                  title: "Generation Trend"
                  position: { x: 6, y: 0, w: 12, h: 6 }
                  data:
                    series:
                      - name: "Generations"
                        data:
                          - { timestamp: "2024-01-15T00:00:00Z", value: 145 }
                          - { timestamp: "2024-01-15T01:00:00Z", value: 167 }
              lastUpdated: "2024-01-15T15:30:00Z"
              refreshInterval: 60000
      404:
        description: Dashboard not found
      401:
        $ref: '#/components/responses/Unauthorized'
    tags: [Dashboards]
```

#### Create Dashboard
```yaml
  post:
    summary: Create new dashboard
    description: Create a custom dashboard with widgets
    operationId: createDashboard
    security:
      - bearerAuth: []
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/CreateDashboardRequest'
          example:
            name: "My Custom Dashboard"
            description: "Custom analytics dashboard"
            category: "custom"
            isPublic: false
            refreshInterval: 30000
            widgets:
              - type: "single_stat"
                title: "Active Users"
                position: { x: 0, y: 0, w: 6, h: 3 }
                config:
                  metric: "active_users"
                  aggregation: "count"
                  timeRange: "24h"
                  compareWith: "previous_day"
              - type: "bar_chart"
                title: "Generations by Model"
                position: { x: 6, y: 0, w: 12, h: 6 }
                config:
                  metrics: ["generation_count"]
                  groupBy: ["model"]
                  timeRange: "7d"
    responses:
      201:
        description: Dashboard created successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/Dashboard'
      400:
        $ref: '#/components/responses/BadRequest'
    tags: [Dashboards]
```

### 2. Widget Operations

#### Add Widget to Dashboard
```yaml
/api/v1/analytics/dashboards/{dashboardId}/widgets:
  post:
    summary: Add widget to dashboard
    description: Add a new widget to an existing dashboard
    operationId: addWidget
    security:
      - bearerAuth: []
    parameters:
      - name: dashboardId
        in: path
        required: true
        schema:
          type: string
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/WidgetConfig'
          example:
            type: "pie_chart"
            title: "User Distribution by Tier"
            position: { x: 0, y: 6, w: 8, h: 6 }
            config:
              metric: "user_count"
              groupBy: ["user_tier"]
              aggregation: "count"
              timeRange: "30d"
              colors:
                free: "#e3f2fd"
                basic: "#2196f3"
                professional: "#1976d2"
                business: "#0d47a1"
                enterprise: "#01579b"
    responses:
      201:
        description: Widget added successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/Widget'
      400:
        $ref: '#/components/responses/BadRequest'
    tags: [Dashboards]
```

#### Update Widget
```yaml
/api/v1/analytics/dashboards/{dashboardId}/widgets/{widgetId}:
  put:
    summary: Update widget configuration
    description: Update an existing widget's configuration
    operationId: updateWidget
    security:
      - bearerAuth: []
    parameters:
      - name: dashboardId
        in: path
        required: true
        schema:
          type: string
      - name: widgetId
        in: path
        required: true
        schema:
          type: string
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/WidgetConfig'
    responses:
      200:
        description: Widget updated successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/Widget'
      404:
        description: Widget not found
    tags: [Dashboards]

  delete:
    summary: Delete widget
    description: Remove a widget from the dashboard
    operationId: deleteWidget
    security:
      - bearerAuth: []
    parameters:
      - name: dashboardId
        in: path
        required: true
        schema:
          type: string
      - name: widgetId
        in: path
        required: true
        schema:
          type: string
    responses:
      200:
        description: Widget deleted successfully
      404:
        description: Widget not found
    tags: [Dashboards]
```

## Real-Time Analytics APIs

### 1. WebSocket Subscriptions

#### Real-Time Metrics Subscription
```typescript
// WebSocket connection for real-time metrics
WebSocket: /ws/analytics/metrics

// Connection example
const socket = new WebSocket('wss://api.imaginecreator.com/ws/analytics/metrics');

// Message Types

// 1. Subscribe to metrics
{
  "type": "subscribe",
  "subscription": {
    "id": "sub-123",
    "metrics": ["generation_count", "error_rate"],
    "filters": {
      "service": "image-generation"
    },
    "interval": 5000
  }
}

// 2. Metrics update (server -> client)
{
  "type": "metrics_update",
  "subscriptionId": "sub-123",
  "data": {
    "timestamp": "2024-01-15T15:30:00Z",
    "metrics": {
      "generation_count": {
        "value": 156,
        "change": 3,
        "trend": "up"
      },
      "error_rate": {
        "value": 0.02,
        "change": -0.01,
        "trend": "down"
      }
    }
  }
}

// 3. Alert notification (server -> client)
{
  "type": "alert",
  "alert": {
    "id": "alert-456",
    "severity": "warning",
    "title": "High Error Rate Detected",
    "message": "Error rate for image-generation service exceeds threshold",
    "threshold": 0.05,
    "currentValue": 0.08,
    "timestamp": "2024-01-15T15:30:00Z",
    "affectedService": "image-generation"
  }
}

// 4. Unsubscribe from metrics
{
  "type": "unsubscribe",
  "subscriptionId": "sub-123"
}
```

#### Dashboard Real-Time Updates
```typescript
// WebSocket connection for dashboard updates
WebSocket: /ws/analytics/dashboards/{dashboardId}

// Connection example
const socket = new WebSocket('wss://api.imaginecreator.com/ws/analytics/dashboards/dash-001');

// Message Types

// 1. Subscribe to dashboard
{
  "type": "subscribe_dashboard",
  "dashboardId": "dash-001",
  "timeRange": "1h"
}

// 2. Widget update (server -> client)
{
  "type": "widget_update",
  "widgetId": "widget-001",
  "data": {
    "value": 1251,
    "change": 4,
    "percentChange": 0.32,
    "trend": "up",
    "lastUpdated": "2024-01-15T15:30:05Z"
  }
}

// 3. Dashboard refresh (server -> client)
{
  "type": "dashboard_refresh",
  "dashboardId": "dash-001",
  "widgets": [
    {
      "id": "widget-001",
      "data": { /* updated widget data */ }
    },
    {
      "id": "widget-002", 
      "data": { /* updated widget data */ }
    }
  ],
  "lastUpdated": "2024-01-15T15:30:00Z"
}
```

## Reporting APIs

### 1. Report Generation

#### Generate Report
```yaml
/api/v1/analytics/reports:
  post:
    summary: Generate analytics report
    description: Generate a formatted report with analytics data
    operationId: generateReport
    security:
      - bearerAuth: []
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ReportRequest'
          example:
            title: "Monthly Business Report"
            description: "Comprehensive monthly analytics report"
            template: "business_summary"
            timeRange:
              start: "2024-01-01T00:00:00Z"
              end: "2024-01-31T23:59:59Z"
            format: "pdf"
            sections:
              - type: "executive_summary"
                config:
                  includeKpis: true
                  includeGrowthMetrics: true
              - type: "user_analytics"
                config:
                  segmentation: ["tier", "region"]
                  includeEngagement: true
              - type: "service_performance"
                config:
                  services: ["image-generation", "user-service"]
                  includeErrorAnalysis: true
            recipients:
              - email: "executive@company.com"
                role: "executive"
              - email: "product@company.com"
                role: "product_manager"
    responses:
      202:
        description: Report generation started
        content:
          application/json:
            schema:
              type: object
              properties:
                reportId:
                  type: string
                  example: "report-abc123"
                status:
                  type: string
                  example: "generating"
                estimatedTime:
                  type: integer
                  example: 120
                statusUrl:
                  type: string
                  example: "/api/v1/analytics/reports/report-abc123/status"
      400:
        $ref: '#/components/responses/BadRequest'
    tags: [Reports]
```

#### Get Report Status
```yaml
/api/v1/analytics/reports/{reportId}/status:
  get:
    summary: Get report generation status
    description: Check the status of a report generation request
    operationId: getReportStatus
    security:
      - bearerAuth: []
    parameters:
      - name: reportId
        in: path
        required: true
        schema:
          type: string
    responses:
      200:
        description: Report status retrieved
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/ReportStatus'
            example:
              reportId: "report-abc123"
              status: "completed"
              progress: 100
              generatedAt: "2024-01-15T15:35:00Z"
              fileSize: 2048576
              downloadUrl: "/api/v1/analytics/reports/report-abc123/download"
              expiresAt: "2024-01-22T15:35:00Z"
      404:
        description: Report not found
    tags: [Reports]
```

#### Download Report
```yaml
/api/v1/analytics/reports/{reportId}/download:
  get:
    summary: Download generated report
    description: Download the generated report file
    operationId: downloadReport
    security:
      - bearerAuth: []
    parameters:
      - name: reportId
        in: path
        required: true
        schema:
          type: string
    responses:
      200:
        description: Report file
        content:
          application/pdf:
            schema:
              type: string
              format: binary
          application/vnd.openxmlformats-officedocument.spreadsheetml.sheet:
            schema:
              type: string
              format: binary
          text/csv:
            schema:
              type: string
      404:
        description: Report not found or expired
    tags: [Reports]
```

### 2. Scheduled Reports

#### Create Scheduled Report
```yaml
/api/v1/analytics/reports/scheduled:
  post:
    summary: Create scheduled report
    description: Set up automated report generation and delivery
    operationId: createScheduledReport
    security:
      - bearerAuth: []
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ScheduledReportRequest'
          example:
            name: "Weekly Performance Report"
            description: "Automated weekly performance metrics"
            template: "performance_summary"
            schedule:
              type: "cron"
              expression: "0 9 * * 1"
              timezone: "America/New_York"
            format: "pdf"
            sections:
              - type: "service_metrics"
                config:
                  timeRange: "7d"
                  includeComparisons: true
            delivery:
              email:
                recipients: ["team@company.com"]
                subject: "Weekly Performance Report - {{date}}"
              webhook:
                url: "https://company.com/webhooks/reports"
            active: true
    responses:
      201:
        description: Scheduled report created
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/ScheduledReport'
      400:
        $ref: '#/components/responses/BadRequest'
    tags: [Reports]
```

## Administrative APIs

### 1. System Management

#### Get System Health
```yaml
/api/v1/analytics/admin/health:
  get:
    summary: Get system health status
    description: Retrieve comprehensive system health information
    operationId: getSystemHealth
    security:
      - adminAuth: []
    responses:
      200:
        description: System health information
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/SystemHealthResponse'
            example:
              status: "healthy"
              timestamp: "2024-01-15T15:30:00Z"
              components:
                ingestion:
                  status: "healthy"
                  throughput: 1234
                  queueDepth: 45
                  errorRate: 0.001
                processing:
                  status: "healthy"
                  activeStreams: 8
                  processingLatency: 234
                  backpressure: false
                storage:
                  status: "healthy"
                  diskUsage: 0.67
                  queryPerformance: 145
                  connectionPool: 85
                query_engine:
                  status: "healthy"
                  activeQueries: 12
                  avgResponseTime: 234
                  cacheHitRate: 0.89
              metrics:
                eventsPerSecond: 1234
                queriesPerMinute: 567
                dataStorageGB: 1245.67
                activeConnections: 234
      401:
        $ref: '#/components/responses/Unauthorized'
    tags: [Admin]
```

#### Get System Metrics
```yaml
/api/v1/analytics/admin/metrics:
  get:
    summary: Get internal system metrics
    description: Retrieve detailed system performance and operational metrics
    operationId: getSystemMetrics
    security:
      - adminAuth: []
    parameters:
      - name: timeRange
        in: query
        schema:
          type: string
          enum: [1h, 6h, 24h, 7d]
          default: 24h
    responses:
      200:
        description: System metrics retrieved
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/SystemMetricsResponse'
            example:
              timeRange: "24h"
              ingestion:
                totalEvents: 2456789
                eventsPerSecond: 1234
                errorRate: 0.001
                topEventTypes:
                  - type: "user_action"
                    count: 1234567
                  - type: "system_metric"
                    count: 987654
              processing:
                streamsProcessed: 2456789
                avgProcessingLatency: 145
                maxProcessingLatency: 2345
                failedProcessing: 123
              storage:
                totalQueries: 45678
                avgQueryTime: 234
                slowQueries: 45
                dataSize: 1245.67
              resources:
                cpuUsage: 0.65
                memoryUsage: 0.72
                diskUsage: 0.45
                networkIO: 
                  inbound: 1234567
                  outbound: 987654
      401:
        $ref: '#/components/responses/Unauthorized'
    tags: [Admin]
```

### 2. Configuration Management

#### Update System Configuration
```yaml
/api/v1/analytics/admin/config:
  put:
    summary: Update system configuration
    description: Update analytics service configuration settings
    operationId: updateSystemConfig
    security:
      - adminAuth: []
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/SystemConfigRequest'
          example:
            ingestion:
              maxBatchSize: 1000
              batchTimeout: 10000
              rateLimitPerMinute: 60000
            processing:
              parallelism: 16
              checkpointInterval: 60000
              windowSize: 300000
            storage:
              retentionPolicy:
                raw_events: "90d"
                aggregated_metrics: "2y"
                user_sessions: "1y"
              compressionEnabled: true
            alerts:
              errorRateThreshold: 0.05
              latencyThreshold: 1000
              diskUsageThreshold: 0.8
    responses:
      200:
        description: Configuration updated successfully
        content:
          application/json:
            schema:
              type: object
              properties:
                status:
                  type: string
                  example: "updated"
                restartRequired:
                  type: boolean
                  example: false
                appliedAt:
                  type: string
                  format: date-time
      400:
        $ref: '#/components/responses/BadRequest'
    tags: [Admin]
```

## GraphQL Schema

### 1. Type Definitions

```graphql
scalar DateTime
scalar JSON

type Query {
  # Metrics querying
  metrics(
    metrics: [String!]!
    timeRange: TimeRangeInput!
    filters: JSON
    groupBy: [String!]
    aggregation: AggregationType = AVG
    interval: String
    limit: Int = 1000
  ): [MetricResult!]!
  
  # Dashboard operations
  dashboard(id: ID!): Dashboard
  dashboards(
    category: DashboardCategory
    search: String
    limit: Int = 20
    offset: Int = 0
  ): DashboardConnection!
  
  # Report operations
  report(id: ID!): Report
  reports(
    status: ReportStatus
    limit: Int = 20
    offset: Int = 0
  ): ReportConnection!
  
  # User analytics
  userAnalytics(
    userId: ID
    timeRange: TimeRangeInput!
    includeSegmentation: Boolean = false
  ): UserAnalytics!
  
  # System health
  systemHealth: SystemHealth!
}

type Mutation {
  # Dashboard management
  createDashboard(input: CreateDashboardInput!): Dashboard!
  updateDashboard(id: ID!, input: UpdateDashboardInput!): Dashboard!
  deleteDashboard(id: ID!): Boolean!
  
  # Widget management
  addWidget(dashboardId: ID!, input: WidgetInput!): Widget!
  updateWidget(id: ID!, input: WidgetInput!): Widget!
  deleteWidget(id: ID!): Boolean!
  
  # Report generation
  generateReport(input: ReportInput!): ReportGeneration!
  createScheduledReport(input: ScheduledReportInput!): ScheduledReport!
  
  # Alert management
  createAlert(input: AlertInput!): Alert!
  updateAlert(id: ID!, input: AlertInput!): Alert!
  deleteAlert(id: ID!): Boolean!
}

type Subscription {
  # Real-time metrics
  metricsUpdate(
    metrics: [String!]!
    filters: JSON
    interval: Int = 5000
  ): MetricsUpdate!
  
  # Dashboard updates
  dashboardUpdate(dashboardId: ID!): DashboardUpdate!
  
  # Alert notifications
  alerts(severity: [AlertSeverity!]): Alert!
  
  # System health updates
  systemHealthUpdate: SystemHealthUpdate!
}

# Core Types
type MetricResult {
  name: String!
  data: [DataPoint!]!
  metadata: MetricMetadata
}

type DataPoint {
  timestamp: DateTime!
  value: Float!
  groups: JSON
}

type Dashboard {
  id: ID!
  name: String!
  description: String
  category: DashboardCategory!
  isPublic: Boolean!
  widgets: [Widget!]!
  createdAt: DateTime!
  updatedAt: DateTime!
  createdBy: User!
}

type Widget {
  id: ID!
  type: WidgetType!
  title: String!
  position: Position!
  config: JSON!
  data: JSON
}

type Report {
  id: ID!
  title: String!
  status: ReportStatus!
  format: ReportFormat!
  generatedAt: DateTime
  downloadUrl: String
  expiresAt: DateTime
}

# Enums
enum AggregationType {
  SUM
  AVG
  COUNT
  MIN
  MAX
  P50
  P95
  P99
}

enum DashboardCategory {
  EXECUTIVE
  OPERATIONAL
  USER
  CUSTOM
}

enum WidgetType {
  LINE_CHART
  BAR_CHART
  PIE_CHART
  SINGLE_STAT
  TABLE
  HEATMAP
  GAUGE
}

enum ReportStatus {
  PENDING
  GENERATING
  COMPLETED
  FAILED
  EXPIRED
}

enum ReportFormat {
  PDF
  XLSX
  CSV
  JSON
}

# Input Types
input TimeRangeInput {
  start: DateTime!
  end: DateTime!
}

input CreateDashboardInput {
  name: String!
  description: String
  category: DashboardCategory!
  isPublic: Boolean = false
  widgets: [WidgetInput!]
}

input WidgetInput {
  type: WidgetType!
  title: String!
  position: PositionInput!
  config: JSON!
}

input PositionInput {
  x: Int!
  y: Int!
  w: Int!
  h: Int!
}

input ReportInput {
  title: String!
  template: String!
  timeRange: TimeRangeInput!
  format: ReportFormat!
  sections: [ReportSectionInput!]!
}
```

## Schema Definitions

### 1. Request Schemas

```yaml
components:
  schemas:
    EventBatchRequest:
      type: object
      required: [events]
      properties:
        events:
          type: array
          minItems: 1
          maxItems: 1000
          items:
            $ref: '#/components/schemas/AnalyticsEvent'
        batchId:
          type: string
          description: Optional batch identifier for tracking

    AnalyticsEvent:
      type: object
      required: [type, timestamp, data]
      properties:
        type:
          type: string
          enum: [user_action, system_metric, error, performance, business_event]
          description: Event type classification
        timestamp:
          type: string
          format: date-time
          description: Event timestamp in ISO 8601 format
        data:
          type: object
          description: Event-specific data payload
          additionalProperties: true
        metadata:
          type: object
          properties:
            source:
              type: string
              description: Event source (service, application, etc.)
            version:
              type: string
              description: Schema version
            tags:
              type: object
              additionalProperties: 
                type: string
              description: Additional event tags
        userId:
          type: string
          description: Associated user ID (if applicable)
        sessionId:
          type: string
          description: User session ID (if applicable)
        traceId:
          type: string
          description: Distributed tracing ID
        cost:
          type: number
          description: Associated cost (if applicable)

    CustomQueryRequest:
      type: object
      required: [query]
      properties:
        query:
          type: string
          description: SQL query to execute
          maxLength: 10000
        parameters:
          type: object
          description: Query parameters for prepared statements
          additionalProperties: true
        format:
          type: string
          enum: [json, csv, parquet]
          default: json
          description: Response format
        maxRows:
          type: integer
          minimum: 1
          maximum: 100000
          default: 1000
          description: Maximum rows to return
        timeout:
          type: integer
          minimum: 1000
          maximum: 300000
          default: 30000
          description: Query timeout in milliseconds

    CreateDashboardRequest:
      type: object
      required: [name, category]
      properties:
        name:
          type: string
          minLength: 1
          maxLength: 100
          description: Dashboard name
        description:
          type: string
          maxLength: 500
          description: Dashboard description
        category:
          type: string
          enum: [executive, operational, user, custom]
          description: Dashboard category
        isPublic:
          type: boolean
          default: false
          description: Whether dashboard is publicly accessible
        refreshInterval:
          type: integer
          minimum: 5000
          maximum: 3600000
          description: Auto-refresh interval in milliseconds
        widgets:
          type: array
          items:
            $ref: '#/components/schemas/WidgetConfig'
          description: Initial widgets configuration
        tags:
          type: array
          items:
            type: string
          description: Dashboard tags for categorization
```

### 2. Response Schemas

```yaml
    IngestionResponse:
      type: object
      required: [accepted, rejected, processingTime]
      properties:
        accepted:
          type: integer
          description: Number of events accepted for processing
        rejected:
          type: integer
          description: Number of events rejected due to validation errors
        processingTime:
          type: integer
          description: Processing time in milliseconds
        batchId:
          type: string
          description: Unique batch identifier
        errors:
          type: array
          items:
            type: object
            properties:
              eventIndex:
                type: integer
              error:
                type: string
              details:
                type: string
          description: Validation errors for rejected events

    MetricsResponse:
      type: object
      required: [timeRange, metrics]
      properties:
        timeRange:
          $ref: '#/components/schemas/TimeRange'
        interval:
          type: string
          description: Data point interval
        metrics:
          type: array
          items:
            type: object
            properties:
              name:
                type: string
              data:
                type: array
                items:
                  type: object
                  properties:
                    timestamp:
                      type: string
                      format: date-time
                    value:
                      type: number
                    groups:
                      type: object
                      additionalProperties: 
                        type: string
        totalDataPoints:
          type: integer
          description: Total number of data points returned

    SingleMetricResponse:
      type: object
      required: [metric, value]
      properties:
        metric:
          type: string
          description: Metric name
        value:
          type: number
          description: Current metric value
        unit:
          type: string
          description: Value unit (count, seconds, bytes, etc.)
        change:
          type: number
          description: Absolute change from comparison period
        percentChange:
          type: number
          description: Percentage change from comparison period
        trend:
          type: string
          enum: [up, down, stable]
          description: Trend direction
        comparison:
          type: object
          properties:
            period:
              type: string
            value:
              type: number
          description: Comparison period data
        lastUpdated:
          type: string
          format: date-time

    DashboardResponse:
      type: object
      required: [id, name, widgets]
      properties:
        id:
          type: string
        name:
          type: string
        description:
          type: string
        category:
          type: string
        timeRange:
          $ref: '#/components/schemas/TimeRange'
        widgets:
          type: array
          items:
            type: object
            allOf:
              - $ref: '#/components/schemas/Widget'
              - type: object
                properties:
                  data:
                    type: object
                    description: Widget data based on type
        lastUpdated:
          type: string
          format: date-time
        refreshInterval:
          type: integer
        alerts:
          type: array
          items:
            $ref: '#/components/schemas/Alert'
          description: Active alerts relevant to dashboard

    SystemHealthResponse:
      type: object
      required: [status, timestamp, components]
      properties:
        status:
          type: string
          enum: [healthy, degraded, critical]
        timestamp:
          type: string
          format: date-time
        components:
          type: object
          properties:
            ingestion:
              $ref: '#/components/schemas/ComponentHealth'
            processing:
              $ref: '#/components/schemas/ComponentHealth'
            storage:
              $ref: '#/components/schemas/ComponentHealth'
            query_engine:
              $ref: '#/components/schemas/ComponentHealth'
        metrics:
          type: object
          properties:
            eventsPerSecond:
              type: number
            queriesPerMinute:
              type: number
            dataStorageGB:
              type: number
            activeConnections:
              type: integer
        uptime:
          type: integer
          description: Service uptime in seconds

    ComponentHealth:
      type: object
      required: [status]
      properties:
        status:
          type: string
          enum: [healthy, warning, critical]
        message:
          type: string
          description: Health status message
        metrics:
          type: object
          additionalProperties: 
            type: number
          description: Component-specific metrics
        lastCheck:
          type: string
          format: date-time
```

## Error Responses

```yaml
components:
  responses:
    BadRequest:
      description: Invalid request parameters
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorResponse'
          example:
            error:
              code: "INVALID_QUERY"
              message: "Invalid time range specified"
              details:
                field: "timeRange.start"
                constraint: "must be before end time"

    Unauthorized:
      description: Authentication required
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorResponse'
          example:
            error:
              code: "UNAUTHORIZED"
              message: "Valid authentication token required"

    RateLimited:
      description: Rate limit exceeded
      headers:
        X-RateLimit-Limit:
          schema:
            type: integer
        X-RateLimit-Remaining:
          schema:
            type: integer
        X-RateLimit-Reset:
          schema:
            type: integer
        Retry-After:
          schema:
            type: integer
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorResponse'
          example:
            error:
              code: "RATE_LIMIT_EXCEEDED"
              message: "Query rate limit exceeded"
              details:
                limit: 100
                window: 3600
                retryAfter: 1800

  schemas:
    ErrorResponse:
      type: object
      required: [error, timestamp, requestId]
      properties:
        error:
          type: object
          required: [code, message]
          properties:
            code:
              type: string
            message:
              type: string
            details:
              type: object
              additionalProperties: true
        timestamp:
          type: string
          format: date-time
        requestId:
          type: string
        path:
          type: string
```

## Client Integration Examples

### JavaScript/TypeScript SDK

```typescript
import axios, { AxiosInstance } from 'axios';
import EventSource from 'eventsource';
import { io, Socket } from 'socket.io-client';

export class AnalyticsClient {
  private client: AxiosInstance;
  private wsClient?: Socket;
  private baseURL: string;

  constructor(baseURL: string, apiKey?: string) {
    this.baseURL = baseURL;
    this.client = axios.create({
      baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        ...(apiKey && { 'X-API-Key': apiKey })
      }
    });

    // Request interceptor for auth
    this.client.interceptors.request.use((config) => {
      const token = this.getAuthToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  // Event ingestion
  async ingestEvents(events: AnalyticsEvent[]): Promise<IngestionResponse> {
    const response = await this.client.post('/api/v1/analytics/ingest/events', {
      events
    });
    return response.data;
  }

  // Metrics querying
  async getMetrics(params: {
    metrics: string[];
    timeRange: TimeRange;
    filters?: Record<string, any>;
    groupBy?: string[];
    aggregation?: string;
    interval?: string;
  }): Promise<MetricsResponse> {
    const queryParams = new URLSearchParams();
    
    params.metrics.forEach(metric => queryParams.append('metrics', metric));
    queryParams.set('start', params.timeRange.start.toISOString());
    queryParams.set('end', params.timeRange.end.toISOString());
    
    if (params.filters) {
      queryParams.set('filters', JSON.stringify(params.filters));
    }
    
    if (params.groupBy) {
      params.groupBy.forEach(group => queryParams.append('groupBy', group));
    }
    
    if (params.aggregation) {
      queryParams.set('aggregation', params.aggregation);
    }
    
    if (params.interval) {
      queryParams.set('interval', params.interval);
    }

    const response = await this.client.get(`/api/v1/analytics/metrics?${queryParams}`);
    return response.data;
  }

  // Dashboard operations
  async getDashboard(
    dashboardId: string, 
    timeRange?: string
  ): Promise<DashboardResponse> {
    const params = timeRange ? { timeRange } : {};
    const response = await this.client.get(`/api/v1/analytics/dashboards/${dashboardId}`, {
      params
    });
    return response.data;
  }

  async createDashboard(dashboard: CreateDashboardRequest): Promise<Dashboard> {
    const response = await this.client.post('/api/v1/analytics/dashboards', dashboard);
    return response.data;
  }

  // Real-time subscriptions
  subscribeToMetrics(
    params: {
      metrics: string[];
      filters?: Record<string, any>;
      interval?: number;
    },
    onUpdate: (data: MetricsUpdate) => void,
    onError?: (error: any) => void
  ): () => void {
    if (!this.wsClient) {
      this.wsClient = io(`${this.baseURL}/analytics/metrics`, {
        auth: {
          token: this.getAuthToken()
        }
      });
    }

    const subscriptionId = `sub-${Date.now()}-${Math.random()}`;
    
    this.wsClient.emit('subscribe', {
      subscriptionId,
      metrics: params.metrics,
      filters: params.filters,
      interval: params.interval || 5000
    });

    this.wsClient.on('metrics_update', (data) => {
      if (data.subscriptionId === subscriptionId) {
        onUpdate(data);
      }
    });

    if (onError) {
      this.wsClient.on('error', onError);
    }

    // Return unsubscribe function
    return () => {
      this.wsClient?.emit('unsubscribe', { subscriptionId });
    };
  }

  subscribeToDashboard(
    dashboardId: string,
    onUpdate: (data: DashboardUpdate) => void,
    onError?: (error: any) => void
  ): () => void {
    const wsUrl = `${this.baseURL.replace('http', 'ws')}/ws/analytics/dashboards/${dashboardId}`;
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      ws.send(JSON.stringify({
        type: 'subscribe_dashboard',
        dashboardId
      }));
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      onUpdate(data);
    };

    if (onError) {
      ws.onerror = onError;
    }

    return () => {
      ws.send(JSON.stringify({
        type: 'unsubscribe_dashboard',
        dashboardId
      }));
      ws.close();
    };
  }

  // Report generation
  async generateReport(reportRequest: ReportRequest): Promise<ReportGeneration> {
    const response = await this.client.post('/api/v1/analytics/reports', reportRequest);
    return response.data;
  }

  async getReportStatus(reportId: string): Promise<ReportStatus> {
    const response = await this.client.get(`/api/v1/analytics/reports/${reportId}/status`);
    return response.data;
  }

  async downloadReport(reportId: string): Promise<Blob> {
    const response = await this.client.get(`/api/v1/analytics/reports/${reportId}/download`, {
      responseType: 'blob'
    });
    return response.data;
  }

  // GraphQL queries
  async graphqlQuery(query: string, variables?: Record<string, any>): Promise<any> {
    const response = await this.client.post('/api/v1/analytics/graphql', {
      query,
      variables
    });
    return response.data;
  }

  private getAuthToken(): string | null {
    return localStorage.getItem('access_token');
  }
}

// Usage examples
const client = new AnalyticsClient('https://api.imaginecreator.com');

// Ingest events
await client.ingestEvents([
  {
    type: 'user_action',
    timestamp: new Date(),
    data: {
      userId: 'user-123',
      action: 'dashboard_viewed',
      dashboardId: 'dash-456'
    }
  }
]);

// Query metrics
const metrics = await client.getMetrics({
  metrics: ['generation_count', 'error_rate'],
  timeRange: {
    start: new Date(Date.now() - 24 * 60 * 60 * 1000),
    end: new Date()
  },
  groupBy: ['service'],
  aggregation: 'avg',
  interval: '1h'
});

// Subscribe to real-time updates
const unsubscribe = client.subscribeToMetrics(
  {
    metrics: ['generation_count'],
    interval: 5000
  },
  (data) => {
    console.log('Metrics update:', data);
  }
);

// Generate report
const report = await client.generateReport({
  title: 'Daily Report',
  template: 'daily_summary',
  timeRange: {
    start: new Date(Date.now() - 24 * 60 * 60 * 1000),
    end: new Date()
  },
  format: 'pdf'
});
```

### Python SDK Example

```python
import requests
import websocket
import json
import threading
from typing import Dict, List, Optional, Callable, Any
from datetime import datetime, timedelta

class AnalyticsClient:
    def __init__(self, base_url: str, api_key: Optional[str] = None):
        self.base_url = base_url.rstrip('/')
        self.session = requests.Session()
        self.session.timeout = 30
        
        if api_key:
            self.session.headers.update({'X-API-Key': api_key})
            
        self.access_token = None

    def set_auth_token(self, token: str):
        """Set authentication token"""
        self.access_token = token
        self.session.headers.update({'Authorization': f'Bearer {token}'})

    def ingest_events(self, events: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Ingest analytics events"""
        response = self.session.post(
            f'{self.base_url}/api/v1/analytics/ingest/events',
            json={'events': events}
        )
        response.raise_for_status()
        return response.json()

    def get_metrics(
        self, 
        metrics: List[str],
        start_time: datetime,
        end_time: datetime,
        filters: Optional[Dict[str, Any]] = None,
        group_by: Optional[List[str]] = None,
        aggregation: str = 'avg',
        interval: Optional[str] = None
    ) -> Dict[str, Any]:
        """Query analytics metrics"""
        params = {
            'start': start_time.isoformat(),
            'end': end_time.isoformat(),
            'aggregation': aggregation
        }
        
        for metric in metrics:
            params.setdefault('metrics', []).append(metric)
            
        if filters:
            params['filters'] = json.dumps(filters)
            
        if group_by:
            for group in group_by:
                params.setdefault('groupBy', []).append(group)
                
        if interval:
            params['interval'] = interval
            
        response = self.session.get(
            f'{self.base_url}/api/v1/analytics/metrics',
            params=params
        )
        response.raise_for_status()
        return response.json()

    def get_dashboard(
        self, 
        dashboard_id: str, 
        time_range: Optional[str] = None
    ) -> Dict[str, Any]:
        """Get dashboard with data"""
        params = {}
        if time_range:
            params['timeRange'] = time_range
            
        response = self.session.get(
            f'{self.base_url}/api/v1/analytics/dashboards/{dashboard_id}',
            params=params
        )
        response.raise_for_status()
        return response.json()

    def create_dashboard(self, dashboard: Dict[str, Any]) -> Dict[str, Any]:
        """Create new dashboard"""
        response = self.session.post(
            f'{self.base_url}/api/v1/analytics/dashboards',
            json=dashboard
        )
        response.raise_for_status()
        return response.json()

    def subscribe_to_metrics(
        self,
        metrics: List[str],
        on_update: Callable[[Dict[str, Any]], None],
        filters: Optional[Dict[str, Any]] = None,
        interval: int = 5000,
        on_error: Optional[Callable[[Exception], None]] = None
    ) -> Callable[[], None]:
        """Subscribe to real-time metrics updates"""
        ws_url = self.base_url.replace('http', 'ws')
        ws_url = f"{ws_url}/ws/analytics/metrics"
        
        ws = None
        subscription_id = f"sub-{int(datetime.now().timestamp())}"
        
        def on_message(ws, message):
            try:
                data = json.loads(message)
                if data.get('subscriptionId') == subscription_id:
                    on_update(data)
            except Exception as e:
                if on_error:
                    on_error(e)
        
        def on_open(ws):
            subscription = {
                'type': 'subscribe',
                'subscriptionId': subscription_id,
                'metrics': metrics,
                'interval': interval
            }
            if filters:
                subscription['filters'] = filters
                
            ws.send(json.dumps(subscription))
        
        def on_ws_error(ws, error):
            if on_error:
                on_error(Exception(f"WebSocket error: {error}"))
        
        ws = websocket.WebSocketApp(
            ws_url,
            on_message=on_message,
            on_open=on_open,
            on_error=on_ws_error,
            header={'Authorization': f'Bearer {self.access_token}'} if self.access_token else None
        )
        
        # Run in background thread
        thread = threading.Thread(target=ws.run_forever)
        thread.daemon = True
        thread.start()
        
        # Return unsubscribe function
        def unsubscribe():
            if ws:
                ws.send(json.dumps({
                    'type': 'unsubscribe',
                    'subscriptionId': subscription_id
                }))
                ws.close()
        
        return unsubscribe

    def generate_report(self, report_request: Dict[str, Any]) -> Dict[str, Any]:
        """Generate analytics report"""
        response = self.session.post(
            f'{self.base_url}/api/v1/analytics/reports',
            json=report_request
        )
        response.raise_for_status()
        return response.json()

    def get_report_status(self, report_id: str) -> Dict[str, Any]:
        """Get report generation status"""
        response = self.session.get(
            f'{self.base_url}/api/v1/analytics/reports/{report_id}/status'
        )
        response.raise_for_status()
        return response.json()

    def download_report(self, report_id: str, file_path: str):
        """Download generated report"""
        response = self.session.get(
            f'{self.base_url}/api/v1/analytics/reports/{report_id}/download',
            stream=True
        )
        response.raise_for_status()
        
        with open(file_path, 'wb') as f:
            for chunk in response.iter_content(chunk_size=8192):
                if chunk:
                    f.write(chunk)

    def query_custom(self, sql: str, parameters: Optional[Dict] = None) -> Dict[str, Any]:
        """Execute custom SQL query"""
        request_data = {'query': sql}
        if parameters:
            request_data['parameters'] = parameters
            
        response = self.session.post(
            f'{self.base_url}/api/v1/analytics/query',
            json=request_data
        )
        response.raise_for_status()
        return response.json()

# Usage example
if __name__ == '__main__':
    client = AnalyticsClient('https://api.imaginecreator.com')
    client.set_auth_token('your-jwt-token')
    
    # Ingest events
    events = [
        {
            'type': 'user_action',
            'timestamp': datetime.now().isoformat(),
            'data': {
                'userId': 'user-123',
                'action': 'image_generated',
                'model': 'gpt-image-1'
            }
        }
    ]
    client.ingest_events(events)
    
    # Query metrics
    metrics = client.get_metrics(
        metrics=['generation_count', 'error_rate'],
        start_time=datetime.now() - timedelta(hours=24),
        end_time=datetime.now(),
        group_by=['service'],
        interval='1h'
    )
    print(f"Retrieved {len(metrics['metrics'])} metrics")
    
    # Subscribe to real-time updates
    def handle_update(data):
        print(f"Metrics update: {data}")
    
    unsubscribe = client.subscribe_to_metrics(
        metrics=['generation_count'],
        on_update=handle_update,
        interval=5000
    )
    
    # Generate report
    report = client.generate_report({
        'title': 'Daily Analytics Report',
        'template': 'daily_summary',
        'timeRange': {
            'start': (datetime.now() - timedelta(days=1)).isoformat(),
            'end': datetime.now().isoformat()
        },
        'format': 'pdf'
    })
    print(f"Report generation started: {report['reportId']}")
```

This comprehensive API specification provides complete documentation for the Analytics Service, including REST APIs, GraphQL schema, WebSocket real-time connections, and practical client integration examples in both TypeScript and Python.