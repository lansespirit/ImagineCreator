# API Gateway Service - Implementation Guide

## Overview

This implementation guide provides step-by-step instructions for developing,
deploying, and maintaining the API Gateway Service. Follow these phases to build
a production-ready enterprise gateway for the ImagineCreator ecosystem.

## Prerequisites

### Technical Requirements

- Node.js 18+ with npm/yarn
- TypeScript 5.8.3 (strict mode)
- NestJS 11.1.3 framework knowledge
- Redis 8 server
- PostgreSQL 17 database (for configuration storage)
- Docker and Docker Compose
- Kubernetes cluster (for production)
- Basic understanding of microservices architecture

### Development Tools

- IDE with TypeScript support (VS Code recommended)
- Postman or similar API testing tool
- Docker Desktop
- kubectl CLI tool
- Helm (for Kubernetes deployments)

### Environment Setup

> **🔧 Complete Reference**: See
> [Technology Stack Guide](../../architecture/tech-stack.md) and
> [Environment Variables Best Practices](../../development/environment-variables-best-practices.md)
> for detailed configuration.

```env
# Core Configuration
NODE_ENV=development
PORT=8090
API_PREFIX=/api/v1
LOG_LEVEL=debug

# JWT Configuration
JWT_SECRET=your-256-bit-secret-key
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d
JWT_ALGORITHM=RS256
JWT_PUBLIC_KEY_PATH=./keys/jwt-public.pem
JWT_PRIVATE_KEY_PATH=./keys/jwt-private.pem

# Redis Configuration (Caching & Rate Limiting)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your-redis-password
REDIS_DB=0
REDIS_CONNECTION_TIMEOUT=5000
REDIS_COMMAND_TIMEOUT=3000

# Database Configuration (for configuration storage)
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=gateway_user
DATABASE_PASSWORD=secure_password
DATABASE_NAME=gateway_config
DATABASE_SCHEMA=public
DATABASE_SSL=false

# Service Discovery URLs
USER_SERVICE_URL=http://user-service:8091
TEMPLATE_SERVICE_URL=http://template-service:8093
AI_AGENT_SERVICE_URL=http://ai-agent-service:8092
GENERATION_SERVICE_URL=http://generation-service:8094
ANALYTICS_SERVICE_URL=http://analytics-service:8095

# Security Configuration
CORS_ORIGIN=http://localhost:3010,https://app.imaginecreator.com
CORS_METHODS=GET,POST,PUT,PATCH,DELETE,OPTIONS
CORS_CREDENTIALS=true
HELMET_ENABLED=true
RATE_LIMIT_ENABLED=true

# Monitoring Configuration
PROMETHEUS_ENABLED=true
PROMETHEUS_METRICS_PATH=/metrics
HEALTH_CHECK_PATH=/health
READINESS_CHECK_PATH=/ready
LIVENESS_CHECK_PATH=/live

# Circuit Breaker Configuration
CIRCUIT_BREAKER_ENABLED=true
CIRCUIT_BREAKER_ERROR_THRESHOLD=50
CIRCUIT_BREAKER_RESET_TIMEOUT=30000
CIRCUIT_BREAKER_MONITORING_PERIOD=60000
```

## Implementation Phases

### Phase 1: Core Gateway Infrastructure (Week 1-2)

#### 1.1 Project Setup and Base Architecture

```bash
# Create NestJS project
npm i -g @nestjs/cli
nest new api-gateway
cd api-gateway

# Install core dependencies
npm install \
  @nestjs/common \
  @nestjs/core \
  @nestjs/platform-express \
  @nestjs/config \
  @nestjs/jwt \
  @nestjs/passport \
  @nestjs/throttler \
  @nestjs/terminus \
  @nestjs/typeorm \
  @nestjs/swagger \
  class-validator \
  class-transformer \
  helmet \
  compression \
  express-rate-limit \
  http-proxy-middleware \
  ioredis \
  typeorm \
  pg \
  winston \
  @prometheus-prom-client \
  @opentelemetry/api \
  @opentelemetry/sdk-node

# Install development dependencies
npm install -D \
  @types/node \
  @types/express \
  @types/passport-jwt \
  jest \
  supertest \
  @nestjs/testing \
  eslint \
  prettier
```

#### 1.2 Core Module Structure

```typescript
// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { TerminusModule } from '@nestjs/terminus';
import { PrometheusModule } from '@willsoto/nestjs-prometheus';

import { CoreModule } from './core/core.module';
import { GatewayModule } from './gateway/gateway.module';
import { AuthModule } from './auth/auth.module';
import { MonitoringModule } from './monitoring/monitoring.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      validationSchema: configValidationSchema,
    }),

    // Rate Limiting
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        ttl: configService.get('RATE_LIMIT_TTL', 60),
        limit: configService.get('RATE_LIMIT_MAX', 1000),
        storage: new ThrottlerStorageRedisService(redisClient),
      }),
    }),

    // Monitoring
    PrometheusModule.register({
      path: '/metrics',
      defaultMetrics: {
        enabled: true,
        config: {
          prefix: 'gateway_',
        },
      },
    }),

    // Health Checks
    TerminusModule,

    // Core Modules
    CoreModule,
    GatewayModule,
    AuthModule,
    MonitoringModule,
    HealthModule,
  ],
})
export class AppModule {}
```

#### 1.3 Router Engine Implementation

```typescript
// src/gateway/router/router.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ServiceDiscoveryService } from '../service-discovery/service-discovery.service';
import { LoadBalancerService } from '../load-balancer/load-balancer.service';
import { CircuitBreakerService } from '../circuit-breaker/circuit-breaker.service';

@Injectable()
export class RouterService {
  private readonly logger = new Logger(RouterService.name);
  private readonly routes = new Map<string, RouteConfig>();

  constructor(
    private readonly configService: ConfigService,
    private readonly serviceDiscovery: ServiceDiscoveryService,
    private readonly loadBalancer: LoadBalancerService,
    private readonly circuitBreaker: CircuitBreakerService
  ) {
    this.initializeRoutes();
  }

  async route(request: RouteRequest): Promise<RouteDestination> {
    const startTime = Date.now();

    try {
      // 1. Find matching route
      const routeConfig = await this.findMatchingRoute(request);

      // 2. Service discovery
      const availableServices = await this.serviceDiscovery.getHealthyServices(
        routeConfig.serviceId
      );

      if (availableServices.length === 0) {
        throw new ServiceUnavailableException(
          `No healthy instances for service: ${routeConfig.serviceId}`
        );
      }

      // 3. Load balancing
      const selectedService = await this.loadBalancer.selectService(
        availableServices,
        routeConfig.strategy
      );

      // 4. Circuit breaker check
      await this.circuitBreaker.checkService(selectedService.id);

      this.logger.debug(
        `Routed ${request.path} to ${selectedService.url} in ${Date.now() - startTime}ms`
      );

      return {
        service: selectedService,
        config: routeConfig,
        routingTime: Date.now() - startTime,
      };
    } catch (error) {
      this.logger.error(`Routing failed for ${request.path}:`, error);
      throw error;
    }
  }

  private async findMatchingRoute(request: RouteRequest): Promise<RouteConfig> {
    // Path-based routing with wildcard support
    for (const [pattern, config] of this.routes) {
      if (this.matchesPattern(request.path, pattern)) {
        return config;
      }
    }

    // Header-based routing
    const headerRoute = this.findHeaderBasedRoute(request);
    if (headerRoute) {
      return headerRoute;
    }

    throw new NotFoundException(`No route found for ${request.path}`);
  }

  private matchesPattern(path: string, pattern: string): boolean {
    // Convert route pattern to regex
    const regexPattern = pattern
      .replace(/\*\*/g, '.*')
      .replace(/\*/g, '[^/]*')
      .replace(/\//g, '\\/');

    const regex = new RegExp(`^${regexPattern}$`);
    return regex.test(path);
  }

  private initializeRoutes(): void {
    const routes = [
      {
        pattern: '/api/v1/users/**',
        serviceId: 'user-service',
        targetUrl: this.configService.get('USER_SERVICE_URL'),
        strategy: LoadBalancingStrategy.ROUND_ROBIN,
        timeout: 5000,
        retryPolicy: { maxRetries: 3, backoffMs: 1000 },
      },
      {
        pattern: '/api/v1/templates/**',
        serviceId: 'template-service',
        targetUrl: this.configService.get('TEMPLATE_SERVICE_URL'),
        strategy: LoadBalancingStrategy.LEAST_CONNECTIONS,
        timeout: 10000,
        retryPolicy: { maxRetries: 2, backoffMs: 2000 },
      },
      {
        pattern: '/api/v1/agents/**',
        serviceId: 'ai-agent-service',
        targetUrl: this.configService.get('AI_AGENT_SERVICE_URL'),
        strategy: LoadBalancingStrategy.WEIGHTED,
        timeout: 30000,
        retryPolicy: { maxRetries: 1, backoffMs: 5000 },
        websocketSupport: true,
      },
      {
        pattern: '/api/v1/generate/**',
        serviceId: 'generation-service',
        targetUrl: this.configService.get('GENERATION_SERVICE_URL'),
        strategy: LoadBalancingStrategy.RESOURCE_AWARE,
        timeout: 60000,
        retryPolicy: { maxRetries: 0 }, // No retries for generation
      },
      {
        pattern: '/api/v1/analytics/**',
        serviceId: 'analytics-service',
        targetUrl: this.configService.get('ANALYTICS_SERVICE_URL'),
        strategy: LoadBalancingStrategy.ROUND_ROBIN,
        timeout: 5000,
        retryPolicy: { maxRetries: 3, backoffMs: 1000 },
      },
    ];

    routes.forEach(route => {
      this.routes.set(route.pattern, route);
    });

    this.logger.log(`Initialized ${routes.length} routes`);
  }
}
```

#### 1.4 Authentication Middleware

```typescript
// src/auth/auth.middleware.ts
import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request, Response, NextFunction } from 'express';
import { UserService } from './user.service';
import { CacheService } from '../core/cache/cache.service';
import { MetricsService } from '../monitoring/metrics.service';

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
    private readonly cacheService: CacheService,
    private readonly metricsService: MetricsService
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const startTime = Date.now();

    try {
      // Skip auth for public endpoints
      if (this.isPublicEndpoint(req.path)) {
        return next();
      }

      // Extract token
      const token = this.extractToken(req);
      if (!token) {
        throw new UnauthorizedException('Authentication token required');
      }

      // Validate JWT
      const payload = await this.jwtService.verifyAsync(token);

      // Load user context with caching
      const userContext = await this.loadUserContext(payload.sub);

      // Attach to request
      req['user'] = userContext;
      req['tokenPayload'] = payload;

      // Handle token refresh
      await this.handleTokenRefresh(payload, res);

      this.metricsService.recordAuthentication(
        'success',
        Date.now() - startTime
      );
      next();
    } catch (error) {
      this.metricsService.recordAuthentication(
        'failure',
        Date.now() - startTime
      );

      if (error.name === 'TokenExpiredError') {
        throw new UnauthorizedException('Token expired');
      } else if (error.name === 'JsonWebTokenError') {
        throw new UnauthorizedException('Invalid token');
      }

      throw error;
    }
  }

  private extractToken(req: Request): string | null {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }

    // Check for token in cookies
    const tokenCookie = req.cookies?.access_token;
    if (tokenCookie) {
      return tokenCookie;
    }

    return null;
  }

  private async loadUserContext(userId: string): Promise<UserContext> {
    const cacheKey = `user_context:${userId}`;

    // Try cache first
    let userContext = await this.cacheService.get<UserContext>(cacheKey);

    if (!userContext) {
      // Load from database
      const user = await this.userService.findById(userId);
      if (!user || !user.isActive) {
        throw new UnauthorizedException('User account not active');
      }

      userContext = {
        id: user.id,
        email: user.email,
        roles: user.roles,
        permissions: user.permissions,
        membershipTier: user.membershipTier,
        preferences: user.preferences,
      };

      // Cache for 15 minutes
      await this.cacheService.set(cacheKey, userContext, 900);
    }

    return userContext;
  }

  private async handleTokenRefresh(payload: any, res: Response): Promise<void> {
    const expirationTime = payload.exp * 1000;
    const now = Date.now();
    const timeUntilExpiry = expirationTime - now;

    // Refresh if expires in less than 5 minutes
    if (timeUntilExpiry < 300000) {
      try {
        const newTokens = await this.jwtService.refreshTokens(payload.sub);

        res.setHeader('X-New-Access-Token', newTokens.accessToken);
        res.setHeader('X-New-Refresh-Token', newTokens.refreshToken);
      } catch (error) {
        // Log error but don't fail the request
        console.warn('Token refresh failed:', error);
      }
    }
  }

  private isPublicEndpoint(path: string): boolean {
    const publicPaths = [
      '/health',
      '/ready',
      '/live',
      '/metrics',
      '/auth/login',
      '/auth/register',
      '/auth/refresh',
    ];

    return publicPaths.some(publicPath => path.startsWith(publicPath));
  }
}
```

### Phase 2: Advanced Features (Week 3-4)

#### 2.1 Rate Limiting Implementation

```typescript
// src/gateway/rate-limit/rate-limit.service.ts
import { Injectable } from '@nestjs/common';
import { RedisService } from '../redis/redis.service';
import { MetricsService } from '../monitoring/metrics.service';

@Injectable()
export class RateLimitService {
  constructor(
    private readonly redisService: RedisService,
    private readonly metricsService: MetricsService
  ) {}

  async checkRateLimit(
    key: string,
    limits: RateLimitConfig,
    windowSeconds: number
  ): Promise<RateLimitResult> {
    const now = Math.floor(Date.now() / 1000);
    const windowStart = now - windowSeconds;
    const redisKey = `rate_limit:${key}:${windowSeconds}`;

    try {
      // Use Redis pipeline for atomic operations
      const pipeline = this.redisService.pipeline();

      // Remove expired entries
      pipeline.zremrangebyscore(redisKey, '-inf', windowStart);

      // Add current request
      pipeline.zadd(redisKey, now, `${now}-${Math.random()}`);

      // Count current window
      pipeline.zcard(redisKey);

      // Set expiration
      pipeline.expire(redisKey, windowSeconds + 1);

      const results = await pipeline.exec();
      const currentCount = results[2][1] as number;

      const allowed = currentCount <= limits.maxRequests;
      const remaining = Math.max(0, limits.maxRequests - currentCount);
      const resetTime = Math.ceil(now / windowSeconds) * windowSeconds;

      // Record metrics
      this.metricsService.recordRateLimit(key, allowed ? 'allowed' : 'blocked');

      return {
        allowed,
        remaining,
        resetTime,
        retryAfter: allowed ? 0 : resetTime - now,
      };
    } catch (error) {
      // Fail open if Redis is down
      console.error('Rate limit check failed:', error);
      return {
        allowed: true,
        remaining: -1,
        resetTime: 0,
        retryAfter: 0,
      };
    }
  }

  async getRateLimitConfig(
    path: string,
    userTier: string
  ): Promise<RateLimitConfig> {
    const baseLimits = this.getBaseLimits(path);
    const multiplier = this.getTierMultiplier(userTier);

    return {
      maxRequests: Math.floor(baseLimits.maxRequests * multiplier),
      windowSeconds: baseLimits.windowSeconds,
    };
  }

  private getBaseLimits(path: string): RateLimitConfig {
    if (path.includes('/generate')) {
      return { maxRequests: 10, windowSeconds: 3600 }; // 10/hour for generation
    } else if (path.includes('/agents')) {
      return { maxRequests: 30, windowSeconds: 3600 }; // 30/hour for AI agents
    } else if (path.includes('/templates')) {
      return { maxRequests: 100, windowSeconds: 3600 }; // 100/hour for templates
    } else {
      return { maxRequests: 1000, windowSeconds: 3600 }; // 1000/hour for general API
    }
  }

  private getTierMultiplier(tier: string): number {
    const multipliers = {
      free: 1,
      basic: 2,
      professional: 5,
      business: 10,
      enterprise: 50,
    };
    return multipliers[tier] || 1;
  }
}
```

#### 2.2 Circuit Breaker Implementation

```typescript
// src/gateway/circuit-breaker/circuit-breaker.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MetricsService } from '../monitoring/metrics.service';

@Injectable()
export class CircuitBreakerService {
  private readonly logger = new Logger(CircuitBreakerService.name);
  private readonly breakers = new Map<string, CircuitBreakerState>();

  constructor(
    private readonly configService: ConfigService,
    private readonly metricsService: MetricsService
  ) {
    this.initializeBreakers();
  }

  async execute<T>(serviceId: string, operation: () => Promise<T>): Promise<T> {
    const breaker = this.getBreaker(serviceId);

    // Check breaker state
    if (breaker.state === CircuitState.OPEN) {
      const now = Date.now();
      if (now - breaker.lastFailureTime < breaker.config.resetTimeout) {
        this.metricsService.recordCircuitBreakerBlock(serviceId);
        throw new ServiceUnavailableException(
          `Circuit breaker OPEN for service: ${serviceId}`
        );
      } else {
        // Move to half-open
        breaker.state = CircuitState.HALF_OPEN;
        this.logger.debug(`Circuit breaker HALF_OPEN for ${serviceId}`);
      }
    }

    const startTime = Date.now();

    try {
      const result = await operation();

      // Operation succeeded
      this.recordSuccess(serviceId, Date.now() - startTime);

      if (breaker.state === CircuitState.HALF_OPEN) {
        breaker.state = CircuitState.CLOSED;
        breaker.failureCount = 0;
        this.logger.log(`Circuit breaker CLOSED for ${serviceId}`);
      }

      return result;
    } catch (error) {
      // Operation failed
      this.recordFailure(serviceId, error, Date.now() - startTime);

      breaker.failureCount++;
      breaker.lastFailureTime = Date.now();

      // Check if we should open the circuit
      const errorRate = breaker.failureCount / breaker.totalRequests;
      if (errorRate >= breaker.config.errorThreshold / 100) {
        breaker.state = CircuitState.OPEN;
        this.logger.warn(
          `Circuit breaker OPEN for ${serviceId} (error rate: ${errorRate})`
        );
        this.metricsService.recordCircuitBreakerOpen(serviceId);
      }

      throw error;
    }
  }

  private recordSuccess(serviceId: string, responseTime: number): void {
    const breaker = this.breakers.get(serviceId)!;
    breaker.totalRequests++;
    breaker.successCount++;

    this.metricsService.recordServiceCall(serviceId, 'success', responseTime);
  }

  private recordFailure(
    serviceId: string,
    error: Error,
    responseTime: number
  ): void {
    const breaker = this.breakers.get(serviceId)!;
    breaker.totalRequests++;

    this.metricsService.recordServiceCall(serviceId, 'failure', responseTime);
  }

  private getBreaker(serviceId: string): CircuitBreakerState {
    if (!this.breakers.has(serviceId)) {
      this.initializeBreakerForService(serviceId);
    }

    return this.breakers.get(serviceId)!;
  }

  private initializeBreakers(): void {
    const services = [
      'user-service',
      'template-service',
      'ai-agent-service',
      'generation-service',
      'analytics-service',
    ];

    services.forEach(serviceId => {
      this.initializeBreakerForService(serviceId);
    });
  }

  private initializeBreakerForService(serviceId: string): void {
    const config = {
      errorThreshold: this.configService.get(
        'CIRCUIT_BREAKER_ERROR_THRESHOLD',
        50
      ),
      resetTimeout: this.configService.get(
        'CIRCUIT_BREAKER_RESET_TIMEOUT',
        30000
      ),
    };

    this.breakers.set(serviceId, {
      serviceId,
      state: CircuitState.CLOSED,
      config,
      failureCount: 0,
      successCount: 0,
      totalRequests: 0,
      lastFailureTime: 0,
    });
  }
}
```

### Phase 3: Production Deployment (Week 5-6)

#### 3.1 Docker Configuration

```dockerfile
# Dockerfile
FROM node:18-alpine AS base

# Create app directory
WORKDIR /usr/src/app

# Copy package files
COPY package*.json ./
COPY tsconfig*.json ./

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Copy source code
COPY src/ ./src/

# Build application
RUN npm run build

# Production stage
FROM node:18-alpine AS production

WORKDIR /usr/src/app

# Copy built application
COPY --from=base /usr/src/app/dist ./dist
COPY --from=base /usr/src/app/node_modules ./node_modules
COPY --from=base /usr/src/app/package.json ./

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001

# Set permissions
RUN chown -R nestjs:nodejs /usr/src/app
USER nestjs

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8090/health || exit 1

EXPOSE 8090

CMD ["node", "dist/main"]
```

```yaml
# docker-compose.yml
version: '3.8'

services:
  api-gateway:
    build: .
    ports:
      - '8090:8090'
    environment:
      - NODE_ENV=production
      - PORT=8090
      - REDIS_HOST=redis
      - DATABASE_HOST=postgres
    depends_on:
      - redis
      - postgres
    networks:
      - app-network
    deploy:
      replicas: 3
      update_config:
        parallelism: 1
        delay: 10s
      restart_policy:
        condition: on-failure
        max_attempts: 3

  redis:
    image: redis:8-alpine
    ports:
      - '6379:6379'
    command: redis-server --requirepass ${REDIS_PASSWORD}
    networks:
      - app-network
    deploy:
      replicas: 1

  postgres:
    image: postgres:17-alpine
    environment:
      - POSTGRES_DB=${DATABASE_NAME}
      - POSTGRES_USER=${DATABASE_USERNAME}
      - POSTGRES_PASSWORD=${DATABASE_PASSWORD}
    ports:
      - '5432:5432'
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - app-network

networks:
  app-network:
    driver: overlay

volumes:
  postgres_data:
```

#### 3.2 Kubernetes Deployment

```yaml
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-gateway
  labels:
    app: api-gateway
spec:
  replicas: 3
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxUnavailable: 1
      maxSurge: 1
  selector:
    matchLabels:
      app: api-gateway
  template:
    metadata:
      labels:
        app: api-gateway
    spec:
      containers:
        - name: api-gateway
          image: imaginecreator/api-gateway:latest
          ports:
            - containerPort: 8090
          env:
            - name: NODE_ENV
              value: 'production'
            - name: REDIS_HOST
              valueFrom:
                configMapKeyRef:
                  name: gateway-config
                  key: redis-host
            - name: JWT_SECRET
              valueFrom:
                secretKeyRef:
                  name: gateway-secrets
                  key: jwt-secret
          resources:
            requests:
              memory: '256Mi'
              cpu: '200m'
            limits:
              memory: '512Mi'
              cpu: '500m'
          livenessProbe:
            httpGet:
              path: /live
              port: 8090
            initialDelaySeconds: 30
            periodSeconds: 10
          readinessProbe:
            httpGet:
              path: /ready
              port: 8090
            initialDelaySeconds: 5
            periodSeconds: 5
          startupProbe:
            httpGet:
              path: /health
              port: 8090
            failureThreshold: 30
            periodSeconds: 10

---
apiVersion: v1
kind: Service
metadata:
  name: api-gateway-service
spec:
  selector:
    app: api-gateway
  ports:
    - protocol: TCP
      port: 80
      targetPort: 8090
  type: LoadBalancer

---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api-gateway-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: api-gateway
  minReplicas: 3
  maxReplicas: 10
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70
    - type: Resource
      resource:
        name: memory
        target:
          type: Utilization
          averageUtilization: 80
```

#### 3.3 Monitoring Setup

```yaml
# monitoring/prometheus-config.yaml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - 'gateway_rules.yml'

scrape_configs:
  - job_name: 'api-gateway'
    static_configs:
      - targets: ['api-gateway:8090']
    metrics_path: /metrics
    scrape_interval: 10s

alerting:
  alertmanagers:
    - static_configs:
        - targets:
            - alertmanager:9093

# gateway_rules.yml
groups:
  - name: gateway_alerts
    rules:
      - alert: GatewayHighErrorRate
        expr: rate(gateway_requests_total{status_code=~"5.."}[5m]) > 0.1
        for: 5m
        labels:
          severity: critical
        annotations:
          summary: 'High error rate in API Gateway'
          description: 'Error rate is {{ $value }} errors per second'

      - alert: GatewayHighLatency
        expr:
          histogram_quantile(0.95,
          rate(gateway_request_duration_seconds_bucket[5m])) > 1
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: 'High latency in API Gateway'
          description: '95th percentile latency is {{ $value }}s'
```

```json
// monitoring/grafana-dashboard.json
{
  "dashboard": {
    "title": "API Gateway Dashboard",
    "panels": [
      {
        "title": "Request Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(gateway_requests_total[5m])",
            "legendFormat": "{{method}} {{path}}"
          }
        ]
      },
      {
        "title": "Error Rate",
        "type": "graph",
        "targets": [
          {
            "expr": "rate(gateway_requests_total{status_code=~\"4..|5..\"}[5m])",
            "legendFormat": "{{status_code}}"
          }
        ]
      },
      {
        "title": "Response Time",
        "type": "graph",
        "targets": [
          {
            "expr": "histogram_quantile(0.95, rate(gateway_request_duration_seconds_bucket[5m]))",
            "legendFormat": "95th percentile"
          },
          {
            "expr": "histogram_quantile(0.50, rate(gateway_request_duration_seconds_bucket[5m]))",
            "legendFormat": "50th percentile"
          }
        ]
      },
      {
        "title": "Circuit Breaker Status",
        "type": "stat",
        "targets": [
          {
            "expr": "gateway_circuit_breaker_state",
            "legendFormat": "{{service}}"
          }
        ]
      }
    ]
  }
}
```

## Testing Strategy

### Unit Testing

```typescript
// src/gateway/router/__tests__/router.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { RouterService } from '../router.service';
import { ServiceDiscoveryService } from '../../service-discovery/service-discovery.service';
import { LoadBalancerService } from '../../load-balancer/load-balancer.service';

describe('RouterService', () => {
  let service: RouterService;
  let serviceDiscovery: jest.Mocked<ServiceDiscoveryService>;
  let loadBalancer: jest.Mocked<LoadBalancerService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RouterService,
        {
          provide: ServiceDiscoveryService,
          useValue: {
            getHealthyServices: jest.fn(),
          },
        },
        {
          provide: LoadBalancerService,
          useValue: {
            selectService: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<RouterService>(RouterService);
    serviceDiscovery = module.get(ServiceDiscoveryService);
    loadBalancer = module.get(LoadBalancerService);
  });

  describe('route', () => {
    it('should route request to correct service', async () => {
      // Arrange
      const request = { path: '/api/v1/users/profile', method: 'GET' };
      const mockServices = [{ id: 'user-1', url: 'http://user-service:8091' }];
      const mockSelectedService = mockServices[0];

      serviceDiscovery.getHealthyServices.mockResolvedValue(mockServices);
      loadBalancer.selectService.mockResolvedValue(mockSelectedService);

      // Act
      const result = await service.route(request);

      // Assert
      expect(result.service).toBe(mockSelectedService);
      expect(serviceDiscovery.getHealthyServices).toHaveBeenCalledWith(
        'user-service'
      );
    });

    it('should throw error when no healthy services available', async () => {
      // Arrange
      const request = { path: '/api/v1/users/profile', method: 'GET' };
      serviceDiscovery.getHealthyServices.mockResolvedValue([]);

      // Act & Assert
      await expect(service.route(request)).rejects.toThrow(
        ServiceUnavailableException
      );
    });
  });
});
```

### Integration Testing

```typescript
// test/e2e/gateway.e2e-spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('API Gateway (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('/health', () => {
    it('should return health status', () => {
      return request(app.getHttpServer())
        .get('/health')
        .expect(200)
        .expect(res => {
          expect(res.body.status).toBeDefined();
          expect(res.body.timestamp).toBeDefined();
        });
    });
  });

  describe('Authentication', () => {
    it('should reject requests without token', () => {
      return request(app.getHttpServer())
        .get('/api/v1/users/profile')
        .expect(401);
    });

    it('should accept requests with valid token', async () => {
      const token = await getValidJwtToken();

      return request(app.getHttpServer())
        .get('/api/v1/users/profile')
        .set('Authorization', `Bearer ${token}`)
        .expect(200);
    });
  });

  describe('Rate Limiting', () => {
    it('should enforce rate limits', async () => {
      const token = await getValidJwtToken();

      // Make requests up to the limit
      for (let i = 0; i < 10; i++) {
        await request(app.getHttpServer())
          .get('/api/v1/users/profile')
          .set('Authorization', `Bearer ${token}`)
          .expect(200);
      }

      // Next request should be rate limited
      return request(app.getHttpServer())
        .get('/api/v1/users/profile')
        .set('Authorization', `Bearer ${token}`)
        .expect(429);
    });
  });
});
```

### Load Testing

```javascript
// test/load/k6-load-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

export let errorRate = new Rate('errors');

export let options = {
  stages: [
    { duration: '2m', target: 100 }, // Ramp up
    { duration: '5m', target: 100 }, // Stay at 100 users
    { duration: '2m', target: 200 }, // Ramp up to 200 users
    { duration: '5m', target: 200 }, // Stay at 200 users
    { duration: '2m', target: 0 }, // Ramp down
  ],
  thresholds: {
    errors: ['rate<0.1'], // Error rate under 10%
    http_req_duration: ['p(95)<500'], // 95% under 500ms
  },
};

export default function () {
  let response = http.get('http://api-gateway:8090/health');

  check(response, {
    'status is 200': r => r.status === 200,
    'response time < 500ms': r => r.timings.duration < 500,
  }) || errorRate.add(1);

  sleep(1);
}
```

## Best Practices

### Security Best Practices

1. **JWT Security**:
   - Use RS256 or ES256 algorithms
   - Implement token rotation
   - Store refresh tokens securely
   - Validate all JWT claims

2. **Rate Limiting**:
   - Implement multiple time windows
   - Use distributed rate limiting with Redis
   - Apply different limits based on user tiers
   - Monitor and alert on limit violations

3. **Input Validation**:
   - Validate all incoming requests
   - Sanitize user inputs
   - Use schema validation
   - Implement request size limits

### Performance Best Practices

1. **Connection Pooling**:
   - Use HTTP keep-alive
   - Implement connection pooling
   - Set appropriate timeouts
   - Monitor connection health

2. **Caching Strategy**:
   - Implement multi-layer caching
   - Use appropriate TTL values
   - Implement cache invalidation
   - Monitor cache hit rates

3. **Load Balancing**:
   - Use health-aware load balancing
   - Implement circuit breakers
   - Set appropriate timeouts
   - Monitor backend service health

### Operational Best Practices

1. **Monitoring**:
   - Collect comprehensive metrics
   - Set up alerting rules
   - Use distributed tracing
   - Implement structured logging

2. **Configuration Management**:
   - Use environment variables
   - Implement configuration validation
   - Support dynamic configuration updates
   - Version control configuration

3. **Deployment**:
   - Use rolling deployments
   - Implement health checks
   - Set resource limits
   - Use horizontal pod autoscaling

## Troubleshooting

### Common Issues

1. **High Memory Usage**:
   - Check for memory leaks
   - Monitor connection pools
   - Review caching strategy
   - Implement memory limits

2. **Circuit Breaker False Positives**:
   - Adjust error thresholds
   - Review timeout settings
   - Check service dependencies
   - Monitor service health

3. **Rate Limiting Issues**:
   - Verify Redis connectivity
   - Check time synchronization
   - Review rate limit configuration
   - Monitor Redis performance

### Debug Commands

```bash
# Check gateway health
curl http://localhost:8090/health

# View metrics
curl http://localhost:8090/metrics

# Check Redis connectivity
redis-cli -h localhost -p 6379 ping

# View logs
kubectl logs -f deployment/api-gateway

# Check resource usage
kubectl top pods -l app=api-gateway
```

This comprehensive implementation guide provides all the necessary steps and
best practices to build and deploy a production-ready API Gateway for the
ImagineCreator platform.
