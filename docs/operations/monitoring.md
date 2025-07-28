# Monitoring Guide

Comprehensive monitoring setup for ImagineCreator to ensure high availability,
performance, and early issue detection.

## Overview

ImagineCreator monitoring uses a multi-layered approach:

- **Application Monitoring** - Service health and business metrics
- **Infrastructure Monitoring** - System resources and dependencies
- **Log Aggregation** - Centralized logging with search capabilities
- **Alerting** - Proactive notification of issues
- **Dashboards** - Real-time visualization

## Monitoring Stack

### Core Components

- **Prometheus** - Metrics collection and storage _(Future Implementation)_
- **Grafana** - Visualization and dashboards _(Future Implementation)_
- **Alertmanager** - Alert routing and notification _(Future Implementation)_
- **Loki** - Log aggregation (optional) _(Future Implementation)_
- **Jaeger** - Distributed tracing (optional) _(Future Implementation)_

> **Note**: The monitoring stack (Prometheus/Grafana) is currently planned for
> future implementation. The infrastructure documentation below serves as a
> reference for when monitoring components are added to the system.

### Service Integration

Each service exposes metrics at `/metrics` endpoint in Prometheus format.

## Quick Setup

### 1. Start Monitoring Stack

```bash
# Start monitoring infrastructure
docker compose -f infrastructure/monitoring/docker-compose.yml up -d

# Verify services are running
docker compose ps
```

### 2. Access Dashboards

- **Grafana**: http://localhost:3000 (admin/admin)
- **Prometheus**: http://localhost:9090
- **Alertmanager**: http://localhost:9093

### 3. Import Dashboards

```bash
# Import pre-configured dashboards
curl -X POST \
  http://admin:admin@localhost:3000/api/dashboards/db \
  -H 'Content-Type: application/json' \
  -d @infrastructure/monitoring/dashboards/service-overview.json
```

## Application Monitoring

### Service Health Endpoints

Each service provides health checks:

```http
GET /health
```

Response format:

```json
{
  "status": "ok",
  "timestamp": "2025-07-19T10:30:00Z",
  "version": "1.0.0",
  "dependencies": {
    "database": "ok",
    "redis": "ok",
    "kafka": "degraded"
  },
  "uptime": 86400,
  "memory": {
    "used": 234567890,
    "total": 1073741824
  }
}
```

### Business Metrics

Key metrics tracked by each service:

#### User Service (8091)

```
# User registrations
user_registrations_total{status="success|failed"}

# Login attempts
user_logins_total{status="success|failed|mfa_required"}

# Active sessions
user_active_sessions_current

# API requests
http_requests_total{method, status_code, endpoint}
```

#### Generation Service (8094)

```
# Image generations
image_generations_total{status="success|failed", model}

# Generation duration
image_generation_duration_seconds{model}

# Queue size
generation_queue_size_current

# Processing workers
generation_workers_active_current
```

#### Template Service (8093)

```
# Template usage
template_usage_total{template_id}

# Template searches
template_searches_total{query_type}

# AI analysis requests
ai_analysis_requests_total{status}
```

### Custom Metrics Example

```typescript
// In your NestJS service
import { Injectable } from '@nestjs/common';
import { Histogram, Counter, register } from 'prom-client';

@Injectable()
export class MetricsService {
  private readonly httpDuration = new Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duration of HTTP requests in seconds',
    labelNames: ['method', 'route', 'status_code'],
    buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 7, 10],
  });

  private readonly imageGenCounter = new Counter({
    name: 'image_generations_total',
    help: 'Total number of image generations',
    labelNames: ['status', 'model'],
  });

  constructor() {
    register.registerMetric(this.httpDuration);
    register.registerMetric(this.imageGenCounter);
  }

  recordHttpRequest(
    method: string,
    route: string,
    statusCode: number,
    duration: number
  ) {
    this.httpDuration
      .labels(method, route, statusCode.toString())
      .observe(duration);
  }

  recordImageGeneration(status: 'success' | 'failed', model: string) {
    this.imageGenCounter.labels(status, model).inc();
  }
}
```

## Infrastructure Monitoring

### System Metrics

#### Node Exporter Metrics

```
# CPU usage
node_cpu_seconds_total

# Memory usage
node_memory_MemAvailable_bytes
node_memory_MemTotal_bytes

# Disk usage
node_filesystem_avail_bytes
node_filesystem_size_bytes

# Network traffic
node_network_receive_bytes_total
node_network_transmit_bytes_total
```

#### Docker Metrics

```
# Container CPU
container_cpu_usage_seconds_total

# Container memory
container_memory_usage_bytes
container_memory_limit_bytes

# Container status
container_last_seen
```

### Database Monitoring

#### PostgreSQL Metrics

```
# Connection count
pg_stat_database_numbackends

# Query performance
pg_stat_statements_mean_time_ms

# Database size
pg_database_size_bytes

# Lock waits
pg_locks_count
```

#### Redis Metrics

```
# Memory usage
redis_memory_used_bytes
redis_memory_max_bytes

# Commands processed
redis_commands_processed_total

# Connected clients
redis_connected_clients

# Key count
redis_db_keys_total
```

## Alerting Rules

### Critical Alerts

```yaml
# infrastructure/monitoring/alerts/critical.yml
groups:
  - name: critical
    rules:
      - alert: ServiceDown
        expr: up{job=~".*-service"} == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: 'Service {{ $labels.job }} is down'
          description: 'Service has been down for more than 1 minute'

      - alert: HighErrorRate
        expr: rate(http_requests_total{status_code=~"5.."}[5m]) > 0.1
        for: 2m
        labels:
          severity: critical
        annotations:
          summary: 'High error rate on {{ $labels.job }}'
          description: 'Error rate is {{ $value | humanizePercentage }}'

      - alert: DatabaseConnectionsHigh
        expr: pg_stat_database_numbackends / pg_settings_max_connections > 0.8
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: 'PostgreSQL connection usage high'
          description:
            'Using {{ $value | humanizePercentage }} of available connections'
```

### Warning Alerts

```yaml
# infrastructure/monitoring/alerts/warning.yml
groups:
  - name: warning
    rules:
      - alert: HighMemoryUsage
        expr:
          (node_memory_MemTotal_bytes - node_memory_MemAvailable_bytes) /
          node_memory_MemTotal_bytes > 0.85
        for: 10m
        labels:
          severity: warning
        annotations:
          summary: 'High memory usage on {{ $labels.instance }}'

      - alert: DiskSpaceLow
        expr: node_filesystem_avail_bytes / node_filesystem_size_bytes < 0.15
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: 'Low disk space on {{ $labels.instance }}'

      - alert: GenerationQueueHigh
        expr: generation_queue_size_current > 100
        for: 3m
        labels:
          severity: warning
        annotations:
          summary: 'Image generation queue is backing up'
```

## Dashboards

### Service Overview Dashboard

Key panels:

- Service status (up/down)
- Request rate and latency
- Error rates
- Resource usage

### Business Metrics Dashboard

Key panels:

- User registrations over time
- Image generations per hour
- Template usage statistics
- Revenue metrics

### Infrastructure Dashboard

Key panels:

- CPU and memory usage
- Disk I/O and space
- Network traffic
- Database performance

## Log Management

### Log Aggregation

```yaml
# infrastructure/monitoring/loki/docker-compose.yml
version: '3.8'
services:
  loki:
    image: grafana/loki:2.9.0
    ports:
      - '3100:3100'
    command: -config.file=/etc/loki/local-config.yaml
    volumes:
      - ./loki-config.yml:/etc/loki/local-config.yaml

  promtail:
    image: grafana/promtail:2.9.0
    volumes:
      - /var/log:/var/log:ro
      - /var/lib/docker/containers:/var/lib/docker/containers:ro
      - ./promtail-config.yml:/etc/promtail/config.yml
    command: -config.file=/etc/promtail/config.yml
```

### Structured Logging

```typescript
// Recommended log format
import { Logger } from '@nestjs/common';

const logger = new Logger('GenerationService');

// Success case
logger.log({
  message: 'Image generation completed',
  userId: 'user_123',
  imageId: 'img_456',
  duration: 3.4,
  model: 'dall-e-3',
});

// Error case
logger.error({
  message: 'Image generation failed',
  userId: 'user_123',
  error: error.message,
  stack: error.stack,
  model: 'dall-e-3',
});
```

## Performance Monitoring

### SLA Targets

| Metric                  | Target  | Critical Threshold |
| ----------------------- | ------- | ------------------ |
| API Response Time (p95) | < 500ms | > 2s               |
| Service Availability    | > 99.9% | < 99%              |
| Error Rate              | < 0.1%  | > 1%               |
| Image Generation Time   | < 30s   | > 120s             |

### Load Testing

```bash
# Install k6
npm install -g k6

# Run load test
k6 run infrastructure/testing/load-tests/api-gateway.js

# Monitor during load test
watch 'curl -s http://localhost:9090/api/v1/query?query=rate(http_requests_total[1m])'
```

## Troubleshooting Monitoring

### Common Issues

#### Prometheus not scraping metrics

```bash
# Check Prometheus targets
curl http://localhost:9090/api/v1/targets

# Verify service metrics endpoint
curl http://localhost:8091/metrics
```

#### Grafana dashboard not loading

```bash
# Check Grafana logs
docker logs grafana

# Verify Prometheus data source
curl -u admin:admin http://localhost:3000/api/datasources
```

#### High memory usage

```bash
# Check Prometheus retention
curl http://localhost:9090/api/v1/status/tsdb

# Adjust retention in prometheus.yml
--storage.tsdb.retention.time=15d
```

## Maintenance

### Daily Tasks

- Review alert notifications
- Check dashboard for anomalies
- Verify backup completion
- Monitor resource trends

### Weekly Tasks

- Review performance trends
- Update alert thresholds
- Clean up old metrics data
- Test alert notifications

### Monthly Tasks

- Capacity planning review
- Dashboard optimization
- Metrics retention policy review
- Monitoring system updates

---

**Next Steps**: [Learn Maintenance Procedures](./maintenance.md)
