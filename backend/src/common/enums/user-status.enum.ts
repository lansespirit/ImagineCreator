/**
 * User status enumeration
 */
export enum UserStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  PENDING_VERIFICATION = 'PENDING_VERIFICATION',
  SUSPENDED = 'SUSPENDED',
  BANNED = 'BANNED',
  DELETED = 'DELETED',
}

/**
 * User role enumeration
 */
export enum UserRole {
  USER = 'USER',
  MODERATOR = 'MODERATOR',
  ADMIN = 'ADMIN',
  SUPER_ADMIN = 'SUPER_ADMIN',
}

/**
 * User verification types
 */
export enum UserVerificationType {
  EMAIL = 'EMAIL',
  PHONE = 'PHONE',
  IDENTITY = 'IDENTITY',
  BUSINESS = 'BUSINESS',
}

/**
 * User membership tiers
 */
export enum UserMembershipTier {
  FREE = 'FREE',
  BASIC = 'BASIC',
  PRO = 'PRO',
  ENTERPRISE = 'ENTERPRISE',
}

/**
 * User preferences themes
 */
export enum UserTheme {
  LIGHT = 'light',
  DARK = 'dark',
  SYSTEM = 'system',
}

/**
 * User preferences languages
 */
export enum UserLanguage {
  EN = 'en',
  ES = 'es',
  FR = 'fr',
  DE = 'de',
  ZH_CN = 'zh-CN',
  JA = 'ja',
  KO = 'ko',
}

/**
 * User account security levels
 */
export enum UserSecurityLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  MAXIMUM = 'MAXIMUM',
}