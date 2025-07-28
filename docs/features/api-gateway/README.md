# API Gateway Service

## Overview

The API Gateway Service is the unified entry point for all client requests in
the ImagineCreator ecosystem. It provides centralized routing, authentication,
authorization, rate limiting, monitoring, and security features for the entire
microservices architecture.

## Architecture

### System Position

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Applications                      │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │     Web App     │  │   Mobile App    │  │   Third Party   │ │
│  │   (Next.js)     │  │    (React)      │  │      APIs       │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                         HTTPS/WSS
                              │
┌─────────────────────────────────────────────────────────────────┐
│                     API Gateway (Port 8090)                    │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   Rate Limiter  │  │  Auth Middleware│  │  Load Balancer  │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   Router Core   │  │ Security Guards │  │ Metrics Collector│ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                      Service Mesh/HTTP
                              │
┌─────────────────────────────────────────────────────────────────┐
│                      Backend Microservices                     │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │  User Service   │  │Template Service │  │ Generation Svc  │ │
│  │    (8091)       │  │     (8093)      │  │     (8094)      │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
│  ┌─────────────────┐  ┌─────────────────┐                      │
│  │AI Agent Service │  │Analytics Service│                      │
│  │    (8092)       │  │     (8095)      │                      │
│  └─────────────────┘  └─────────────────┘                      │
└─────────────────────────────────────────────────────────────────┘
```

### Core Components

#### 1. Router Core

**Responsibility**: Request routing and service discovery

- Dynamic routing based on URL patterns and headers
- Service health checking and failover
- Circuit breaker pattern for fault tolerance
- Request/response transformation and validation

#### 2. Authentication Middleware

**Responsibility**: Centralized authentication and token validation

- JWT token validation and refresh
- User session management
- Service-to-service authentication
- OAuth 2.0 and OpenID Connect integration

#### 3. Authorization Engine

**Responsibility**: Fine-grained access control and permissions

- Role-Based Access Control (RBAC)
- Resource-level permissions
- Subscription tier enforcement
- API scope validation

#### 4. Rate Limiter

**Responsibility**: Traffic control and abuse prevention

- Multi-tier rate limiting (IP, User, API Key)
- Subscription-based quotas
- Burst handling and token bucket algorithms
- DDoS protection and blacklisting

#### 5. Load Balancer

**Responsibility**: Traffic distribution and performance optimization

- Round-robin and weighted load balancing
- Health-based routing decisions
- Sticky sessions for stateful services
- Auto-scaling integration

#### 6. Security Guards

**Responsibility**: Comprehensive security protection

- CORS policy enforcement
- Request/response sanitization
- SQL injection and XSS protection
- API key management and validation

#### 7. Metrics Collector

**Responsibility**: Observability and monitoring

- Request/response metrics collection
- Performance monitoring and alerting
- Distributed tracing integration
- Error tracking and analysis

## Key Features

### 1. Unified API Management

- **Centralized Routing**: Single entry point for all API requests
- **Version Management**: API versioning and backward compatibility
- **Documentation Integration**: Auto-generated API documentation
- **Developer Console**: Interactive API testing and exploration

### 2. Enterprise Security

- **Zero Trust Architecture**: Never trust, always verify approach
- **Multi-layer Authentication**: JWT, API Keys, OAuth integration
- **Advanced Rate Limiting**: Subscription-aware quota management
- **Threat Protection**: Real-time security monitoring and response

### 3. High Availability

- **Circuit Breaker Pattern**: Automatic failure detection and recovery
- **Health Checks**: Continuous service monitoring
- **Graceful Degradation**: Fallback strategies for service failures
- **Auto-scaling**: Dynamic scaling based on traffic patterns

### 4. Performance Optimization

- **Response Caching**: Intelligent caching with Redis
- **Request Compression**: Gzip/Brotli compression support
- **Connection Pooling**: Efficient connection management
- **CDN Integration**: Static asset delivery optimization

### 5. Comprehensive Monitoring

- **Real-time Metrics**: Prometheus-based metrics collection
- **Distributed Tracing**: Request flow visualization
- **Structured Logging**: Centralized log aggregation
- **Alerting System**: Proactive issue detection

## Technology Stack

> **📋 Complete Reference**: See
> [Technology Stack Guide](../../architecture/tech-stack.md) for detailed
> version matrix and configuration examples.

### Core Framework

- **Runtime**: Node.js 18+ with TypeScript 5.8.3 (strict mode)
- **Framework**: NestJS 11.1.3 with Express.js adapter
- **Validation**: class-validator and class-transformer
- **Configuration**: @nestjs/config with environment validation

### Security & Authentication

- **JWT Handling**: @nestjs/jwt with RS256 algorithm
- **Password Hashing**: bcrypt with adaptive cost factor
- **Rate Limiting**: @nestjs/throttler with Redis backend
- **Helmet.js**: Security headers and CORS protection

### Data & Caching

- **Cache**: Redis 8 for session storage and rate limiting
- **Database**: PostgreSQL 17 for configuration and logs
- **ORM**: TypeORM 0.3.25 with connection pooling
- **Validation**: Joi schemas for request/response validation

### Monitoring & Logging

- **Metrics**: Prometheus client with custom metrics
- **Tracing**: OpenTelemetry with Jaeger integration
- **Logging**: Winston with structured JSON output
- **Health Checks**: @nestjs/terminus for service monitoring

### Development Tools

- **API Documentation**: Swagger/OpenAPI 3.0 integration
- **Testing**: Jest with supertest for integration testing
- **Code Quality**: ESLint, Prettier, SonarQube integration
- **Development**: Hot reload with webpack and ts-node

## Service Integration

### 1. Microservices Routing

**Service Discovery Pattern**:

```typescript
// Dynamic service routing configuration
const serviceRoutes = {
  '/api/v1/users': {
    target: 'http://user-service:8091',
    healthCheck: '/health',
    circuitBreaker: { threshold: 50, timeout: 5000 },
  },
  '/api/v1/templates': {
    target: 'http://template-service:8093',
    healthCheck: '/health',
    circuitBreaker: { threshold: 50, timeout: 10000 },
  },
  '/api/v1/agents': {
    target: 'http://ai-agent-service:8092',
    healthCheck: '/health',
    circuitBreaker: { threshold: 30, timeout: 30000 },
  },
  '/api/v1/generate': {
    target: 'http://generation-service:8094',
    healthCheck: '/health',
    circuitBreaker: { threshold: 20, timeout: 60000 },
  },
  '/api/v1/analytics': {
    target: 'http://analytics-service:8095',
    healthCheck: '/health',
    circuitBreaker: { threshold: 50, timeout: 5000 },
  },
};
```

### 2. Authentication Flow

**JWT-based Authentication**:

1. **Token Validation**: Verify JWT signature and expiration
2. **User Context**: Extract user ID, roles, and permissions
3. **Service Forwarding**: Add service-to-service authentication headers
4. **Session Management**: Handle token refresh and logout

### 3. Rate Limiting Strategy

**Multi-tier Rate Limiting**:

```typescript
const rateLimitConfig = {
  anonymous: { requests: 100, window: 900 }, // 100 req/15min
  authenticated: { requests: 1000, window: 900 }, // 1000 req/15min
  premium: { requests: 5000, window: 900 }, // 5000 req/15min
  enterprise: { requests: 20000, window: 900 }, // 20000 req/15min
};
```

### 4. Circuit Breaker Configuration

**Fault Tolerance Settings**:

- **Error Threshold**: 50% error rate triggers circuit opening
- **Timeout**: Service-specific timeout values (5s-60s)
- **Recovery**: Exponential backoff with jitter
- **Fallback**: Cached responses or default values

## Environment Configuration

> **🔧 Complete Setup Guide**: See
> [Environment Variables Best Practices](../../development/environment-variables-best-practices.md)
> for detailed configuration examples.

```env
# Server Configuration
PORT=8090
NODE_ENV=production
API_PREFIX=/api/v1

# JWT Configuration
JWT_SECRET=your-256-bit-secret
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d
JWT_ALGORITHM=RS256

# Redis Configuration (Rate Limiting & Caching)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your-redis-password
REDIS_DB=0

# Service Discovery
USER_SERVICE_URL=http://user-service:8091
TEMPLATE_SERVICE_URL=http://template-service:8093
AI_AGENT_SERVICE_URL=http://ai-agent-service:8092
GENERATION_SERVICE_URL=http://generation-service:8094
ANALYTICS_SERVICE_URL=http://analytics-service:8095

# Security Configuration
CORS_ORIGIN=https://app.imaginecreator.com
CORS_METHODS=GET,POST,PUT,DELETE
CORS_CREDENTIALS=true

# Rate Limiting
RATE_LIMIT_WINDOW=900
RATE_LIMIT_MAX_REQUESTS=1000
RATE_LIMIT_SKIP_FAILED_REQUESTS=true

# Monitoring
PROMETHEUS_METRICS_PATH=/metrics
HEALTH_CHECK_PATH=/health
LOG_LEVEL=info
```

## Performance Metrics

### Target Performance Standards

- **Response Time**: <50ms for routing decisions
- **Throughput**: 10,000+ requests/second per instance
- **Availability**: 99.9% uptime with circuit breaker protection
- **Scalability**: Horizontal scaling up to 20+ instances

### Monitoring Dashboards

- **Request Metrics**: Volume, latency, error rates
- **Service Health**: Circuit breaker status, response times
- **Security Events**: Failed authentications, rate limit violations
- **Resource Usage**: CPU, memory, connection pool utilization

## Security Considerations

### 1. Authentication Security

- **JWT Best Practices**: Short-lived access tokens with refresh rotation
- **Token Storage**: Secure httpOnly cookies for web clients
- **Secret Management**: External secret management integration
- **Session Security**: Proper session invalidation and cleanup

### 2. API Security

- **Input Validation**: Comprehensive request validation and sanitization
- **Output Filtering**: Sensitive data filtering in responses
- **HTTPS Enforcement**: TLS 1.2+ with proper certificate management
- **Security Headers**: HSTS, CSP, X-Frame-Options enforcement

### 3. Rate Limiting Security

- **DDoS Protection**: Multi-layer rate limiting with IP blocking
- **Abuse Detection**: Behavioral analysis and anomaly detection
- **Whitelist/Blacklist**: Dynamic IP and user blocking capabilities
- **Geographic Restrictions**: Location-based access control

## Development Status

### Implementation Progress

- **Core Architecture**: ✅ Designed
- **Routing Engine**: ⏳ Planned
- **Authentication Middleware**: ⏳ Planned
- **Rate Limiting**: ⏳ Planned
- **Circuit Breaker**: ⏳ Planned
- **Monitoring Integration**: ⏳ Planned
- **Security Hardening**: ⏳ Planned

### Integration Points

- **User Management**: JWT token validation and user context
- **All Services**: HTTP proxy with health checking
- **Redis**: Caching and rate limiting backend
- **Prometheus**: Metrics collection and monitoring
- **Log Aggregation**: Centralized logging system

## Related Documentation

- **[Requirements](./requirements.md)** - Detailed functional and non-functional
  requirements
- **[Architecture](./architecture.md)** - System design and component
  architecture
- **[API Specification](./api-specification.md)** - REST API documentation and
  examples
- **[Implementation Guide](./implementation-guide.md)** - Step-by-step
  development guide

## Quick Links

- **[User Management](../user-management/README.md)** - Authentication and
  authorization integration
- **[Template Management](../template-management/README.md)** - Template service
  routing
- **[AI Agent System](../ai-agent-system/README.md)** - AI service orchestration
- **[Analytics System](../analytics/README.md)** - Metrics and monitoring
  integration
- **[Technology Stack](../../architecture/tech-stack.md)** - Complete technology
  reference
- **[Environment Setup](../../development/environment-variables-best-practices.md)** -
  Configuration guide
