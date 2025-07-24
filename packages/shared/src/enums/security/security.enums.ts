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
  LOW = 'LOW',           // Minimal security risk, routine monitoring
  MEDIUM = 'MEDIUM',     // Moderate security concern, increased alertness
  HIGH = 'HIGH',         // Significant security threat, immediate investigation
  CRITICAL = 'CRITICAL'  // Severe security breach, emergency response required
}

/**
 * Session status tracking
 */
export enum SessionStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  EXPIRED = 'EXPIRED',
  TERMINATED = 'TERMINATED',
  SUSPENDED = 'SUSPENDED'
}

/**
 * Notification delivery channels
 */
export enum NotificationChannel {
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  PUSH = 'PUSH',
  IN_APP = 'IN_APP',
  WEBHOOK = 'WEBHOOK'
}

/**
 * Notification types for security events
 */
export enum NotificationType {
  SECURITY_ALERT = 'SECURITY_ALERT',
  LOGIN_NOTIFICATION = 'LOGIN_NOTIFICATION',
  PASSWORD_CHANGE = 'PASSWORD_CHANGE',
  ACCOUNT_LOCK = 'ACCOUNT_LOCK',
  NEW_DEVICE = 'NEW_DEVICE',
  SUSPICIOUS_ACTIVITY = 'SUSPICIOUS_ACTIVITY',
  DATA_EXPORT = 'DATA_EXPORT',
  ACCOUNT_DELETION = 'ACCOUNT_DELETION'
}

/**
 * Security verification types for authentication processes
 */
export enum SecurityVerificationType {
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  TOTP = 'TOTP',
  BACKUP_CODE = 'BACKUP_CODE',
  BIOMETRIC = 'BIOMETRIC'
}