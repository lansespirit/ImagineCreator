/**
 * @fileoverview Notification Entity - Simplified and Focused
 *
 * Core notification delivery with essential features only.
 * Removed analytics, A/B testing, and complex personalization.
 * External services handle: spam detection, engagement tracking, content optimization.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

import {
  NotificationChannel,
  NotificationPriority,
  NotificationStatus,
  DeliveryStatus,
  NotificationType,
} from '../../../common';

@Entity('notifications')
@Index(['userId', 'status'])
@Index(['channel', 'deliveryStatus'])
@Index(['scheduledAt', 'status'])
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  // Core Classification
  @Column({ name: 'notification_type', type: 'enum', enum: NotificationType })
  notificationType!: NotificationType;

  @Column({ type: 'enum', enum: NotificationChannel })
  channel!: NotificationChannel;

  @Column({ type: 'enum', enum: NotificationPriority, default: NotificationPriority.MEDIUM })
  priority!: NotificationPriority;

  @Column({ type: 'enum', enum: NotificationStatus, default: NotificationStatus.PENDING })
  status!: NotificationStatus;

  // Content
  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'text' })
  message!: string;

  @Column({ name: 'template_id', type: 'varchar', length: 100, nullable: true })
  templateId?: string;

  @Column({ name: 'template_variables', type: 'jsonb', default: '{}' })
  templateVariables!: Record<string, any>;

  // Delivery Configuration
  @Column({
    name: 'delivery_status',
    type: 'enum',
    enum: DeliveryStatus,
    default: DeliveryStatus.PENDING,
  })
  deliveryStatus!: DeliveryStatus;

  @Column({ name: 'scheduled_at', type: 'timestamp', nullable: true })
  scheduledAt?: Date;

  @Column({ name: 'delivered_at', type: 'timestamp', nullable: true })
  deliveredAt?: Date;

  @Column({ name: 'expires_at', type: 'timestamp', nullable: true })
  expiresAt?: Date;

  // Retry Logic
  @Column({ name: 'retry_count', type: 'int', default: 0 })
  retryCount!: number;

  @Column({ name: 'max_retries', type: 'int', default: 3 })
  maxRetries!: number;

  // Channel-Specific Configuration (Essential Only)
  @Column({ name: 'channel_config', type: 'jsonb', default: '{}' })
  channelConfig!: {
    email?: {
      to: string;
      subject?: string;
    };
    sms?: {
      phoneNumber: string;
    };
    push?: {
      deviceTokens: string[];
    };
    inApp?: {
      persistent?: boolean;
    };
  };

  // Error Handling
  @Column({ name: 'last_error', type: 'jsonb', nullable: true })
  lastError?: {
    code: string;
    message: string;
    timestamp: Date;
    retryable: boolean;
  };

  // Business Context (Minimal)
  @Column({ name: 'source_service', type: 'varchar', length: 100 })
  sourceService!: string;

  @Column({ name: 'trigger_event', type: 'varchar', length: 100 })
  triggerEvent!: string;

  // Basic Interaction Tracking
  @Column({ name: 'read_at', type: 'timestamp', nullable: true })
  readAt?: Date;

  @Column({ name: 'clicked_at', type: 'timestamp', nullable: true })
  clickedAt?: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // NOTE: userId references user-service.users.id but NO foreign key constraint
  // This maintains microservice independence while preserving data relationships

  // Essential Business Logic Only
  shouldSendNow(): boolean {
    if (this.status !== NotificationStatus.PENDING) return false;
    if (this.deliveryStatus !== DeliveryStatus.PENDING) return false;

    const now = new Date();
    if (this.scheduledAt && this.scheduledAt > now) return false;
    if (this.expiresAt && this.expiresAt < now) return false;

    return true;
  }

  markDelivered(): void {
    this.status = NotificationStatus.SENT;
    this.deliveryStatus = DeliveryStatus.DELIVERED;
    this.deliveredAt = new Date();
  }

  markFailed(errorCode: string, errorMessage: string, retryable: boolean = true): void {
    this.retryCount++;

    this.lastError = {
      code: errorCode,
      message: errorMessage,
      timestamp: new Date(),
      retryable,
    };

    if (this.shouldRetry() && retryable) {
      this.status = NotificationStatus.PENDING;
      this.deliveryStatus = DeliveryStatus.RETRY_PENDING;
      this.scheduleRetry();
    } else {
      this.status = NotificationStatus.FAILED;
      this.deliveryStatus = DeliveryStatus.FAILED;
    }
  }

  private shouldRetry(): boolean {
    return this.retryCount < this.maxRetries;
  }

  private scheduleRetry(): void {
    // Simple exponential backoff: 5min, 15min, 1hour
    const delays = [300, 900, 3600];
    const delayIndex = Math.min(this.retryCount - 1, delays.length - 1);
    const delaySeconds = delays[delayIndex];
    this.scheduledAt = new Date(Date.now() + delaySeconds * 1000);
  }

  markRead(): void {
    if (!this.readAt) {
      this.readAt = new Date();
    }
  }

  markClicked(): void {
    this.clickedAt = new Date();
  }

  isExpired(): boolean {
    return this.expiresAt ? new Date() > this.expiresAt : false;
  }

  canBeRetried(): boolean {
    return this.retryCount < this.maxRetries && this.lastError?.retryable === true && !this.isExpired();
  }
}
