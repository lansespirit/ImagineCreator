/**
 * Session status enumeration
 */
export enum SessionStatus {
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
  TERMINATED = 'TERMINATED',
  REVOKED = 'REVOKED',
  SUSPENDED = 'SUSPENDED',
}

/**
 * Session device types
 */
export enum SessionDeviceType {
  DESKTOP = 'desktop',
  MOBILE = 'mobile',
  TABLET = 'tablet',
  UNKNOWN = 'unknown',
}

/**
 * Session termination reasons
 */
export enum SessionTerminationReason {
  USER_LOGOUT = 'USER_LOGOUT',
  ADMIN_TERMINATION = 'ADMIN_TERMINATION',
  SECURITY_VIOLATION = 'SECURITY_VIOLATION',
  EXPIRED = 'EXPIRED',
  PASSWORD_CHANGED = 'PASSWORD_CHANGED',
  ACCOUNT_DEACTIVATED = 'ACCOUNT_DEACTIVATED',
  CONCURRENT_SESSION_LIMIT = 'CONCURRENT_SESSION_LIMIT',
}

/**
 * Session activity types
 */
export enum SessionActivityType {
  LOGIN = 'LOGIN',
  LOGOUT = 'LOGOUT',
  API_CALL = 'API_CALL',
  PAGE_VIEW = 'PAGE_VIEW',
  FILE_UPLOAD = 'FILE_UPLOAD',
  GENERATION_REQUEST = 'GENERATION_REQUEST',
  SETTINGS_CHANGE = 'SETTINGS_CHANGE',
  SECURITY_EVENT = 'SECURITY_EVENT',
}