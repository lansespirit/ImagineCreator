# API Gateway Service - API Specification

## Overview

This document provides comprehensive API specification for the API Gateway Service, including management endpoints, proxy configuration, health checks, and monitoring APIs. The gateway primarily serves as a proxy for backend services while exposing management and monitoring endpoints.

## Base Configuration

```yaml
openapi: 3.0.3
info:
  title: ImagineCreator API Gateway
  version: 1.0.0
  description: Enterprise API Gateway for ImagineCreator microservices ecosystem
  contact:
    name: Platform Team
    url: https://github.com/imaginecreator/api-gateway
  license:
    name: MIT
    url: https://opensource.org/licenses/MIT
servers:
  - url: http://localhost:8090
    description: Development server
  - url: https://api.imaginecreator.com
    description: Production server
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
      description: Admin JWT token for management endpoints
```

## Gateway Management APIs

### 1. Health Check Endpoints

#### System Health Check
```yaml
/health:
  get:
    summary: Get overall system health status
    description: Returns comprehensive health information including all backend services
    operationId: getSystemHealth
    security: []
    responses:
      200:
        description: System is healthy
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/HealthResponse'
            example:
              status: "healthy"
              timestamp: "2024-01-15T10:30:00Z"
              version: "1.0.0"
              uptime: 86400
              checks:
                database: { status: "healthy", responseTime: 23 }
                redis: { status: "healthy", responseTime: 5 }
                user-service: { status: "healthy", responseTime: 45 }
                template-service: { status: "healthy", responseTime: 67 }
      503:
        description: System is unhealthy
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/HealthResponse'
            example:
              status: "unhealthy"
              timestamp: "2024-01-15T10:30:00Z"
              version: "1.0.0"
              uptime: 86400
              checks:
                database: { status: "healthy", responseTime: 23 }
                redis: { status: "unhealthy", responseTime: 5000, error: "Connection timeout" }
    tags: [Health]
```

#### Readiness Check
```yaml
/ready:
  get:
    summary: Check if service is ready to accept traffic
    description: Used by Kubernetes readiness probes
    operationId: getReadiness
    security: []
    responses:
      200:
        description: Service is ready
        content:
          application/json:
            schema:
              type: object
              properties:
                ready:
                  type: boolean
                  example: true
                timestamp:
                  type: string
                  format: date-time
      503:
        description: Service is not ready
        content:
          application/json:
            schema:
              type: object
              properties:
                ready:
                  type: boolean
                  example: false
                reason:
                  type: string
                  example: "Redis connection not available"
    tags: [Health]
```

#### Liveness Check
```yaml
/live:
  get:
    summary: Check if service is alive
    description: Used by Kubernetes liveness probes
    operationId: getLiveness
    security: []
    responses:
      200:
        description: Service is alive
        content:
          application/json:
            schema:
              type: object
              properties:
                alive:
                  type: boolean
                  example: true
                pid:
                  type: integer
                  example: 1234
                timestamp:
                  type: string
                  format: date-time
    tags: [Health]
```

### 2. Metrics and Monitoring Endpoints

#### Prometheus Metrics
```yaml
/metrics:
  get:
    summary: Get Prometheus metrics
    description: Returns all gateway metrics in Prometheus format
    operationId: getMetrics
    security: []
    responses:
      200:
        description: Prometheus metrics
        content:
          text/plain:
            schema:
              type: string
              example: |
                # HELP gateway_requests_total Total number of requests processed
                # TYPE gateway_requests_total counter
                gateway_requests_total{method="GET",path="/api/v1/users",status_code="200",user_tier="professional"} 1234
                gateway_requests_total{method="POST",path="/api/v1/templates",status_code="201",user_tier="basic"} 567
                
                # HELP gateway_request_duration_seconds Request processing duration
                # TYPE gateway_request_duration_seconds histogram
                gateway_request_duration_seconds_bucket{method="GET",path="/api/v1/users",user_tier="professional",le="0.01"} 12
    tags: [Monitoring]
```

#### System Statistics
```yaml
/admin/stats:
  get:
    summary: Get detailed system statistics
    description: Returns comprehensive gateway performance statistics
    operationId: getSystemStats
    security:
      - adminAuth: []
    responses:
      200:
        description: System statistics
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/SystemStatsResponse'
            example:
              requests:
                total: 1000000
                success: 990000
                errors: 10000
                rate: 1250.5
              performance:
                averageResponseTime: 45.2
                p95ResponseTime: 156.7
                p99ResponseTime: 234.1
              services:
                user-service: 
                  requests: 250000
                  errors: 1250
                  avgResponseTime: 23.4
                  circuitBreakerState: "closed"
              cache:
                hitRate: 0.85
                totalHits: 425000
                totalMisses: 75000
      401:
        $ref: '#/components/responses/Unauthorized'
      403:
        $ref: '#/components/responses/Forbidden'
    tags: [Monitoring]
```

### 3. Configuration Management

#### Get Gateway Configuration
```yaml
/admin/config:
  get:
    summary: Get current gateway configuration
    description: Returns the current routing and policy configuration
    operationId: getGatewayConfig
    security:
      - adminAuth: []
    responses:
      200:
        description: Gateway configuration
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/GatewayConfigResponse'
            example:
              routing:
                rules:
                  - pattern: "/api/v1/users/**"
                    target: "http://user-service:8091"
                    timeout: 5000
                    retryPolicy: { maxRetries: 3, backoffMs: 1000 }
                  - pattern: "/api/v1/templates/**"
                    target: "http://template-service:8093"
                    timeout: 10000
                    retryPolicy: { maxRetries: 2, backoffMs: 2000 }
              rateLimiting:
                enabled: true
                defaultLimits:
                  free: { perMinute: 100, perHour: 1000 }
                  basic: { perMinute: 200, perHour: 2000 }
              circuitBreaker:
                enabled: true
                errorThreshold: 50
                resetTimeout: 30000
      401:
        $ref: '#/components/responses/Unauthorized'
      403:
        $ref: '#/components/responses/Forbidden'
    tags: [Configuration]
```

#### Update Gateway Configuration
```yaml
  put:
    summary: Update gateway configuration
    description: Updates routing rules, rate limits, and other gateway policies
    operationId: updateGatewayConfig
    security:
      - adminAuth: []
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/UpdateGatewayConfigRequest'
          example:
            routing:
              rules:
                - pattern: "/api/v2/users/**"
                  target: "http://user-service-v2:8091"
                  timeout: 5000
            rateLimiting:
              defaultLimits:
                free: { perMinute: 150, perHour: 1500 }
    responses:
      200:
        description: Configuration updated successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/ConfigUpdateResponse'
            example:
              success: true
              message: "Configuration updated successfully"
              appliedAt: "2024-01-15T10:30:00Z"
              affectedRoutes: ["/api/v2/users/**"]
      400:
        $ref: '#/components/responses/BadRequest'
      401:
        $ref: '#/components/responses/Unauthorized'
      403:
        $ref: '#/components/responses/Forbidden'
    tags: [Configuration]
```

### 4. Authentication Management

#### Refresh JWT Token
```yaml
/auth/refresh:
  post:
    summary: Refresh JWT access token
    description: Refreshes an expired JWT token using a valid refresh token
    operationId: refreshToken
    security: []
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/RefreshTokenRequest'
          example:
            refreshToken: "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9..."
    responses:
      200:
        description: Token refreshed successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/RefreshTokenResponse'
            example:
              accessToken: "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9..."
              refreshToken: "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9..."
              expiresIn: 3600
              tokenType: "Bearer"
        headers:
          X-New-Access-Token:
            description: New access token
            schema:
              type: string
          X-New-Refresh-Token:
            description: New refresh token
            schema:
              type: string
      400:
        description: Invalid refresh token
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/ErrorResponse'
            example:
              error:
                code: "INVALID_REFRESH_TOKEN"
                message: "Refresh token is invalid or expired"
      401:
        $ref: '#/components/responses/Unauthorized'
    tags: [Authentication]
```

#### Logout
```yaml
/auth/logout:
  post:
    summary: Logout user and invalidate tokens
    description: Invalidates the current JWT token and refresh token
    operationId: logout
    security:
      - bearerAuth: []
    responses:
      200:
        description: Logout successful
        content:
          application/json:
            schema:
              type: object
              properties:
                success:
                  type: boolean
                  example: true
                message:
                  type: string
                  example: "Logout successful"
      401:
        $ref: '#/components/responses/Unauthorized'
    tags: [Authentication]
```

### 5. Rate Limiting Management

#### Get Rate Limit Status
```yaml
/rate-limit/status:
  get:
    summary: Get current rate limit status for the authenticated user
    description: Returns remaining quota and reset times for the current user
    operationId: getRateLimitStatus
    security:
      - bearerAuth: []
    responses:
      200:
        description: Rate limit status
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/RateLimitStatusResponse'
            example:
              userId: "user-123"
              membershipTier: "professional"
              quotas:
                perMinute: { limit: 300, remaining: 245, resetTime: "2024-01-15T10:31:00Z" }
                perHour: { limit: 5000, remaining: 4756, resetTime: "2024-01-15T11:00:00Z" }
                perDay: { limit: 50000, remaining: 47834, resetTime: "2024-01-16T00:00:00Z" }
              specialLimits:
                generation: { limit: 50, remaining: 38, resetTime: "2024-01-15T11:00:00Z" }
      401:
        $ref: '#/components/responses/Unauthorized'
    tags: [Rate Limiting]
```

#### Reset Rate Limit (Admin)
```yaml
/admin/rate-limit/reset:
  post:
    summary: Reset rate limits for a specific user or IP
    description: Admin endpoint to reset rate limiting counters
    operationId: resetRateLimit
    security:
      - adminAuth: []
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ResetRateLimitRequest'
          example:
            userId: "user-123"
            reason: "Customer support request"
    responses:
      200:
        description: Rate limit reset successfully
        content:
          application/json:
            schema:
              type: object
              properties:
                success:
                  type: boolean
                  example: true
                message:
                  type: string
                  example: "Rate limit reset for user user-123"
                resetAt:
                  type: string
                  format: date-time
      400:
        $ref: '#/components/responses/BadRequest'
      401:
        $ref: '#/components/responses/Unauthorized'
      403:
        $ref: '#/components/responses/Forbidden'
    tags: [Rate Limiting]
```

### 6. Circuit Breaker Management

#### Get Circuit Breaker Status
```yaml
/admin/circuit-breaker/status:
  get:
    summary: Get circuit breaker status for all services
    description: Returns current circuit breaker states and statistics
    operationId: getCircuitBreakerStatus
    security:
      - adminAuth: []
    responses:
      200:
        description: Circuit breaker status
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CircuitBreakerStatusResponse'
            example:
              services:
                user-service:
                  state: "closed"
                  errorCount: 5
                  successCount: 995
                  errorRate: 0.005
                  lastFailure: null
                template-service:
                  state: "half-open"
                  errorCount: 25
                  successCount: 975
                  errorRate: 0.025
                  lastFailure: "2024-01-15T10:25:00Z"
                generation-service:
                  state: "open"
                  errorCount: 100
                  successCount: 900
                  errorRate: 0.10
                  lastFailure: "2024-01-15T10:29:00Z"
                  nextAttemptAt: "2024-01-15T10:32:00Z"
      401:
        $ref: '#/components/responses/Unauthorized'
      403:
        $ref: '#/components/responses/Forbidden'
    tags: [Circuit Breaker]
```

#### Reset Circuit Breaker
```yaml
/admin/circuit-breaker/reset:
  post:
    summary: Manually reset circuit breaker for a service
    description: Forces a circuit breaker to closed state
    operationId: resetCircuitBreaker
    security:
      - adminAuth: []
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ResetCircuitBreakerRequest'
          example:
            serviceId: "generation-service"
            reason: "Service issue resolved"
    responses:
      200:
        description: Circuit breaker reset successfully
        content:
          application/json:
            schema:
              type: object
              properties:
                success:
                  type: boolean
                  example: true
                serviceId:
                  type: string
                  example: "generation-service"
                previousState:
                  type: string
                  example: "open"
                newState:
                  type: string
                  example: "closed"
                resetAt:
                  type: string
                  format: date-time
      400:
        $ref: '#/components/responses/BadRequest'
      401:
        $ref: '#/components/responses/Unauthorized'
      403:
        $ref: '#/components/responses/Forbidden'
    tags: [Circuit Breaker]
```

## Proxy Endpoints

### 1. Service Proxying

All backend service endpoints are proxied through the gateway with the following patterns:

```yaml
# User Service Proxy
/api/v1/users/**:
  x-gateway-proxy:
    target: http://user-service:8091
    preserveHost: false
    timeout: 5000
    retries: 3
    authentication: required
    rateLimit: true
    circuitBreaker: true

# Template Service Proxy  
/api/v1/templates/**:
  x-gateway-proxy:
    target: http://template-service:8093
    preserveHost: false
    timeout: 10000
    retries: 2
    authentication: required
    rateLimit: true
    circuitBreaker: true

# AI Agent Service Proxy
/api/v1/agents/**:
  x-gateway-proxy:
    target: http://ai-agent-service:8092
    preserveHost: false
    timeout: 30000
    retries: 1
    authentication: required
    rateLimit: true
    circuitBreaker: true
    websocket: true

# Generation Service Proxy
/api/v1/generate/**:
  x-gateway-proxy:
    target: http://generation-service:8094
    preserveHost: false
    timeout: 60000
    retries: 0
    authentication: required
    rateLimit: true
    circuitBreaker: true

# Analytics Service Proxy
/api/v1/analytics/**:
  x-gateway-proxy:
    target: http://analytics-service:8095
    preserveHost: false
    timeout: 5000
    retries: 3
    authentication: required
    rateLimit: true
    circuitBreaker: true
```

### 2. WebSocket Proxy

The gateway supports WebSocket proxy for real-time features:

```typescript
// WebSocket upgrade handling
WebSocket: /ws/{service}
  - /ws/agents → ws://ai-agent-service:8092/ws
  - /ws/collaboration → ws://ai-agent-service:8092/collaboration
  - /ws/notifications → ws://notification-service:8096/ws
```

## Response Headers

### Standard Headers

All responses include these standard headers:

```http
X-Gateway-Version: 1.0.0
X-Request-ID: req-123e4567-e89b-12d3-a456-426614174000
X-Response-Time: 45ms
X-Service-Name: api-gateway
X-Timestamp: 2024-01-15T10:30:00Z
```

### Rate Limiting Headers

Rate-limited responses include:

```http
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 999
X-RateLimit-Reset: 1642248600
X-RateLimit-Policy: 1000;w=3600
```

### Circuit Breaker Headers

When circuit breaker is active:

```http
X-Circuit-Breaker-State: open
X-Circuit-Breaker-Service: generation-service
X-Retry-After: 300
```

### Authentication Headers

Authentication-related headers:

```http
X-User-ID: user-123
X-User-Tier: professional
X-Session-ID: sess-456
```

## Schema Definitions

### 1. Core Schemas

```yaml
components:
  schemas:
    HealthResponse:
      type: object
      required: [status, timestamp, version]
      properties:
        status:
          type: string
          enum: [healthy, unhealthy, degraded]
        timestamp:
          type: string
          format: date-time
        version:
          type: string
        uptime:
          type: integer
          description: Uptime in seconds
        checks:
          type: object
          additionalProperties:
            $ref: '#/components/schemas/HealthCheck'

    HealthCheck:
      type: object
      required: [status]
      properties:
        status:
          type: string
          enum: [healthy, unhealthy, degraded]
        responseTime:
          type: integer
          description: Response time in milliseconds
        error:
          type: string
          description: Error message if unhealthy
        lastChecked:
          type: string
          format: date-time

    SystemStatsResponse:
      type: object
      properties:
        requests:
          type: object
          properties:
            total:
              type: integer
            success:
              type: integer
            errors:
              type: integer
            rate:
              type: number
              description: Requests per second
        performance:
          type: object
          properties:
            averageResponseTime:
              type: number
            p95ResponseTime:
              type: number
            p99ResponseTime:
              type: number
        services:
          type: object
          additionalProperties:
            $ref: '#/components/schemas/ServiceStats'
        cache:
          type: object
          properties:
            hitRate:
              type: number
              minimum: 0
              maximum: 1
            totalHits:
              type: integer
            totalMisses:
              type: integer

    ServiceStats:
      type: object
      properties:
        requests:
          type: integer
        errors:
          type: integer
        avgResponseTime:
          type: number
        circuitBreakerState:
          type: string
          enum: [closed, half-open, open]
```

### 2. Configuration Schemas

```yaml
    GatewayConfigResponse:
      type: object
      properties:
        routing:
          type: object
          properties:
            rules:
              type: array
              items:
                $ref: '#/components/schemas/RoutingRule'
        rateLimiting:
          $ref: '#/components/schemas/RateLimitingConfig'
        circuitBreaker:
          $ref: '#/components/schemas/CircuitBreakerConfig'
        security:
          $ref: '#/components/schemas/SecurityConfig'

    RoutingRule:
      type: object
      required: [pattern, target]
      properties:
        pattern:
          type: string
          example: "/api/v1/users/**"
        target:
          type: string
          format: uri
          example: "http://user-service:8091"
        timeout:
          type: integer
          minimum: 1000
          maximum: 300000
        retryPolicy:
          $ref: '#/components/schemas/RetryPolicy'
        loadBalancing:
          type: string
          enum: [round-robin, least-connections, weighted, resource-aware]

    RetryPolicy:
      type: object
      properties:
        maxRetries:
          type: integer
          minimum: 0
          maximum: 5
        backoffMs:
          type: integer
          minimum: 100
        backoffMultiplier:
          type: number
          minimum: 1.0
          default: 2.0

    RateLimitingConfig:
      type: object
      properties:
        enabled:
          type: boolean
        defaultLimits:
          type: object
          additionalProperties:
            $ref: '#/components/schemas/RateLimits'

    RateLimits:
      type: object
      properties:
        perSecond:
          type: integer
          minimum: 1
        perMinute:
          type: integer
          minimum: 1
        perHour:
          type: integer
          minimum: 1
        perDay:
          type: integer
          minimum: 1
```

### 3. Authentication Schemas

```yaml
    RefreshTokenRequest:
      type: object
      required: [refreshToken]
      properties:
        refreshToken:
          type: string
          minLength: 10

    RefreshTokenResponse:
      type: object
      required: [accessToken, refreshToken, expiresIn, tokenType]
      properties:
        accessToken:
          type: string
        refreshToken:
          type: string
        expiresIn:
          type: integer
          description: Token expiration in seconds
        tokenType:
          type: string
          enum: [Bearer]

    RateLimitStatusResponse:
      type: object
      properties:
        userId:
          type: string
        membershipTier:
          type: string
        quotas:
          type: object
          properties:
            perMinute:
              $ref: '#/components/schemas/QuotaStatus'
            perHour:
              $ref: '#/components/schemas/QuotaStatus'
            perDay:
              $ref: '#/components/schemas/QuotaStatus'
        specialLimits:
          type: object
          additionalProperties:
            $ref: '#/components/schemas/QuotaStatus'

    QuotaStatus:
      type: object
      properties:
        limit:
          type: integer
        remaining:
          type: integer
        resetTime:
          type: string
          format: date-time
```

### 4. Circuit Breaker Schemas

```yaml
    CircuitBreakerStatusResponse:
      type: object
      properties:
        services:
          type: object
          additionalProperties:
            $ref: '#/components/schemas/CircuitBreakerState'

    CircuitBreakerState:
      type: object
      properties:
        state:
          type: string
          enum: [closed, half-open, open]
        errorCount:
          type: integer
        successCount:
          type: integer
        errorRate:
          type: number
          minimum: 0
          maximum: 1
        lastFailure:
          type: string
          format: date-time
          nullable: true
        nextAttemptAt:
          type: string
          format: date-time
          nullable: true

    ResetCircuitBreakerRequest:
      type: object
      required: [serviceId]
      properties:
        serviceId:
          type: string
        reason:
          type: string
          maxLength: 200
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
              code: "VALIDATION_ERROR"
              message: "Request validation failed"
              details:
                field: "refreshToken"
                message: "RefreshToken is required"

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

    Forbidden:
      description: Insufficient permissions
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorResponse'
          example:
            error:
              code: "FORBIDDEN"
              message: "Insufficient permissions for this operation"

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
              message: "Rate limit exceeded"
              details:
                limit: 1000
                remaining: 0
                resetTime: "2024-01-15T11:00:00Z"

    ServiceUnavailable:
      description: Backend service unavailable
      headers:
        X-Circuit-Breaker-State:
          schema:
            type: string
        Retry-After:
          schema:
            type: integer
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorResponse'
          example:
            error:
              code: "SERVICE_UNAVAILABLE"
              message: "Backend service temporarily unavailable"
              details:
                service: "generation-service"
                circuitBreakerState: "open"
                retryAfter: 300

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

## Code Examples

### JavaScript/TypeScript Client

```typescript
import axios, { AxiosInstance } from 'axios';

class GatewayClient {
  private client: AxiosInstance;

  constructor(baseURL: string, apiKey?: string) {
    this.client = axios.create({
      baseURL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
        ...(apiKey && { 'X-API-Key': apiKey })
      }
    });

    // Add request interceptor for auth tokens
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('access_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Add response interceptor for token refresh
    this.client.interceptors.response.use(
      (response) => {
        // Check for new tokens in response headers
        const newAccessToken = response.headers['x-new-access-token'];
        const newRefreshToken = response.headers['x-new-refresh-token'];
        
        if (newAccessToken) {
          localStorage.setItem('access_token', newAccessToken);
        }
        if (newRefreshToken) {
          localStorage.setItem('refresh_token', newRefreshToken);
        }
        
        return response;
      },
      async (error) => {
        if (error.response?.status === 401) {
          // Try to refresh token
          const refreshToken = localStorage.getItem('refresh_token');
          if (refreshToken) {
            try {
              const response = await this.refreshToken(refreshToken);
              localStorage.setItem('access_token', response.accessToken);
              localStorage.setItem('refresh_token', response.refreshToken);
              
              // Retry original request
              error.config.headers.Authorization = `Bearer ${response.accessToken}`;
              return this.client.request(error.config);
            } catch (refreshError) {
              // Redirect to login
              window.location.href = '/login';
            }
          }
        }
        return Promise.reject(error);
      }
    );
  }

  // Health check
  async getHealth() {
    const response = await this.client.get('/health');
    return response.data;
  }

  // Get system statistics
  async getStats() {
    const response = await this.client.get('/admin/stats');
    return response.data;
  }

  // Refresh token
  async refreshToken(refreshToken: string) {
    const response = await this.client.post('/auth/refresh', {
      refreshToken
    });
    return response.data;
  }

  // Get rate limit status
  async getRateLimitStatus() {
    const response = await this.client.get('/rate-limit/status');
    return response.data;
  }

  // Proxy request to backend service
  async proxyRequest(method: string, path: string, data?: any) {
    const response = await this.client.request({
      method,
      url: path,
      data
    });
    return response.data;
  }
}

// Usage example
const gateway = new GatewayClient('https://api.imaginecreator.com');

// Check health
gateway.getHealth().then(health => {
  console.log('Gateway health:', health);
});

// Make authenticated request to backend service
gateway.proxyRequest('GET', '/api/v1/users/profile').then(profile => {
  console.log('User profile:', profile);
});
```

### Python Client Example

```python
import requests
import time
from typing import Dict, Any, Optional

class GatewayClient:
    def __init__(self, base_url: str, api_key: Optional[str] = None):
        self.base_url = base_url.rstrip('/')
        self.session = requests.Session()
        self.session.timeout = 30
        
        if api_key:
            self.session.headers.update({'X-API-Key': api_key})
            
        self.access_token = None
        self.refresh_token = None

    def set_auth_tokens(self, access_token: str, refresh_token: str):
        """Set authentication tokens"""
        self.access_token = access_token
        self.refresh_token = refresh_token
        self.session.headers.update({
            'Authorization': f'Bearer {access_token}'
        })

    def refresh_auth_token(self) -> Dict[str, Any]:
        """Refresh authentication token"""
        if not self.refresh_token:
            raise ValueError("No refresh token available")
            
        response = self.session.post(f'{self.base_url}/auth/refresh', json={
            'refreshToken': self.refresh_token
        })
        
        if response.status_code == 200:
            data = response.json()
            self.set_auth_tokens(data['accessToken'], data['refreshToken'])
            return data
        else:
            raise Exception(f"Token refresh failed: {response.status_code}")

    def get_health(self) -> Dict[str, Any]:
        """Get gateway health status"""
        response = self.session.get(f'{self.base_url}/health')
        return response.json()

    def get_stats(self) -> Dict[str, Any]:
        """Get system statistics (admin only)"""
        response = self.session.get(f'{self.base_url}/admin/stats')
        return response.json()

    def get_rate_limit_status(self) -> Dict[str, Any]:
        """Get current rate limit status"""
        response = self.session.get(f'{self.base_url}/rate-limit/status')
        return response.json()

    def get_circuit_breaker_status(self) -> Dict[str, Any]:
        """Get circuit breaker status (admin only)"""
        response = self.session.get(f'{self.base_url}/admin/circuit-breaker/status')
        return response.json()

    def proxy_request(self, method: str, path: str, **kwargs) -> requests.Response:
        """Make a request through the gateway proxy"""
        url = f'{self.base_url}{path}'
        
        try:
            response = self.session.request(method, url, **kwargs)
            
            # Check for new tokens in headers
            if 'X-New-Access-Token' in response.headers:
                new_access_token = response.headers['X-New-Access-Token']
                new_refresh_token = response.headers.get('X-New-Refresh-Token')
                
                if new_refresh_token:
                    self.set_auth_tokens(new_access_token, new_refresh_token)
                    
            return response
            
        except requests.exceptions.RequestException as e:
            if hasattr(e, 'response') and e.response.status_code == 401:
                # Try to refresh token and retry
                try:
                    self.refresh_auth_token()
                    return self.session.request(method, url, **kwargs)
                except Exception:
                    raise e
            raise e

    def wait_for_healthy(self, timeout: int = 300, interval: int = 5) -> bool:
        """Wait for gateway to become healthy"""
        start_time = time.time()
        
        while time.time() - start_time < timeout:
            try:
                health = self.get_health()
                if health['status'] == 'healthy':
                    return True
            except Exception:
                pass
                
            time.sleep(interval)
            
        return False

# Usage example
client = GatewayClient('https://api.imaginecreator.com')

# Wait for gateway to be healthy
if client.wait_for_healthy():
    print("Gateway is healthy")
    
    # Check system stats
    stats = client.get_stats()
    print(f"Total requests: {stats['requests']['total']}")
    
    # Make proxy request
    response = client.proxy_request('GET', '/api/v1/users/profile')
    if response.status_code == 200:
        profile = response.json()
        print(f"User profile: {profile}")
else:
    print("Gateway health check timeout")
```

This comprehensive API specification provides complete documentation for the API Gateway Service, including all management endpoints, proxy configuration, authentication flows, and client integration examples.