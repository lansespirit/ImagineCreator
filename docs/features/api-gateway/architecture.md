# API Gateway Service - Architecture

## System Architecture Overview

The API Gateway Service implements a comprehensive enterprise-grade gateway
pattern, serving as the unified entry point for all client requests in the
ImagineCreator ecosystem. The architecture follows cloud-native principles with
emphasis on scalability, security, and observability.

## Core Architecture Pattern

### 1. Layered Gateway Architecture

```typescript
┌─────────────────────────────────────────────────────────────────┐
│                        Client Layer                            │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   Web Clients   │  │  Mobile Clients │  │  External APIs  │ │
│  │   (Next.js)     │  │   (React Native)│  │  (Third Party)  │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │ HTTPS/WSS
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Load Balancer Layer                         │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │              Nginx/HAProxy/Cloud LB                         │ │
│  │           SSL Termination & Health Checks                  │ │
│  └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │ HTTP
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Gateway Layer                             │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │   Ingress       │  │   Middleware    │  │   Egress        │ │
│  │   Controller    │  │   Pipeline      │  │   Controller    │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │ HTTP/gRPC
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     Service Mesh Layer                         │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │ Service Discovery│  │ Circuit Breaker │  │ Load Balancer   │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │ Internal HTTP
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Backend Services                            │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │ Microservices   │  │ Databases       │  │ External APIs   │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### 2. Request Processing Pipeline

```typescript
// Complete request processing flow
┌─────────────────────────────────────────────────────────────────┐
│                    Request Processing Pipeline                 │
│                                                                 │
│  Client Request                                                 │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     1. Pre-processing                     │
│  │  Request Parser │ ──► ● Parse headers and body              │
│  │  & Validator    │     ● Validate request format            │
│  └─────────────────┘     ● Extract metadata                    │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     2. Security Layer                     │
│  │  Security       │ ──► ● CORS enforcement                    │
│  │  Middleware     │     ● Rate limiting                       │
│  └─────────────────┘     ● DDoS protection                     │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     3. Authentication                     │
│  │  Auth           │ ──► ● JWT validation                      │
│  │  Middleware     │     ● API key verification               │
│  └─────────────────┘     ● User context resolution            │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     4. Authorization                      │
│  │  RBAC           │ ──► ● Role/permission checks              │
│  │  Middleware     │     ● Resource access validation         │
│  └─────────────────┘     ● Subscription tier enforcement      │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     5. Routing Decision                   │
│  │  Router         │ ──► ● Path pattern matching               │
│  │  Engine         │     ● Service discovery                  │
│  └─────────────────┘     ● Load balancer selection            │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     6. Request Transformation             │
│  │  Transform      │ ──► ● Header manipulation                 │
│  │  Middleware     │     ● Request proxying                   │
│  └─────────────────┘     ● Protocol conversion                 │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     7. Backend Communication              │
│  │  HTTP Client    │ ──► ● Connection pooling                  │
│  │  Manager        │     ● Retry logic                        │
│  └─────────────────┘     ● Circuit breaker                     │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     8. Response Processing                │
│  │  Response       │ ──► ● Response transformation             │
│  │  Processor      │     ● Error handling                     │
│  └─────────────────┘     ● Cache management                    │
│       │                                                         │
│       ▼                                                         │
│   Client Response                                               │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Core Components Architecture

### 1. Router Engine

```typescript
@Injectable()
export class RouterEngine {
  private routes: Map<string, RouteConfig> = new Map();
  private serviceDiscovery: ServiceDiscovery;
  private loadBalancer: LoadBalancer;

  constructor(
    private readonly serviceDiscovery: ServiceDiscovery,
    private readonly loadBalancer: LoadBalancer,
    private readonly circuitBreaker: CircuitBreakerService,
    private readonly metricsCollector: MetricsCollector
  ) {
    this.initializeRoutes();
  }

  async routeRequest(req: IncomingMessage): Promise<RouteDestination> {
    const startTime = Date.now();

    try {
      // 1. Extract routing information
      const routingInfo = this.extractRoutingInfo(req);

      // 2. Find matching route configuration
      const routeConfig = await this.findMatchingRoute(routingInfo);

      // 3. Service discovery and health checking
      const availableServices = await this.serviceDiscovery.getHealthyServices(
        routeConfig.serviceId
      );

      // 4. Load balancing decision
      const selectedService = await this.loadBalancer.selectService(
        availableServices,
        routeConfig.loadBalancingStrategy
      );

      // 5. Circuit breaker check
      await this.circuitBreaker.checkServiceHealth(selectedService.id);

      // 6. Record metrics
      this.metricsCollector.recordRouting(
        routeConfig.serviceId,
        Date.now() - startTime
      );

      return {
        service: selectedService,
        config: routeConfig,
        routingTime: Date.now() - startTime,
      };
    } catch (error) {
      this.metricsCollector.recordRoutingError(error);
      throw new RoutingException(`Routing failed: ${error.message}`, error);
    }
  }

  private async findMatchingRoute(
    routingInfo: RoutingInfo
  ): Promise<RouteConfig> {
    // Path-based routing
    for (const [pattern, config] of this.routes) {
      if (this.matchesPattern(routingInfo.path, pattern)) {
        return config;
      }
    }

    // Header-based routing
    const headerRoutes = await this.getHeaderBasedRoutes(routingInfo.headers);
    if (headerRoutes.length > 0) {
      return headerRoutes[0];
    }

    // Default route fallback
    return this.getDefaultRoute();
  }

  private initializeRoutes(): void {
    this.routes.set('/api/v1/users/**', {
      serviceId: 'user-service',
      targetUrl: 'http://user-service:8091',
      loadBalancingStrategy: 'round-robin',
      timeout: 5000,
      retryPolicy: { maxRetries: 3, backoffMs: 1000 },
      circuitBreakerConfig: { errorThreshold: 50, resetTimeout: 30000 },
    });

    this.routes.set('/api/v1/templates/**', {
      serviceId: 'template-service',
      targetUrl: 'http://template-service:8093',
      loadBalancingStrategy: 'least-connections',
      timeout: 10000,
      retryPolicy: { maxRetries: 2, backoffMs: 2000 },
      circuitBreakerConfig: { errorThreshold: 40, resetTimeout: 60000 },
    });

    this.routes.set('/api/v1/agents/**', {
      serviceId: 'ai-agent-service',
      targetUrl: 'http://ai-agent-service:8092',
      loadBalancingStrategy: 'weighted',
      timeout: 30000,
      retryPolicy: { maxRetries: 1, backoffMs: 5000 },
      circuitBreakerConfig: { errorThreshold: 30, resetTimeout: 120000 },
    });

    this.routes.set('/api/v1/generate/**', {
      serviceId: 'generation-service',
      targetUrl: 'http://generation-service:8094',
      loadBalancingStrategy: 'resource-aware',
      timeout: 60000,
      retryPolicy: { maxRetries: 0 }, // No retries for generation requests
      circuitBreakerConfig: { errorThreshold: 20, resetTimeout: 300000 },
    });

    this.routes.set('/api/v1/analytics/**', {
      serviceId: 'analytics-service',
      targetUrl: 'http://analytics-service:8095',
      loadBalancingStrategy: 'round-robin',
      timeout: 5000,
      retryPolicy: { maxRetries: 3, backoffMs: 1000 },
      circuitBreakerConfig: { errorThreshold: 50, resetTimeout: 30000 },
    });
  }
}
```

### 2. Authentication Middleware

```typescript
@Injectable()
export class AuthenticationMiddleware implements NestMiddleware {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
    private readonly cacheManager: CacheManager,
    private readonly metricsCollector: MetricsCollector
  ) {}

  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    const startTime = Date.now();

    try {
      // 1. Skip authentication for public endpoints
      if (this.isPublicEndpoint(req.path)) {
        return next();
      }

      // 2. Extract authentication token
      const token = this.extractToken(req);
      if (!token) {
        throw new UnauthorizedException('Authentication token required');
      }

      // 3. Validate token format and signature
      const tokenPayload = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_SECRET,
        algorithms: ['RS256', 'ES256'],
      });

      // 4. Check token expiration and refresh if needed
      await this.validateTokenExpiration(tokenPayload, res);

      // 5. Load user context (with caching)
      const userContext = await this.loadUserContext(tokenPayload.sub);

      // 6. Attach user context to request
      req['user'] = userContext;
      req['tokenPayload'] = tokenPayload;

      // 7. Record authentication metrics
      this.metricsCollector.recordAuthentication(
        'success',
        Date.now() - startTime
      );

      next();
    } catch (error) {
      this.metricsCollector.recordAuthentication(
        'failure',
        Date.now() - startTime
      );

      if (error instanceof JsonWebTokenError) {
        throw new UnauthorizedException('Invalid authentication token');
      }

      throw error;
    }
  }

  private async loadUserContext(userId: string): Promise<UserContext> {
    // Try cache first
    const cacheKey = `user_context:${userId}`;
    const cachedContext = await this.cacheManager.get<UserContext>(cacheKey);

    if (cachedContext) {
      return cachedContext;
    }

    // Load from database
    const user = await this.userService.findById(userId);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('User account not active');
    }

    const userContext: UserContext = {
      id: user.id,
      email: user.email,
      roles: user.roles,
      permissions: user.permissions,
      membershipTier: user.membershipTier,
      preferences: user.preferences,
      lastActivity: new Date(),
    };

    // Cache user context for 15 minutes
    await this.cacheManager.set(cacheKey, userContext, 900);

    return userContext;
  }

  private async validateTokenExpiration(
    tokenPayload: any,
    res: Response
  ): Promise<void> {
    const now = Math.floor(Date.now() / 1000);
    const expiresIn = tokenPayload.exp - now;

    // If token expires in less than 5 minutes, trigger refresh
    if (expiresIn < 300) {
      const refreshToken = await this.getRefreshToken(tokenPayload.sub);
      if (refreshToken) {
        const newTokens = await this.jwtService.refreshTokens(refreshToken);

        // Set new tokens in response headers
        res.setHeader('X-New-Access-Token', newTokens.accessToken);
        res.setHeader('X-New-Refresh-Token', newTokens.refreshToken);
      }
    }
  }
}
```

### 3. Rate Limiting Engine

```typescript
@Injectable()
export class RateLimitingEngine {
  private limiters: Map<string, TokenBucket> = new Map();

  constructor(
    private readonly redisService: RedisService,
    private readonly userService: UserService,
    private readonly metricsCollector: MetricsCollector
  ) {}

  async checkRateLimit(req: Request): Promise<RateLimitResult> {
    const startTime = Date.now();

    try {
      // 1. Determine rate limit key and tier
      const limitKey = await this.generateLimitKey(req);
      const membershipTier = await this.getMembershipTier(req);

      // 2. Get rate limit configuration
      const limitConfig = this.getRateLimitConfig(req.path, membershipTier);

      // 3. Check multiple time windows
      const results = await Promise.all([
        this.checkTimeWindow(limitKey, limitConfig.perSecond, 1),
        this.checkTimeWindow(limitKey, limitConfig.perMinute, 60),
        this.checkTimeWindow(limitKey, limitConfig.perHour, 3600),
        this.checkTimeWindow(limitKey, limitConfig.perDay, 86400),
      ]);

      // 4. Determine if request should be allowed
      const blocked = results.some(result => !result.allowed);
      const remaining = Math.min(...results.map(r => r.remaining));

      // 5. Update counters if request is allowed
      if (!blocked) {
        await this.updateCounters(limitKey, limitConfig);
      }

      // 6. Record metrics
      this.metricsCollector.recordRateLimit(
        membershipTier,
        blocked ? 'blocked' : 'allowed',
        Date.now() - startTime
      );

      return {
        allowed: !blocked,
        remaining,
        resetTime: Math.max(...results.map(r => r.resetTime)),
        retryAfter: blocked ? Math.min(...results.map(r => r.retryAfter)) : 0,
      };
    } catch (error) {
      // Fail open - allow request if rate limiting fails
      this.metricsCollector.recordRateLimitError(error);
      return { allowed: true, remaining: -1, resetTime: 0, retryAfter: 0 };
    }
  }

  private async checkTimeWindow(
    key: string,
    limit: number,
    windowSeconds: number
  ): Promise<WindowResult> {
    const now = Math.floor(Date.now() / 1000);
    const windowStart = now - windowSeconds;
    const redisKey = `rate_limit:${key}:${windowSeconds}`;

    // Use Redis sorted set for sliding window
    const pipe = this.redisService.pipeline();

    // Remove old entries
    pipe.zremrangebyscore(redisKey, '-inf', windowStart);

    // Add current request
    pipe.zadd(redisKey, now, `${now}-${Math.random()}`);

    // Count current window
    pipe.zcard(redisKey);

    // Set expiration
    pipe.expire(redisKey, windowSeconds + 1);

    const results = await pipe.exec();
    const currentCount = results[2][1] as number;

    const allowed = currentCount <= limit;
    const remaining = Math.max(0, limit - currentCount);
    const resetTime = (Math.floor(now / windowSeconds) + 1) * windowSeconds;

    return {
      allowed,
      remaining,
      resetTime,
      retryAfter: allowed ? 0 : resetTime - now,
    };
  }

  private getRateLimitConfig(
    path: string,
    tier: MembershipTier
  ): RateLimitConfig {
    const baseLimits = this.getBaseLimits(path);
    const tierMultiplier = this.getTierMultiplier(tier);

    return {
      perSecond: Math.floor(baseLimits.perSecond * tierMultiplier),
      perMinute: Math.floor(baseLimits.perMinute * tierMultiplier),
      perHour: Math.floor(baseLimits.perHour * tierMultiplier),
      perDay: Math.floor(baseLimits.perDay * tierMultiplier),
    };
  }

  private getBaseLimits(path: string): RateLimitConfig {
    // Different limits for different endpoint types
    if (path.includes('/generate')) {
      return { perSecond: 1, perMinute: 10, perHour: 100, perDay: 500 };
    } else if (path.includes('/agents')) {
      return { perSecond: 2, perMinute: 30, perHour: 300, perDay: 1000 };
    } else if (path.includes('/templates')) {
      return { perSecond: 5, perMinute: 100, perHour: 1000, perDay: 5000 };
    } else {
      return { perSecond: 10, perMinute: 200, perHour: 2000, perDay: 10000 };
    }
  }

  private getTierMultiplier(tier: MembershipTier): number {
    switch (tier) {
      case MembershipTier.FREE:
        return 1;
      case MembershipTier.BASIC:
        return 2;
      case MembershipTier.PROFESSIONAL:
        return 5;
      case MembershipTier.BUSINESS:
        return 10;
      case MembershipTier.ENTERPRISE:
        return 50;
      default:
        return 1;
    }
  }
}
```

### 4. Circuit Breaker Service

```typescript
@Injectable()
export class CircuitBreakerService {
  private circuitBreakers: Map<string, CircuitBreakerState> = new Map();

  constructor(
    private readonly metricsCollector: MetricsCollector,
    private readonly configService: ConfigService
  ) {
    this.initializeCircuitBreakers();
  }

  async executeWithBreaker<T>(
    serviceId: string,
    operation: () => Promise<T>
  ): Promise<T> {
    const breaker = this.getOrCreateBreaker(serviceId);

    // Check circuit state
    if (breaker.state === CircuitState.OPEN) {
      if (Date.now() - breaker.lastFailureTime < breaker.config.resetTimeout) {
        throw new ServiceUnavailableException(
          `Service ${serviceId} circuit breaker is OPEN`
        );
      } else {
        // Try half-open state
        breaker.state = CircuitState.HALF_OPEN;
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
        this.metricsCollector.recordCircuitBreakerOpen(serviceId);
      }

      throw error;
    }
  }

  private recordSuccess(serviceId: string, responseTime: number): void {
    const breaker = this.circuitBreakers.get(serviceId)!;
    breaker.totalRequests++;
    breaker.successCount++;

    this.metricsCollector.recordServiceCall(serviceId, 'success', responseTime);
  }

  private recordFailure(
    serviceId: string,
    error: Error,
    responseTime: number
  ): void {
    const breaker = this.circuitBreakers.get(serviceId)!;
    breaker.totalRequests++;

    this.metricsCollector.recordServiceCall(serviceId, 'failure', responseTime);
    this.metricsCollector.recordServiceError(serviceId, error);
  }

  private getOrCreateBreaker(serviceId: string): CircuitBreakerState {
    if (!this.circuitBreakers.has(serviceId)) {
      const config = this.getServiceConfig(serviceId);
      this.circuitBreakers.set(serviceId, {
        serviceId,
        state: CircuitState.CLOSED,
        config,
        failureCount: 0,
        successCount: 0,
        totalRequests: 0,
        lastFailureTime: 0,
      });
    }

    return this.circuitBreakers.get(serviceId)!;
  }

  private initializeCircuitBreakers(): void {
    const services = [
      'user-service',
      'template-service',
      'ai-agent-service',
      'generation-service',
      'analytics-service',
    ];

    services.forEach(serviceId => {
      this.getOrCreateBreaker(serviceId);
    });
  }
}
```

## Security Architecture

### 1. Multi-Layer Security Model

```typescript
┌─────────────────────────────────────────────────────────────────┐
│                      Security Architecture                     │
│                                                                 │
│  ┌─────────────────┐  Layer 1: Network Security                │
│  │  DDoS Protection│ ──► ● IP-based filtering                  │
│  │  & Firewall     │     ● Geographic restrictions             │
│  └─────────────────┘     ● Rate limiting by IP                 │
│           │                                                     │
│           ▼                                                     │
│  ┌─────────────────┐  Layer 2: Application Security            │
│  │  CORS & Headers │ ──► ● Security headers enforcement        │
│  │  Protection     │     ● Content-type validation             │
│  └─────────────────┘     ● Request size limits                 │
│           │                                                     │
│           ▼                                                     │
│  ┌─────────────────┐  Layer 3: Authentication                  │
│  │  JWT Validation │ ──► ● Token signature verification        │
│  │  & Session Mgmt │     ● Expiration checking                 │
│  └─────────────────┘     ● Session management                  │
│           │                                                     │
│           ▼                                                     │
│  ┌─────────────────┐  Layer 4: Authorization                   │
│  │  RBAC & Perms   │ ──► ● Role-based access control          │
│  │  Engine         │     ● Resource-level permissions         │
│  └─────────────────┘     ● Subscription enforcement            │
│           │                                                     │
│           ▼                                                     │
│  ┌─────────────────┐  Layer 5: Input Validation               │
│  │  Sanitization   │ ──► ● SQL injection prevention           │
│  │  & Validation   │     ● XSS protection                     │
│  └─────────────────┘     ● Schema validation                   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 2. Authentication Flow Architecture

```typescript
@Injectable()
export class AuthenticationFlow {
  async processAuthentication(req: Request): Promise<AuthenticationResult> {
    // 1. Token Extraction
    const token = this.extractToken(req);

    // 2. Multi-Algorithm JWT Validation
    const payload = await this.validateJWT(token);

    // 3. User Context Loading (with caching)
    const userContext = await this.loadUserContext(payload.sub);

    // 4. Permission Resolution
    const permissions = await this.resolvePermissions(userContext);

    // 5. Session Management
    await this.updateUserSession(userContext);

    return {
      user: userContext,
      permissions,
      sessionId: payload.sessionId,
    };
  }

  private async validateJWT(token: string): Promise<JWTPayload> {
    // Support multiple algorithms
    const algorithms = ['RS256', 'ES256', 'HS256'];

    for (const algorithm of algorithms) {
      try {
        return await this.jwtService.verifyAsync(token, {
          secret: this.getSecretForAlgorithm(algorithm),
          algorithms: [algorithm],
        });
      } catch (error) {
        continue; // Try next algorithm
      }
    }

    throw new UnauthorizedException('Invalid token');
  }
}
```

## Monitoring and Observability Architecture

### 1. Metrics Collection Pipeline

```typescript
@Injectable()
export class MetricsCollector {
  private readonly prometheus = client.register;

  // Define metric types
  private readonly requestCounter = new client.Counter({
    name: 'gateway_requests_total',
    help: 'Total number of requests processed',
    labelNames: ['method', 'path', 'status_code', 'user_tier'],
  });

  private readonly requestDuration = new client.Histogram({
    name: 'gateway_request_duration_seconds',
    help: 'Request processing duration',
    labelNames: ['method', 'path', 'user_tier'],
    buckets: [0.01, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10],
  });

  private readonly activeConnections = new client.Gauge({
    name: 'gateway_active_connections',
    help: 'Number of active connections',
  });

  async recordRequest(
    method: string,
    path: string,
    statusCode: number,
    duration: number,
    userTier: string
  ): Promise<void> {
    this.requestCounter.inc({
      method,
      path: this.normalizePath(path),
      status_code: statusCode.toString(),
      user_tier: userTier,
    });

    this.requestDuration.observe(
      {
        method,
        path: this.normalizePath(path),
        user_tier: userTier,
      },
      duration
    );
  }

  async recordCircuitBreakerState(
    serviceId: string,
    state: CircuitState
  ): Promise<void> {
    const circuitBreakerGauge = new client.Gauge({
      name: 'gateway_circuit_breaker_state',
      help: 'Circuit breaker state (0=closed, 1=half-open, 2=open)',
      labelNames: ['service'],
    });

    circuitBreakerGauge.set({ service: serviceId }, state);
  }
}
```

### 2. Distributed Tracing Integration

```typescript
@Injectable()
export class TracingService {
  private tracer: Tracer;

  constructor() {
    this.tracer = trace.getTracer('api-gateway');
  }

  async traceRequest<T>(
    operationName: string,
    operation: (span: Span) => Promise<T>,
    parentSpanContext?: SpanContext
  ): Promise<T> {
    return this.tracer.startActiveSpan(
      operationName,
      { parent: parentSpanContext },
      async span => {
        try {
          // Add standard attributes
          span.setAttributes({
            'service.name': 'api-gateway',
            'service.version': process.env.SERVICE_VERSION || '1.0.0',
          });

          const result = await operation(span);

          span.setStatus({ code: SpanStatusCode.OK });
          return result;
        } catch (error) {
          span.recordException(error);
          span.setStatus({
            code: SpanStatusCode.ERROR,
            message: error.message,
          });
          throw error;
        } finally {
          span.end();
        }
      }
    );
  }

  createChildSpan(operationName: string, parentSpan?: Span): Span {
    return this.tracer.startSpan(operationName, {
      parent: parentSpan,
    });
  }
}
```

## Deployment Architecture

### 1. Container Orchestration

```yaml
# kubernetes/gateway-deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api-gateway
  labels:
    app: api-gateway
    version: v1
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
        version: v1
    spec:
      containers:
        - name: api-gateway
          image: imaginecreator/api-gateway:latest
          ports:
            - containerPort: 8090
              name: http
          env:
            - name: NODE_ENV
              value: 'production'
            - name: PORT
              value: '8090'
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
              path: /health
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
```

### 2. High Availability Configuration

```yaml
# Load Balancer Configuration
apiVersion: v1
kind: Service
metadata:
  name: api-gateway-service
spec:
  type: LoadBalancer
  ports:
    - port: 443
      targetPort: 8090
      protocol: TCP
  selector:
    app: api-gateway
  sessionAffinity: ClientIP
  sessionAffinityConfig:
    clientIP:
      timeoutSeconds: 3600

---
# Auto Scaling Configuration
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
  maxReplicas: 20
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
  behavior:
    scaleDown:
      stabilizationWindowSeconds: 300
      policies:
        - type: Pods
          value: 2
          periodSeconds: 60
    scaleUp:
      stabilizationWindowSeconds: 60
      policies:
        - type: Pods
          value: 4
          periodSeconds: 60
```

## Performance Optimization Architecture

### 1. Connection Pooling and Management

```typescript
@Injectable()
export class ConnectionManager {
  private connectionPools: Map<string, ConnectionPool> = new Map();

  constructor() {
    this.initializeConnectionPools();
  }

  private initializeConnectionPools(): void {
    const services = [
      { id: 'user-service', url: 'http://user-service:8091' },
      { id: 'template-service', url: 'http://template-service:8093' },
      { id: 'ai-agent-service', url: 'http://ai-agent-service:8092' },
      { id: 'generation-service', url: 'http://generation-service:8094' },
      { id: 'analytics-service', url: 'http://analytics-service:8095' },
    ];

    services.forEach(service => {
      this.connectionPools.set(service.id, {
        maxConnections: 100,
        keepAlive: true,
        keepAliveMsecs: 30000,
        timeout: 5000,
        agent: new Agent({
          keepAlive: true,
          keepAliveMsecs: 30000,
          maxSockets: 100,
          maxFreeSockets: 10,
        }),
      });
    });
  }

  getConnection(serviceId: string): ConnectionPool {
    return this.connectionPools.get(serviceId);
  }
}
```

### 2. Caching Strategy Architecture

```typescript
@Injectable()
export class CacheManager {
  constructor(
    private readonly redisService: RedisService,
    private readonly memoryCacheService: NodeCache
  ) {}

  async get<T>(
    key: string,
    fetcher?: () => Promise<T>,
    ttl: number = 300
  ): Promise<T> {
    // L1 Cache: In-memory (fastest)
    let result = this.memoryCacheService.get<T>(key);
    if (result) {
      return result;
    }

    // L2 Cache: Redis (fast)
    result = await this.redisService.get<T>(key);
    if (result) {
      // Store in L1 cache with shorter TTL
      this.memoryCacheService.set(key, result, Math.min(ttl, 60));
      return result;
    }

    // L3: Fetch from source (slow)
    if (fetcher) {
      result = await fetcher();
      if (result) {
        // Store in both caches
        await Promise.all([
          this.memoryCacheService.set(key, result, Math.min(ttl, 60)),
          this.redisService.setex(key, ttl, JSON.stringify(result)),
        ]);
      }
      return result;
    }

    return null;
  }

  async invalidate(pattern: string): Promise<void> {
    // Invalidate both cache layers
    await Promise.all([
      this.invalidateMemoryCache(pattern),
      this.invalidateRedisCache(pattern),
    ]);
  }
}
```

This comprehensive architecture provides a robust, scalable, and secure API
gateway that can handle enterprise-level traffic while maintaining high
performance and reliability standards.
