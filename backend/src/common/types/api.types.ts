/**
 * @fileoverview API routing and gateway types
 *
 * Contains type definitions for API routing, gateway configuration,
 * middleware setup, and request/response handling in the monolithic application.
 *
 * @version 1.0.0
 * @domain API & Gateway
 */

/**
 * API version configuration
 */
export interface ApiVersionConfig {
  version: string;
  prefix: string;
  enabled: boolean;
  deprecated?: boolean;
  deprecationDate?: Date;
  sunsetDate?: Date;
}

/**
 * Route configuration for different modules
 */
export interface RouteConfig {
  module: string;
  prefix: string;
  enabled: boolean;
  middleware?: string[];
  rateLimit?: RateLimitConfig;
  cache?: CacheConfig;
  auth?: AuthConfig;
}

/**
 * Rate limiting configuration
 */
export interface RateLimitConfig {
  requests: number;
  window: number; // in seconds
  skipIf?: (req: any) => boolean;
  keyGenerator?: (req: any) => string;
  customLimits?: Record<string, { requests: number; window: number }>;
}

/**
 * Cache configuration for endpoints
 */
export interface CacheConfig {
  enabled: boolean;
  ttl: number; // in seconds
  key?: string;
  vary?: string[];
  tags?: string[];
}

/**
 * Authentication configuration for routes
 */
export interface AuthConfig {
  required: boolean;
  roles?: string[];
  permissions?: string[];
  skipIf?: (req: any) => boolean;
}

/**
 * API Gateway configuration
 */
export interface GatewayConfig {
  versions: ApiVersionConfig[];
  routes: RouteConfig[];
  cors: CorsConfig;
  security: SecurityConfig;
  monitoring: MonitoringConfig;
}

/**
 * CORS configuration
 */
export interface CorsConfig {
  enabled: boolean;
  origins: string[];
  methods: string[];
  allowedHeaders: string[];
  credentials: boolean;
  maxAge: number;
}

/**
 * Security configuration
 */
export interface SecurityConfig {
  helmet: {
    enabled: boolean;
    options?: Record<string, any>;
  };
  headers: Record<string, string>;
  csp?: {
    enabled: boolean;
    directives?: Record<string, string[]>;
  };
}

/**
 * Monitoring configuration
 */
export interface MonitoringConfig {
  metrics: {
    enabled: boolean;
    endpoint: string;
    auth: boolean;
  };
  logging: {
    level: string;
    format: string;
    requestLogging: boolean;
  };
  tracing: {
    enabled: boolean;
    serviceName: string;
    endpoint?: string;
  };
}

/**
 * Request context for internal routing
 */
export interface RequestContext {
  requestId: string;
  userId?: string;
  userRoles?: string[];
  clientId?: string;
  ipAddress: string;
  userAgent: string;
  startTime: number;
  apiVersion?: string;
  route: {
    module: string;
    action: string;
    method: string;
    path: string;
  };
}

/**
 * Standard API response format
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: ErrorResponse;
  meta: ResponseMeta;
}

/**
 * Error response format
 */
export interface ErrorResponse {
  code: string;
  message: string;
  details?: Record<string, any>;
  statusCode: number;
  timestamp: string;
}

/**
 * Response metadata
 */
export interface ResponseMeta {
  requestId: string;
  timestamp: string;
  version?: string;
  pagination?: PaginationMeta;
  cache?: CacheMeta;
  rateLimit?: RateLimitMeta;
}

/**
 * Pagination metadata
 */
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

/**
 * Cache metadata
 */
export interface CacheMeta {
  hit: boolean;
  ttl?: number;
  key?: string;
  tags?: string[];
}

/**
 * Rate limit metadata
 */
export interface RateLimitMeta {
  limit: number;
  remaining: number;
  reset: number;
  retryAfter?: number;
}

/**
 * Health check response
 */
export interface HealthCheckResponse {
  status: 'ok' | 'error' | 'degraded';
  timestamp: string;
  uptime: number;
  version: string;
  modules: Record<string, ModuleHealth>;
  dependencies: Record<string, DependencyHealth>;
}

/**
 * Module health status
 */
export interface ModuleHealth {
  status: 'up' | 'down' | 'degraded';
  responseTime: number;
  lastCheck: string;
  message?: string;
  details?: Record<string, any>;
}

/**
 * Dependency health status
 */
export interface DependencyHealth {
  status: 'up' | 'down' | 'degraded';
  responseTime: number;
  lastCheck: string;
  version?: string;
  message?: string;
}

/**
 * Performance metrics
 */
export interface PerformanceMetrics {
  requests: RequestMetrics;
  latency: LatencyMetrics;
  modules: Record<string, ModuleMetrics>;
  system: SystemMetrics;
}

/**
 * Request metrics
 */
export interface RequestMetrics {
  total: number;
  rate: number;
  errors: number;
  errorRate: number;
  byStatus: Record<number, number>;
  byMethod: Record<string, number>;
}

/**
 * Latency metrics
 */
export interface LatencyMetrics {
  p50: number;
  p95: number;
  p99: number;
  avg: number;
  min: number;
  max: number;
}

/**
 * Module-specific metrics
 */
export interface ModuleMetrics {
  requests: number;
  errors: number;
  avgLatency: number;
  slowQueries?: number;
  cacheHitRate?: number;
}

/**
 * System metrics
 */
export interface SystemMetrics {
  cpu: number;
  memory: number;
  connections: number;
  heap: {
    used: number;
    total: number;
  };
  uptime: number;
}

/**
 * Middleware execution context
 */
export interface MiddlewareContext {
  request: any;
  response: any;
  route: RouteConfig;
  user?: any;
  startTime: number;
  requestId: string;
}

/**
 * Internal service communication types
 */
export interface InternalServiceCall<T = any> {
  service: string;
  action: string;
  data?: T;
  context: RequestContext;
  options?: {
    timeout?: number;
    retry?: number;
    cache?: boolean;
  };
}

/**
 * Internal service response
 */
export interface InternalServiceResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  duration: number;
  fromCache?: boolean;
}