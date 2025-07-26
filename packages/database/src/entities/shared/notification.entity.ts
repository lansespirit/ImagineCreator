/**
 * @fileoverview Notification Entity
 *
 * Comprehensive notification system with multi-channel delivery,
 * templating, scheduling, and delivery tracking across all services.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';

import {
  NotificationChannel,
  NotificationPriority,
  NotificationStatus,
  DeliveryStatus,
  NotificationType,
} from '@imagine-creator/shared';

import { User } from './user.entity';

@Entity('notifications')
@Index(['userId', 'status'])
@Index(['channel', 'deliveryStatus'])
@Index(['priority', 'scheduledAt'])
@Index(['notificationType', 'createdAt'])
@Index(['deliveryStatus', 'deliveredAt'])
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  // Notification Classification
  @Column({ name: 'notification_type', type: 'enum', enum: NotificationType })
  notificationType!: NotificationType;

  @Column({ type: 'enum', enum: NotificationChannel })
  channel!: NotificationChannel;

  @Column({ type: 'enum', enum: NotificationPriority, default: NotificationPriority.MEDIUM })
  priority!: NotificationPriority;

  @Column({ type: 'enum', enum: NotificationStatus, default: NotificationStatus.PENDING })
  status!: NotificationStatus;

  // Content and Messaging
  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'text' })
  message!: string;

  @Column({ name: 'rich_content', type: 'jsonb', nullable: true })
  richContent?: {
    html?: string;
    markdown?: string;
    attachments?: Array<{
      url: string;
      filename: string;
      contentType: string;
      size: number;
    }>;
    images?: Array<{
      url: string;
      alt: string;
      width?: number;
      height?: number;
    }>;
    actions?: Array<{
      label: string;
      url: string;
      style: 'primary' | 'secondary' | 'danger';
    }>;
  };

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

  @Column({ name: 'retry_count', type: 'int', default: 0 })
  retryCount!: number;

  @Column({ name: 'max_retries', type: 'int', default: 3 })
  maxRetries!: number;

  @Column({ name: 'retry_delays', type: 'jsonb', default: '[300, 900, 3600]' })
  retryDelays!: number[]; // Seconds between retries

  // Channel-Specific Configuration
  @Column({ name: 'channel_config', type: 'jsonb', default: '{}' })
  channelConfig!: {
    // Email configuration
    email?: {
      to: string[];
      cc?: string[];
      bcc?: string[];
      replyTo?: string;
      fromName?: string;
      subject?: string;
      headers?: Record<string, string>;
    };

    // SMS configuration
    sms?: {
      phoneNumber: string;
      countryCode?: string;
      shortCode?: string;
    };

    // Push notification configuration
    push?: {
      deviceTokens: string[];
      badge?: number;
      sound?: string;
      category?: string;
      collapseId?: string;
      ttl?: number;
    };

    // In-app notification configuration
    inApp?: {
      displayDuration?: number;
      dismissible?: boolean;
      persistent?: boolean;
      position?: 'top' | 'bottom' | 'center';
    };

    // Webhook configuration
    webhook?: {
      url: string;
      method: 'POST' | 'PUT' | 'PATCH';
      headers?: Record<string, string>;
      signature?: string;
      retryPolicy?: {
        maxRetries: number;
        backoffMultiplier: number;
        maxBackoffSeconds: number;
      };
    };

    // Slack configuration
    slack?: {
      channel: string;
      username?: string;
      iconEmoji?: string;
      iconUrl?: string;
      threadId?: string;
    };
  };

  // Delivery Tracking
  @Column({ name: 'delivery_attempts', type: 'jsonb', default: '[]' })
  deliveryAttempts!: Array<{
    attemptNumber: number;
    attemptedAt: Date;
    status: DeliveryStatus;
    responseCode?: number;
    responseMessage?: string;
    latencyMs?: number;
    errorCode?: string;
    errorMessage?: string;
    providerResponse?: Record<string, any>;
  }>;

  @Column({ name: 'provider_message_id', type: 'varchar', length: 200, nullable: true })
  providerMessageId?: string; // External provider's message ID

  @Column({ name: 'provider_response', type: 'jsonb', nullable: true })
  providerResponse?: Record<string, any>;

  // User Interaction Tracking
  @Column({ name: 'read_at', type: 'timestamp', nullable: true })
  readAt?: Date;

  @Column({ name: 'clicked_at', type: 'timestamp', nullable: true })
  clickedAt?: Date;

  @Column({ name: 'dismissed_at', type: 'timestamp', nullable: true })
  dismissedAt?: Date;

  @Column({ name: 'interaction_count', type: 'int', default: 0 })
  interactionCount!: number;

  @Column({ name: 'click_tracking', type: 'jsonb', default: '[]' })
  clickTracking!: Array<{
    url: string;
    clickedAt: Date;
    userAgent?: string;
    ipAddress?: string;
    location?: {
      country?: string;
      city?: string;
      coordinates?: { lat: number; lng: number };
    };
  }>;

  // Personalization and Context
  @Column({ name: 'personalization_data', type: 'jsonb', default: '{}' })
  personalizationData!: {
    userPreferences?: Record<string, any>;
    behaviorContext?: {
      lastAction: string;
      sessionDuration: number;
      pageViews: number;
      engagement: 'low' | 'medium' | 'high';
    };
    segmentData?: {
      userSegment: string;
      cohort: string;
      lifetimeValue: number;
      riskScore: number;
    };
    deviceContext?: {
      deviceType: string;
      operatingSystem: string;
      browser?: string;
      timezone: string;
      language: string;
    };
  };

  @Column({ name: 'content_variations', type: 'jsonb', default: '{}' })
  contentVariations!: {
    selectedVariation?: string;
    availableVariations?: Record<
      string,
      {
        title: string;
        message: string;
        weight: number; // For A/B testing
      }
    >;
    testGroup?: string;
    experimentId?: string;
  };

  // Business Context
  @Column({ name: 'source_service', type: 'varchar', length: 100 })
  sourceService!: string; // Which service triggered this notification

  @Column({ name: 'source_entity_type', type: 'varchar', length: 100, nullable: true })
  sourceEntityType?: string; // Entity that triggered notification

  @Column({ name: 'source_entity_id', type: 'varchar', length: 100, nullable: true })
  sourceEntityId?: string;

  @Column({ name: 'trigger_event', type: 'varchar', length: 100 })
  triggerEvent!: string; // What event caused this notification

  @Column({ name: 'business_context', type: 'jsonb', default: '{}' })
  businessContext!: {
    campaign?: string;
    project?: string;
    workflow?: string;
    costCenter?: string;
    department?: string;
    priority?: 'low' | 'medium' | 'high' | 'urgent';
    tags?: string[];
    customData?: Record<string, any>;
  };

  // Analytics and Performance
  @Column({ name: 'delivery_latency_ms', type: 'int', nullable: true })
  deliveryLatencyMs?: number;

  @Column({ name: 'engagement_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  engagementScore?: number; // 0-1 scale based on user interaction

  @Column({ name: 'conversion_tracked', type: 'boolean', default: false })
  conversionTracked!: boolean;

  @Column({ name: 'conversion_value', type: 'decimal', precision: 10, scale: 2, nullable: true })
  conversionValue?: number;

  @Column({ name: 'attribution_data', type: 'jsonb', default: '{}' })
  attributionData!: {
    campaign?: string;
    medium?: string;
    source?: string;
    content?: string;
    term?: string;
    touchpoint?: number; // Which touchpoint in the customer journey
    conversionPath?: string[];
  };

  // Compliance and Privacy
  @Column({ name: 'consent_required', type: 'boolean', default: false })
  consentRequired!: boolean;

  @Column({ name: 'consent_obtained', type: 'boolean', default: false })
  consentObtained!: boolean;

  @Column({ name: 'consent_timestamp', type: 'timestamp', nullable: true })
  consentTimestamp?: Date;

  @Column({ name: 'gdpr_relevant', type: 'boolean', default: false })
  gdprRelevant!: boolean;

  @Column({ name: 'data_retention_days', type: 'int', nullable: true })
  dataRetentionDays?: number;

  @Column({ name: 'anonymize_after_days', type: 'int', nullable: true })
  anonymizeAfterDays?: number;

  // Error Handling and Quality
  @Column({ name: 'last_error', type: 'jsonb', nullable: true })
  lastError?: {
    code: string;
    message: string;
    timestamp: Date;
    retryable: boolean;
    category: 'temporary' | 'permanent' | 'configuration' | 'quota';
  };

  @Column({ name: 'quality_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  qualityScore?: number; // Overall notification quality assessment

  @Column({ name: 'spam_score', type: 'decimal', precision: 4, scale: 3, default: 0 })
  spamScore!: number; // Risk of being marked as spam

  @Column({ name: 'deliverability_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  deliverabilityScore?: number; // Likelihood of successful delivery

  // Scheduling and Automation
  @Column({ name: 'batch_id', type: 'varchar', length: 100, nullable: true })
  batchId?: string; // For batch processing

  @Column({ name: 'campaign_id', type: 'varchar', length: 100, nullable: true })
  campaignId?: string;

  @Column({ name: 'automation_rule_id', type: 'varchar', length: 100, nullable: true })
  automationRuleId?: string;

  @Column({ name: 'send_after', type: 'timestamp', nullable: true })
  sendAfter?: Date; // Don't send before this time

  @Column({ name: 'send_before', type: 'timestamp', nullable: true })
  sendBefore?: Date; // Don't send after this time

  @Column({ name: 'timezone', type: 'varchar', length: 50, nullable: true })
  timezone?: string; // User's timezone for scheduling

  // Metadata and Tags
  @Column({ type: 'jsonb', default: '{}' })
  tags!: Record<string, string>;

  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    version?: string;
    locale?: string;
    environment?: string;
    testNotification?: boolean;
    internalNotes?: string;
    createdBy?: string;
    approvedBy?: string;
    reviewRequired?: boolean;
    costEstimate?: number;
    expectedDeliveryTime?: Date;
    businessImpact?: 'low' | 'medium' | 'high' | 'critical';
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  // Business Logic Methods
  shouldSendNow(): boolean {
    if (this.status !== NotificationStatus.PENDING) return false;
    if (this.deliveryStatus !== DeliveryStatus.PENDING) return false;

    const now = new Date();

    // Check scheduling constraints
    if (this.scheduledAt && this.scheduledAt > now) return false;
    if (this.sendAfter && this.sendAfter > now) return false;
    if (this.sendBefore && this.sendBefore < now) return false;
    if (this.expiresAt && this.expiresAt < now) return false;

    // Check consent requirements
    if (this.consentRequired && !this.consentObtained) return false;

    return true;
  }

  attemptDelivery(): void {
    this.status = NotificationStatus.SENDING;
    this.deliveryStatus = DeliveryStatus.SENDING;

    const attempt = {
      attemptNumber: this.retryCount + 1,
      attemptedAt: new Date(),
      status: DeliveryStatus.SENDING,
      latencyMs: undefined,
      errorCode: undefined,
      errorMessage: undefined,
      providerResponse: undefined,
    };

    this.deliveryAttempts.push(attempt);
  }

  markDelivered(
    providerMessageId?: string,
    providerResponse?: Record<string, any>,
    latencyMs?: number
  ): void {
    this.status = NotificationStatus.SENT;
    this.deliveryStatus = DeliveryStatus.DELIVERED;
    this.deliveredAt = new Date();
    this.providerMessageId = providerMessageId;
    this.providerResponse = providerResponse;

    if (latencyMs) {
      this.deliveryLatencyMs = latencyMs;
    }

    // Update the last delivery attempt
    const lastAttempt = this.deliveryAttempts[this.deliveryAttempts.length - 1];
    if (lastAttempt) {
      lastAttempt.status = DeliveryStatus.DELIVERED;
      lastAttempt.latencyMs = latencyMs;
      lastAttempt.providerResponse = providerResponse;
    }

    this.calculateQualityScore();
  }

  markFailed(errorCode: string, errorMessage: string, retryable: boolean = true): void {
    this.retryCount++;

    const lastAttempt = this.deliveryAttempts[this.deliveryAttempts.length - 1];
    if (lastAttempt) {
      lastAttempt.status = DeliveryStatus.FAILED;
      lastAttempt.errorCode = errorCode;
      lastAttempt.errorMessage = errorMessage;
    }

    this.lastError = {
      code: errorCode,
      message: errorMessage,
      timestamp: new Date(),
      retryable,
      category: this.categorizeError(errorCode),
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
    const delayIndex = Math.min(this.retryCount - 1, this.retryDelays.length - 1);
    const delaySeconds = this.retryDelays[delayIndex] || 3600; // Default 1 hour
    this.scheduledAt = new Date(Date.now() + delaySeconds * 1000);
  }

  private categorizeError(
    errorCode: string
  ): 'temporary' | 'permanent' | 'configuration' | 'quota' {
    // Simple error categorization - in production, this would be more sophisticated
    if (errorCode.includes('timeout') || errorCode.includes('network')) {
      return 'temporary';
    }
    if (errorCode.includes('quota') || errorCode.includes('limit')) {
      return 'quota';
    }
    if (errorCode.includes('config') || errorCode.includes('auth')) {
      return 'configuration';
    }
    if (errorCode.includes('invalid') || errorCode.includes('not_found')) {
      return 'permanent';
    }
    return 'temporary';
  }

  markRead(): void {
    if (!this.readAt) {
      this.readAt = new Date();
      this.interactionCount++;
      this.calculateEngagementScore();
    }
  }

  markClicked(url?: string, userAgent?: string, ipAddress?: string): void {
    this.clickedAt = new Date();
    this.interactionCount++;

    if (url) {
      this.clickTracking.push({
        url,
        clickedAt: new Date(),
        userAgent,
        ipAddress,
      });
    }

    this.calculateEngagementScore();
  }

  markDismissed(): void {
    this.dismissedAt = new Date();
    this.status = NotificationStatus.DISMISSED;
  }

  private calculateEngagementScore(): void {
    let score = 0;

    // Base score for delivery
    if (this.deliveryStatus === DeliveryStatus.DELIVERED) {
      score += 0.3;
    }

    // Read engagement
    if (this.readAt) {
      score += 0.4;

      // Time to read bonus
      const timeToRead =
        this.readAt.getTime() - (this.deliveredAt?.getTime() || this.createdAt.getTime());
      const hoursToRead = timeToRead / (1000 * 60 * 60);

      if (hoursToRead < 1)
        score += 0.1; // Read within an hour
      else if (hoursToRead < 24) score += 0.05; // Read within a day
    }

    // Click engagement
    if (this.clickedAt) {
      score += 0.3;

      // Multiple clicks bonus
      if (this.clickTracking.length > 1) {
        score += Math.min(0.1, this.clickTracking.length * 0.02);
      }
    }

    // Negative score for dismissal without interaction
    if (this.dismissedAt && !this.readAt && !this.clickedAt) {
      score -= 0.2;
    }

    this.engagementScore = Math.max(0, Math.min(1, score));
  }

  private calculateQualityScore(): void {
    let score = 1.0;

    // Delivery success component (40%)
    if (this.deliveryStatus === DeliveryStatus.DELIVERED) {
      score *= 1.0;
    } else if (this.deliveryStatus === DeliveryStatus.FAILED) {
      score *= 0.3;
    } else {
      score *= 0.6; // Pending/processing
    }

    // Retry penalty (20%)
    if (this.retryCount > 0) {
      const retryPenalty = Math.min(0.2, this.retryCount * 0.05);
      score -= retryPenalty;
    }

    // Delivery latency component (20%)
    if (this.deliveryLatencyMs) {
      const latencyScore = Math.max(0, 1 - this.deliveryLatencyMs / 30000); // 30 seconds = 0 score
      score *= 0.8 + latencyScore * 0.2;
    }

    // Engagement component (20%)
    if (this.engagementScore !== null && this.engagementScore !== undefined) {
      score *= 0.8 + this.engagementScore * 0.2;
    }

    this.qualityScore = Math.max(0, Math.min(1, score));
  }

  calculateSpamScore(): void {
    let spamRisk = 0;

    // High frequency to same user
    if (this.retryCount > 2) spamRisk += 0.2;

    // No engagement history
    if (!this.readAt && !this.clickedAt && this.deliveredAt) {
      const daysSinceDelivery = (Date.now() - this.deliveredAt.getTime()) / (1000 * 60 * 60 * 24);
      if (daysSinceDelivery > 7) spamRisk += 0.3;
    }

    // Generic or template-heavy content
    if (Object.keys(this.templateVariables).length === 0 && this.templateId) {
      spamRisk += 0.1;
    }

    // High priority but low engagement
    if (this.priority === NotificationPriority.HIGH && (this.engagementScore || 0) < 0.3) {
      spamRisk += 0.2;
    }

    this.spamScore = Math.max(0, Math.min(1, spamRisk));
  }

  isExpired(): boolean {
    return this.expiresAt ? new Date() > this.expiresAt : false;
  }

  canBeRetried(): boolean {
    return (
      this.retryCount < this.maxRetries && this.lastError?.retryable === true && !this.isExpired()
    );
  }

  getNotificationSummary(): {
    basic: {
      id: string;
      type: NotificationType;
      channel: NotificationChannel;
      priority: NotificationPriority;
      status: NotificationStatus;
    };
    delivery: {
      deliveryStatus: DeliveryStatus;
      attempts: number;
      deliveredAt: Date | null;
      latency: number | null;
    };
    engagement: {
      read: boolean;
      clicked: boolean;
      dismissed: boolean;
      score: number | null;
    };
    quality: {
      qualityScore: number | null;
      spamScore: number;
      deliverabilityScore: number | null;
    };
  } {
    return {
      basic: {
        id: this.id,
        type: this.notificationType,
        channel: this.channel,
        priority: this.priority,
        status: this.status,
      },
      delivery: {
        deliveryStatus: this.deliveryStatus,
        attempts: this.deliveryAttempts.length,
        deliveredAt: this.deliveredAt,
        latency: this.deliveryLatencyMs,
      },
      engagement: {
        read: !!this.readAt,
        clicked: !!this.clickedAt,
        dismissed: !!this.dismissedAt,
        score: this.engagementScore,
      },
      quality: {
        qualityScore: this.qualityScore,
        spamScore: this.spamScore,
        deliverabilityScore: this.deliverabilityScore,
      },
    };
  }

  scheduleForOptimalTime(
    userTimezone: string,
    preferredHours: number[] = [9, 10, 11, 14, 15, 16]
  ): void {
    const userTime = new Date();
    // In a real implementation, you'd convert to user's timezone

    const currentHour = userTime.getHours();
    const nextOptimalHour = preferredHours.find(hour => hour > currentHour) || preferredHours[0];

    const scheduledTime = new Date(userTime);
    if (nextOptimalHour <= currentHour) {
      scheduledTime.setDate(scheduledTime.getDate() + 1);
    }
    scheduledTime.setHours(nextOptimalHour, 0, 0, 0);

    this.scheduledAt = scheduledTime;
    this.timezone = userTimezone;
  }
}
