/**
 * @fileoverview Notification system enumerations
 *
 * Defines notification delivery status, notification types, and notification handling
 * for the notification system.
 *
 * @version 1.0.0
 * @domain Notifications
 */

/**
 * Notification delivery status tracking
 */
export enum DeliveryStatus {
  PENDING = 'PENDING',
  SENDING = 'SENDING',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED',
  RETRY_PENDING = 'RETRY_PENDING',
}

/**
 * Notification processing status
 */
export enum NotificationStatus {
  PENDING = 'PENDING',
  SENDING = 'SENDING',
  SENT = 'SENT',
  FAILED = 'FAILED',
  DISMISSED = 'DISMISSED',
}

/**
 * Comprehensive notification types for user preferences and system notifications
 *
 * Categories:
 * - Security: Authentication, account security, suspicious activity
 * - Billing: Payment, subscriptions, invoicing
 * - Product: Updates, features, maintenance
 * - Marketing: Promotions, newsletters, announcements
 * - System: Generation tasks, collaboration, usage alerts
 */
export enum NotificationType {
  // Security notifications
  SECURITY = 'SECURITY',
  LOGIN_NOTIFICATION = 'LOGIN_NOTIFICATION',
  PASSWORD_CHANGE = 'PASSWORD_CHANGE',
  ACCOUNT_LOCK = 'ACCOUNT_LOCK',
  NEW_DEVICE = 'NEW_DEVICE',
  SUSPICIOUS_ACTIVITY = 'SUSPICIOUS_ACTIVITY',
  DATA_EXPORT = 'DATA_EXPORT',
  ACCOUNT_DELETION = 'ACCOUNT_DELETION',

  // Billing and subscription notifications
  BILLING = 'BILLING',
  PAYMENT_SUCCESS = 'PAYMENT_SUCCESS',
  PAYMENT_FAILED = 'PAYMENT_FAILED',
  SUBSCRIPTION_RENEWAL = 'SUBSCRIPTION_RENEWAL',
  SUBSCRIPTION_CANCELLED = 'SUBSCRIPTION_CANCELLED',
  INVOICE_AVAILABLE = 'INVOICE_AVAILABLE',
  USAGE_LIMIT_REACHED = 'USAGE_LIMIT_REACHED',

  // Product and system notifications
  PRODUCT_UPDATES = 'PRODUCT_UPDATES',
  FEATURE_ANNOUNCEMENT = 'FEATURE_ANNOUNCEMENT',
  SYSTEM_MAINTENANCE = 'SYSTEM_MAINTENANCE',
  DOWNTIME_NOTIFICATION = 'DOWNTIME_NOTIFICATION',

  // Marketing and engagement notifications
  MARKETING = 'MARKETING',
  NEWSLETTER = 'NEWSLETTER',
  PROMOTIONAL_OFFER = 'PROMOTIONAL_OFFER',
  EDUCATIONAL_CONTENT = 'EDUCATIONAL_CONTENT',

  // Workflow and collaboration notifications
  GENERATION_COMPLETE = 'GENERATION_COMPLETE',
  GENERATION_FAILED = 'GENERATION_FAILED',
  COLLABORATION = 'COLLABORATION',
  PROJECT_SHARED = 'PROJECT_SHARED',
  COMMENT_RECEIVED = 'COMMENT_RECEIVED',
  MENTION_RECEIVED = 'MENTION_RECEIVED',

  // Usage and analytics notifications
  USAGE_ALERTS = 'USAGE_ALERTS',
  QUOTA_WARNING = 'QUOTA_WARNING',
  MONTHLY_REPORT = 'MONTHLY_REPORT',
  ACHIEVEMENT_UNLOCKED = 'ACHIEVEMENT_UNLOCKED',
}

/**
 * Notification delivery channels
 */
export enum NotificationChannel {
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  PUSH = 'PUSH',
  IN_APP = 'IN_APP',
  WEBHOOK = 'WEBHOOK',
}

/**
 * Notification priority levels
 */
export enum NotificationPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

/**
 * Notification frequency settings
 */
export enum NotificationFrequency {
  IMMEDIATE = 'IMMEDIATE',
  HOURLY = 'HOURLY',
  DAILY_DIGEST = 'DAILY_DIGEST',
  WEEKLY_DIGEST = 'WEEKLY_DIGEST',
  NEVER = 'NEVER',
}
