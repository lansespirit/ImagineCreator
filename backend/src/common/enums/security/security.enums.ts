/**
 * @fileoverview Security and compliance enumerations
 *
 * Defines security levels, session status, notification types and channels
 * for the security and compliance system.
 *
 * @version 1.0.0
 * @domain Security
 */

/**
 * Security levels for risk assessment and threat categorization
 *
 * ARCHITECTURAL NOTE: This enum has identical values to ErrorSeverity but serves different semantic purposes:
 * - SecurityLevel: Used for security events, audit logs, user sessions, and threat assessment
 * - ErrorSeverity: Used for storage operations, system errors, and general error handling
 *
 * Both are required because:
 * 1. They're used in separate database enum columns with different contexts
 * 2. They represent different domains (security assessment vs error handling)
 * 3. Future evolution may require different values (e.g., THREAT_IMMINENT vs ERROR_RECOVERY)
 *
 * Future consideration: Could be unified after database migration strategy determines
 * if separate enum columns can be consolidated without data loss.
 *
 * Cross-references:
 * - ErrorSeverity (utilities/errors.enums.ts) - General error handling
 * - Priority (core/priority.enums.ts) - General system priorities
 * - EventPriority (analytics/analytics.enums.ts) - Analytics event priorities
 */
export enum SecurityLevel {
  LOW = 'LOW', // Minimal security risk, routine monitoring
  MEDIUM = 'MEDIUM', // Moderate security concern, increased alertness
  HIGH = 'HIGH', // Significant security threat, immediate investigation
  CRITICAL = 'CRITICAL', // Severe security breach, emergency response required
}

/**
 * Session status tracking
 */
export enum SessionStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  EXPIRED = 'EXPIRED',
  TERMINATED = 'TERMINATED',
  SUSPENDED = 'SUSPENDED',
  SUSPICIOUS = 'SUSPICIOUS',
  IDLE = 'IDLE',
  TRANSFERRED = 'TRANSFERRED',
  ERROR = 'ERROR',
  COMPLETED = 'COMPLETED',
  PAUSED = 'PAUSED',
}

/**
 * Security verification types for authentication processes
 */
export enum SecurityVerificationType {
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  TOTP = 'TOTP',
  BACKUP_CODE = 'BACKUP_CODE',
  BIOMETRIC = 'BIOMETRIC',
}

/**
 * Security event types for audit and monitoring
 */
export enum SecurityEventType {
  SUSPICIOUS_LOGIN = 'SUSPICIOUS_LOGIN',
  MULTIPLE_FAILED_LOGINS = 'MULTIPLE_FAILED_LOGINS',
  UNUSUAL_LOCATION = 'UNUSUAL_LOCATION',
  CONCURRENT_SESSIONS_EXCEEDED = 'CONCURRENT_SESSIONS_EXCEEDED',
  PRIVILEGE_ESCALATION = 'PRIVILEGE_ESCALATION',
  DATA_EXPORT_LARGE = 'DATA_EXPORT_LARGE',
  API_RATE_LIMIT_EXCEEDED = 'API_RATE_LIMIT_EXCEEDED',
  UNAUTHORIZED_ACCESS_ATTEMPT = 'UNAUTHORIZED_ACCESS_ATTEMPT',
  PASSWORD_CHANGE = 'PASSWORD_CHANGE',
  EMAIL_CHANGE = 'EMAIL_CHANGE',
  PAYMENT_FRAUD_ATTEMPT = 'PAYMENT_FRAUD_ATTEMPT',
  ACCOUNT_TAKEOVER_ATTEMPT = 'ACCOUNT_TAKEOVER_ATTEMPT',
}
