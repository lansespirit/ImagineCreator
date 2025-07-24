/**
 * @fileoverview Notification system enumerations
 * 
 * Defines notification delivery status and notification handling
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
  RETRY_PENDING = 'RETRY_PENDING'
}