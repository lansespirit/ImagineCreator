# Health Check System Documentation

## Overview

The Health Check System provides comprehensive monitoring capabilities for the ImagineCreator backend monolith application. Built using NestJS Terminus, it offers multiple health endpoints for different monitoring scenarios including container orchestration, load balancing, and application monitoring.

## Architecture

### Health Check Structure
```
backend/src/health/
├── controllers/
│   └── health.controller.ts      # REST endpoints for health checks
├── indicators/
│   ├── database-health.indicator.ts      # Database connectivity & performance
│   ├── system-health.indicator.ts        # System resources & application status
│   └── external-services-health.indicator.ts  # External API dependencies
├── health.module.ts              # Module configuration
└── index.ts                      # Module exports
```

## Health Endpoints

### 1. Basic Health Check
- **Endpoint**: `GET /health`
- **Purpose**: Quick liveness probe for basic application status
- **Response Time**: < 100ms
- **Usage**: Container orchestration liveness probe

### 2. Readiness Check
- **Endpoint**: `GET /health/ready`
- **Purpose**: Comprehensive check including database and critical services
- **Checks**: Application, Database, System Resources
- **Usage**: Container orchestration readiness probe

### 3. Liveness Probe
- **Endpoint**: `GET /health/live`
- **Purpose**: Minimal check for container restart decisions
- **Response Time**: < 50ms
- **Usage**: Kubernetes/Docker liveness probe

### 4. Database Health
- **Endpoint**: `GET /health/database`
- **Purpose**: Detailed database health monitoring
- **Checks**:
  - Database connectivity test
  - Query performance measurement
  - Schema integrity verification
  - Multi-schema validation

### 5. System Resources
- **Endpoint**: `GET /health/system`
- **Purpose**: System resource monitoring
- **Checks**:
  - Memory usage (heap and system)
  - CPU load average
  - Disk space availability
  - Process information

### 6. External Services
- **Endpoint**: `GET /health/external`
- **Purpose**: Third-party service availability
- **Checks**:
  - OpenAI API connectivity
  - Stability AI API status
  - Stripe payment service
  - Redis cache (if enabled)
  - Email service configuration

### 7. Comprehensive Health
- **Endpoint**: `GET /health/detailed`
- **Purpose**: Complete system health overview
- **Includes**: All above checks in single response
- **Usage**: Monitoring dashboards and alerting

### 8. Simple Status
- **Endpoint**: `GET /health/status`
- **Purpose**: Load balancer-friendly status check
- **Response**: Simple JSON with service status
- **Usage**: Load balancers, CDNs, reverse proxies

### 9. Startup Probe
- **Endpoint**: `GET /health/startup`
- **Purpose**: Application initialization validation
- **Usage**: Container startup verification

### 10. Metrics
- **Endpoint**: `GET /health/metrics`
- **Purpose**: Detailed metrics for monitoring systems
- **Format**: Structured metrics data
- **Usage**: Prometheus, Grafana, monitoring tools

## Health Indicators

### Database Health Indicator
Monitors PostgreSQL database health:

```typescript
// Connectivity test
await dataSource.query('SELECT 1 as health_check');

// Performance measurement
const startTime = Date.now();
// ... execute query
const responseTime = Date.now() - startTime;

// Schema integrity verification
const expectedSchemas = [
  'user_service', 'template_service', 'generation_service',
  'ai_agent_service', 'analytics_service', 'notification_service'
];
```

**Key Features**:
- Response time measurement
- Connection pool monitoring
- Multi-schema validation
- Performance benchmarking

### System Health Indicator
Monitors system resources and application state:

```typescript
// Memory monitoring
const memoryUsage = process.memoryUsage();
const systemMemory = {
  total: os.totalmem(),
  free: os.freemem(),
  used: os.totalmem() - os.freemem(),
};

// CPU monitoring
const cpuUsage = process.cpuUsage();
const loadAvg = os.loadavg();

// Environment validation
const criticalEnvVars = ['NODE_ENV', 'DB_HOST', 'DB_PORT', 'JWT_SECRET'];
```

**Key Features**:
- Memory usage thresholds (90% heap, 85% system)
- CPU load monitoring
- Environment variable validation
- Process information tracking

### External Services Health Indicator
Monitors third-party service availability:

```typescript
// HTTP health checks with timeout
const response = await fetch(url, {
  method: 'GET',
  headers: { 'Authorization': `Bearer ${apiKey}` },
  signal: AbortSignal.timeout(5000),
});

// Service configuration validation
const emailConfig = {
  provider: this.configService.get('EMAIL_PROVIDER'),
  fromAddress: this.configService.get('EMAIL_FROM_ADDRESS'),
};
```

**Key Features**:
- HTTP timeout handling (5 seconds)
- API key validation
- Configuration verification
- Response time measurement

## Response Formats

### Healthy Response (200)
```json
{
  "status": "ok",
  "info": {
    "app": {
      "status": "up",
      "environment": "development",
      "uptime": "120s"
    },
    "database": {
      "status": "up",
      "responseTime": "25ms"
    }
  },
  "error": {},
  "details": {
    "app": { "status": "up" },
    "database": { "status": "up" }
  }
}
```

### Unhealthy Response (503)
```json
{
  "status": "error",
  "info": {},
  "error": {
    "database": {
      "status": "down",
      "message": "Database connection failed"
    }
  },
  "details": {
    "app": { "status": "up" },
    "database": { "status": "down" }
  }
}
```

## Configuration

### Environment Variables
Health checks respect application configuration:

```env
# Database configuration
DB_HOST=localhost
DB_PORT=5442
DB_NAME=imagine_creator

# External services
OPENAI_API_KEY=sk-...
STABILITY_API_KEY=sk-...
STRIPE_SECRET_KEY=sk_test_...

# Health check specific
HEALTH_CHECK_TIMEOUT=30000
HEALTH_CHECK_INTERVAL=30000
```

### Customization Options
- **Timeout Configuration**: Adjust check timeouts via environment
- **Threshold Tuning**: Memory and CPU warning thresholds
- **Service Selection**: Enable/disable specific external service checks
- **Caching**: Response caching for frequently accessed endpoints

## Monitoring Integration

### Container Orchestration
```yaml
# Kubernetes deployment
livenessProbe:
  httpGet:
    path: /health/live
    port: 8090
  initialDelaySeconds: 30
  periodSeconds: 10

readinessProbe:
  httpGet:
    path: /health/ready
    port: 8090
  initialDelaySeconds: 5
  periodSeconds: 5

startupProbe:
  httpGet:
    path: /health/startup
    port: 8090
  failureThreshold: 30
  periodSeconds: 10
```

### Load Balancer Configuration
```nginx
# Nginx upstream health check
upstream backend {
    server backend1:8090;
    server backend2:8090;
}

# Health check configuration
location = /health/status {
    access_log off;
    return 200 "healthy\n";
    add_header Content-Type text/plain;
}
```

### Monitoring Tools
```bash
# Prometheus scraping
curl http://localhost:8090/health/metrics

# Simple monitoring script
#!/bin/bash
HEALTH_URL="http://localhost:8090/health"
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" $HEALTH_URL)

if [ "$RESPONSE" -eq 200 ]; then
    echo "Service is healthy"
    exit 0
else
    echo "Service is unhealthy (HTTP $RESPONSE)"
    exit 1
fi
```

## Performance Considerations

### Response Time Targets
- **Liveness**: < 50ms
- **Basic Health**: < 100ms
- **Readiness**: < 500ms
- **Detailed**: < 2000ms
- **External Services**: < 5000ms (with timeout)

### Caching Strategy
- **Static Data**: Application info cached for 1 minute
- **Database**: Connection check cached for 30 seconds
- **External Services**: Status cached for 2 minutes
- **System Resources**: Real-time (no caching)

### Error Handling
- **Timeout Protection**: All external calls have timeouts
- **Graceful Degradation**: Partial failures don't block entire health check
- **Retry Logic**: Failed external services retried with backoff
- **Circuit Breaker**: Repeated failures temporarily skip checks

## Security Considerations

### Information Exposure
- **No Sensitive Data**: API keys and secrets never exposed in responses
- **Error Messages**: Generic error messages in production
- **Internal Details**: System details limited in production environment
- **Access Control**: Health endpoints can be restricted by IP/network

### Production Hardening
```typescript
// Production configuration example
const isProduction = process.env.NODE_ENV === 'production';

const healthResponse = {
  status: 'ok',
  // Only expose minimal info in production
  ...(isProduction ? {} : {
    details: detailedSystemInfo,
    debug: debugInformation
  })
};
```

## Troubleshooting Guide

### Common Issues

#### Database Health Failures
```bash
# Check database connectivity
curl -s http://localhost:8090/health/database | jq '.error'

# Common causes:
# - Database server down
# - Connection pool exhausted
# - Network connectivity issues
# - Schema migration pending
```

#### System Resource Warnings
```bash
# Check system resources
curl -s http://localhost:8090/health/system | jq '.info.system_resources'

# Common causes:
# - Memory leaks in application
# - High CPU usage
# - Disk space exhaustion
# - Too many concurrent connections
```

#### External Service Failures
```bash
# Check external services
curl -s http://localhost:8090/health/external | jq '.error'

# Common causes:
# - API key expired or invalid
# - Service rate limiting
# - Network connectivity issues
# - Service maintenance/outage
```

### Monitoring Best Practices

1. **Multi-layered Monitoring**: Use different endpoints for different purposes
2. **Alert Thresholds**: Set appropriate thresholds for each metric type
3. **Baseline Establishment**: Monitor normal patterns to identify anomalies
4. **Documentation**: Keep health check documentation updated
5. **Testing**: Regularly test health checks in different failure scenarios

The health check system provides comprehensive monitoring capabilities while maintaining performance and security standards appropriate for production environments.