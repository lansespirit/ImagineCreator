/**
 * @fileoverview User system enumerations
 *
 * User roles, status, and account management enums
 *
 * @version 1.0.0
 * @domain User
 */

export enum UserRole {
  USER = 'USER',
  MODERATOR = 'MODERATOR',
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
}

export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  SUSPENDED = 'SUSPENDED',
  PENDING = 'PENDING',
}

export enum Theme {
  LIGHT = 'LIGHT',
  DARK = 'DARK',
  AUTO = 'AUTO',
  HIGH_CONTRAST = 'HIGH_CONTRAST',
}

export enum UserVerificationType {
  EMAIL_VERIFICATION = 'EMAIL_VERIFICATION',
  PASSWORD_RESET = 'PASSWORD_RESET',
  EMAIL_CHANGE = 'EMAIL_CHANGE',
  TWO_FACTOR_SETUP = 'TWO_FACTOR_SETUP',
}

// Alias for backward compatibility
export const VerificationType = UserVerificationType;

/**
 * User segmentation for marketing and analytics
 */
export enum UserSegment {
  NEW_USER = 'NEW_USER',
  ACTIVE_USER = 'ACTIVE_USER',
  POWER_USER = 'POWER_USER',
  ENTERPRISE_USER = 'ENTERPRISE_USER',
  CHURNED_USER = 'CHURNED_USER',
  REACTIVATED_USER = 'REACTIVATED_USER',
}

/**
 * User lifecycle stages for engagement tracking
 */
export enum UserLifecycleStage {
  PROSPECT = 'PROSPECT',
  TRIAL = 'TRIAL',
  ONBOARDING = 'ONBOARDING',
  ACTIVE = 'ACTIVE',
  ENGAGED = 'ENGAGED',
  AT_RISK = 'AT_RISK',
  CHURNED = 'CHURNED',
  REACTIVATED = 'REACTIVATED',
}

/**
 * User engagement levels for behavior analysis
 */
export enum EngagementLevel {
  VERY_LOW = 'VERY_LOW',
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  VERY_HIGH = 'VERY_HIGH',
}

/**
 * Usage outcome tracking for sessions
 */
export enum UsageOutcome {
  SUCCESS = 'SUCCESS',
  PARTIAL_SUCCESS = 'PARTIAL_SUCCESS',
  FAILURE = 'FAILURE',
  ABANDONED = 'ABANDONED',
  ERROR = 'ERROR',
  TIMEOUT = 'TIMEOUT',
}
