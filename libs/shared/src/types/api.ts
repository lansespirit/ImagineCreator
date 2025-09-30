/**
 * Minimal shared API response types for cross-layer usage.
 * Kept framework-agnostic for reuse in frontend and backend.
 */

export interface ApiResponseMeta {
  requestId: string;
  timestamp: string;
  version?: string;
  responseTime?: number;
  pagination?: PaginationMeta;
  rateLimit?: RateLimitMeta;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface RateLimitMeta {
  limit: number;
  remaining: number;
  resetTime?: string;
  windowMs?: number;
}

export interface ApiErrorInfo {
  code: string;
  message: string;
  statusCode?: number;
  details?: Record<string, any>;
  timestamp?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: ApiErrorInfo;
  meta: ApiResponseMeta;
}

