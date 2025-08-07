/**
 * Standard API response interface
 */
export interface ApiResponse<T = any> {
  success: boolean;
  statusCode: number;
  timestamp: string;
  path: string;
  method: string;
  data?: T;
  message?: string;
  error?: string;
  meta?: ApiResponseMeta;
}

/**
 * API response metadata for pagination and additional info
 */
export interface ApiResponseMeta {
  total?: number;
  page?: number;
  limit?: number;
  totalPages?: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
  requestId?: string;
  executionTime?: number;
  cacheHit?: boolean;
}

/**
 * Pagination parameters
 */
export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

/**
 * Pagination response
 */
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

/**
 * Search parameters
 */
export interface SearchParams extends PaginationParams {
  query?: string;
  filters?: Record<string, any>;
  fields?: string[];
}

/**
 * Filter criteria
 */
export interface FilterCriteria {
  field: string;
  operator: FilterOperator;
  value: any;
}

/**
 * Filter operators
 */
export type FilterOperator = 
  | 'eq'          // equals
  | 'ne'          // not equals
  | 'gt'          // greater than
  | 'gte'         // greater than or equal
  | 'lt'          // less than
  | 'lte'         // less than or equal
  | 'in'          // in array
  | 'nin'         // not in array
  | 'like'        // contains (case insensitive)
  | 'ilike'       // contains (case sensitive)
  | 'regex'       // regex match
  | 'between'     // between two values
  | 'null'        // is null
  | 'notnull';    // is not null

/**
 * Sort criteria
 */
export interface SortCriteria {
  field: string;
  order: 'ASC' | 'DESC';
}

/**
 * Date range filter
 */
export interface DateRange {
  startDate: Date;
  endDate: Date;
}

/**
 * Generic entity timestamps
 */
export interface EntityTimestamps {
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

/**
 * Entity with UUID identifier
 */
export interface EntityWithId {
  id: string;
}

/**
 * Base entity interface combining ID and timestamps
 */
export interface BaseEntity extends EntityWithId, EntityTimestamps {}

/**
 * Soft delete entity
 */
export interface SoftDeletableEntity extends BaseEntity {
  isDeleted: boolean;
  deletedAt?: Date;
  deletedBy?: string;
}