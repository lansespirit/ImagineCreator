/**
 * Audit log interface for tracking user actions
 */
export interface AuditLogEntry {
  id: string;
  userId?: string;
  sessionId?: string;
  action: string;
  resource?: string;
  resourceId?: string;
  details?: Record<string, any>;
  ipAddress: string;
  userAgent: string;
  timestamp: Date;
  severity: AuditSeverity;
  category: AuditCategory;
  outcome: AuditOutcome;
}

/**
 * Audit severity levels
 */
export enum AuditSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

/**
 * Audit categories
 */
export enum AuditCategory {
  AUTHENTICATION = 'AUTHENTICATION',
  AUTHORIZATION = 'AUTHORIZATION',
  DATA_ACCESS = 'DATA_ACCESS',
  DATA_MODIFICATION = 'DATA_MODIFICATION',
  SYSTEM_ADMINISTRATION = 'SYSTEM_ADMINISTRATION',
  SECURITY = 'SECURITY',
  PRIVACY = 'PRIVACY',
  BUSINESS_OPERATION = 'BUSINESS_OPERATION',
}

/**
 * Audit outcomes
 */
export enum AuditOutcome {
  SUCCESS = 'SUCCESS',
  FAILURE = 'FAILURE',
  PARTIAL_SUCCESS = 'PARTIAL_SUCCESS',
  DENIED = 'DENIED',
  ERROR = 'ERROR',
}

/**
 * Audit context for tracking additional information
 */
export interface AuditContext {
  requestId?: string;
  correlationId?: string;
  userId?: string;
  sessionId?: string;
  ipAddress?: string;
  userAgent?: string;
  source?: string;
  environment?: string;
}

/**
 * Auditable event interface
 */
export interface AuditableEvent {
  action: string;
  resource?: string;
  resourceId?: string;
  details?: Record<string, any>;
  severity?: AuditSeverity;
  category?: AuditCategory;
  context?: AuditContext;
}

/**
 * Audit trail query parameters
 */
export interface AuditTrailQuery {
  userId?: string;
  sessionId?: string;
  action?: string;
  resource?: string;
  severity?: AuditSeverity[];
  category?: AuditCategory[];
  outcome?: AuditOutcome[];
  startDate?: Date;
  endDate?: Date;
  ipAddress?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

/**
 * Audit statistics interface
 */
export interface AuditStatistics {
  totalEvents: number;
  eventsByCategory: Record<AuditCategory, number>;
  eventsBySeverity: Record<AuditSeverity, number>;
  eventsByOutcome: Record<AuditOutcome, number>;
  topUsers: Array<{
    userId: string;
    eventCount: number;
  }>;
  topActions: Array<{
    action: string;
    eventCount: number;
  }>;
  timeRange: {
    startDate: Date;
    endDate: Date;
  };
}