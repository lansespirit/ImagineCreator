/**
 * @fileoverview Core Notification Service
 * 
 * Provides comprehensive notification management with multi-channel delivery,
 * retry logic, and real-time updates. Follows NestJS v11 best practices
 * with proper dependency injection and error handling.
 */

import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindManyOptions, Between } from 'typeorm';

import { NotificationEntity } from '../entities/notification.entity';
import {
  NotificationChannel,
  NotificationPriority,
  NotificationStatus,
  DeliveryStatus,
  NotificationType,
} from '../../../common';

import {
  INotificationService,
  CreateNotificationOptions,
  BulkNotificationOptions,
  NotificationResponse,
  NotificationQueryFilters,
  PaginatedNotifications,
  NotificationDeliveryResult,
  NotificationStats,
} from '../interfaces/notification.interface';

import { EmailService } from './email.service';
import { NotificationGateway } from '../gateways/notification.gateway';

@Injectable()
export class NotificationService implements INotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @InjectRepository(NotificationEntity)
    private readonly notificationRepository: Repository<NotificationEntity>,
    private readonly emailService: EmailService,
    private readonly notificationGateway: NotificationGateway,
  ) {}

  /**
   * Create and queue a notification for delivery
   */
  async createNotification(options: CreateNotificationOptions): Promise<NotificationResponse> {
    this.logger.debug(`Creating notification for user ${options.userId}`, {
      type: options.notificationType,
      channel: options.channel,
    });

    // Validate channel configuration
    this.validateChannelConfig(options.channel, options.channelConfig);

    // Create notification entity
    const notification = this.notificationRepository.create({
      userId: options.userId,
      notificationType: options.notificationType,
      channel: options.channel,
      priority: options.priority || NotificationPriority.MEDIUM,
      status: NotificationStatus.PENDING,
      deliveryStatus: DeliveryStatus.PENDING,
      title: options.title,
      message: options.message,
      templateId: options.templateId,
      templateVariables: options.templateVariables || {},
      scheduledAt: options.scheduledAt,
      expiresAt: options.expiresAt,
      maxRetries: options.maxRetries || 3,
      channelConfig: options.channelConfig || {},
      sourceService: options.sourceService,
      triggerEvent: options.triggerEvent,
    });

    // Save to database
    const savedNotification = await this.notificationRepository.save(notification);

    // Emit event for real-time processing

    // Attempt immediate delivery if not scheduled
    if (!options.scheduledAt || options.scheduledAt <= new Date()) {
      // Don't await - process asynchronously
      this.deliverNotification(savedNotification).catch((error) => {
        this.logger.error(`Failed to deliver notification ${savedNotification.id}`, error);
      });
    }

    return this.mapToResponse(savedNotification);
  }

  /**
   * Create multiple notifications in bulk
   */
  async createBulkNotifications(options: BulkNotificationOptions): Promise<NotificationResponse[]> {
    this.logger.debug(`Creating bulk notifications for ${options.userIds.length} users`);

    const batchSize = options.batchSize || 100;
    const notifications: NotificationResponse[] = [];

    // Process in batches to avoid memory issues
    for (let i = 0; i < options.userIds.length; i += batchSize) {
      const batch = options.userIds.slice(i, i + batchSize);
      const batchNotifications = await Promise.all(
        batch.map((userId) =>
          this.createNotification({
            ...options.notification,
            userId,
          }),
        ),
      );
      notifications.push(...batchNotifications);
    }

    this.logger.log(`Created ${notifications.length} bulk notifications`);
    return notifications;
  }

  /**
   * Get notifications for a specific user with filtering and pagination
   */
  async getUserNotifications(
    userId: string,
    filters?: NotificationQueryFilters,
    page: number = 1,
    limit: number = 20,
  ): Promise<PaginatedNotifications> {
    const queryBuilder = this.notificationRepository
      .createQueryBuilder('notification')
      .where('notification.userId = :userId', { userId });

    // Apply filters
    if (filters) {
      if (filters.notificationType) {
        queryBuilder.andWhere('notification.notificationType = :type', {
          type: filters.notificationType,
        });
      }
      if (filters.channel) {
        queryBuilder.andWhere('notification.channel = :channel', { channel: filters.channel });
      }
      if (filters.status) {
        queryBuilder.andWhere('notification.status = :status', { status: filters.status });
      }
      if (filters.deliveryStatus) {
        queryBuilder.andWhere('notification.deliveryStatus = :deliveryStatus', {
          deliveryStatus: filters.deliveryStatus,
        });
      }
      if (filters.dateFrom && filters.dateTo) {
        queryBuilder.andWhere('notification.createdAt BETWEEN :dateFrom AND :dateTo', {
          dateFrom: filters.dateFrom,
          dateTo: filters.dateTo,
        });
      }
      if (filters.includeRead === false) {
        queryBuilder.andWhere('notification.readAt IS NULL');
      }
    }

    // Pagination
    const offset = (page - 1) * limit;
    queryBuilder.orderBy('notification.createdAt', 'DESC').skip(offset).take(limit);

    const [notifications, total] = await queryBuilder.getManyAndCount();

    return {
      notifications: notifications.map(this.mapToResponse),
      total,
      page,
      limit,
      hasMore: offset + limit < total,
    };
  }

  /**
   * Get notification by ID
   */
  async getNotificationById(id: string): Promise<NotificationResponse | null> {
    const notification = await this.notificationRepository.findOne({ where: { id } });
    return notification ? this.mapToResponse(notification) : null;
  }

  /**
   * Mark notification as read
   */
  async markAsRead(id: string): Promise<void> {
    const notification = await this.notificationRepository.findOne({ where: { id } });
    if (!notification) {
      throw new NotFoundException(`Notification with ID ${id} not found`);
    }

    notification.markRead();
    await this.notificationRepository.save(notification);

    // Emit real-time update
    this.logger.debug(`Marked notification ${id} as read`);
  }

  /**
   * Mark notification as clicked
   */
  async markAsClicked(id: string): Promise<void> {
    const notification = await this.notificationRepository.findOne({ where: { id } });
    if (!notification) {
      throw new NotFoundException(`Notification with ID ${id} not found`);
    }

    notification.markClicked();
    await this.notificationRepository.save(notification);

    // Emit real-time update
    this.logger.debug(`Marked notification ${id} as clicked`);
  }

  /**
   * Update notification status
   */
  async updateNotificationStatus(
    id: string,
    status: NotificationStatus,
    deliveryStatus?: DeliveryStatus,
  ): Promise<void> {
    const notification = await this.notificationRepository.findOne({ where: { id } });
    if (!notification) {
      throw new NotFoundException(`Notification with ID ${id} not found`);
    }

    notification.status = status;
    if (deliveryStatus) {
      notification.deliveryStatus = deliveryStatus;
    }

    await this.notificationRepository.save(notification);
    this.logger.debug(`Updated notification ${id} status to ${status}`);
  }

  /**
   * Process pending notifications that are ready for delivery
   */
  async processPendingNotifications(): Promise<void> {
    const pendingNotifications = await this.notificationRepository.find({
      where: {
        status: NotificationStatus.PENDING,
        deliveryStatus: DeliveryStatus.PENDING,
      },
      order: { priority: 'DESC', createdAt: 'ASC' },
      take: 100, // Process in batches
    });

    this.logger.debug(`Processing ${pendingNotifications.length} pending notifications`);

    const deliveryPromises = pendingNotifications
      .filter((notification) => notification.shouldSendNow())
      .map((notification) => this.deliverNotification(notification));

    await Promise.allSettled(deliveryPromises);
  }

  /**
   * Retry failed notifications that are eligible for retry
   */
  async retryFailedNotifications(): Promise<void> {
    const retryableNotifications = await this.notificationRepository.find({
      where: {
        deliveryStatus: DeliveryStatus.RETRY_PENDING,
      },
      order: { scheduledAt: 'ASC' },
      take: 50, // Limit retry batch size
    });

    this.logger.debug(`Retrying ${retryableNotifications.length} failed notifications`);

    const retryPromises = retryableNotifications
      .filter((notification) => notification.canBeRetried() && notification.shouldSendNow())
      .map((notification) => this.deliverNotification(notification));

    await Promise.allSettled(retryPromises);
  }

  /**
   * Get notification statistics for a user or globally
   */
  async getNotificationStats(userId?: string): Promise<NotificationStats> {
    const baseQuery = this.notificationRepository.createQueryBuilder('notification');

    if (userId) {
      baseQuery.where('notification.userId = :userId', { userId });
    }

    const [total, unread] = await Promise.all([
      baseQuery.getCount(),
      baseQuery.clone().andWhere('notification.readAt IS NULL').getCount(),
    ]);

    // Get statistics by channel
    const channelStats = await baseQuery
      .clone()
      .select('notification.channel', 'channel')
      .addSelect('COUNT(*)', 'count')
      .groupBy('notification.channel')
      .getRawMany();

    const byChannel = channelStats.reduce(
      (acc, stat) => {
        acc[stat.channel as NotificationChannel] = parseInt(stat.count);
        return acc;
      },
      {} as Record<NotificationChannel, number>,
    );

    // Get statistics by type
    const typeStats = await baseQuery
      .clone()
      .select('notification.notificationType', 'type')
      .addSelect('COUNT(*)', 'count')
      .groupBy('notification.notificationType')
      .getRawMany();

    const byType = typeStats.reduce(
      (acc, stat) => {
        acc[stat.type as NotificationType] = parseInt(stat.count);
        return acc;
      },
      {} as Record<NotificationType, number>,
    );

    // Get statistics by status
    const statusStats = await baseQuery
      .clone()
      .select('notification.status', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('notification.status')
      .getRawMany();

    const byStatus = statusStats.reduce(
      (acc, stat) => {
        acc[stat.status as NotificationStatus] = parseInt(stat.count);
        return acc;
      },
      {} as Record<NotificationStatus, number>,
    );

    // Calculate delivery rate
    const delivered = byStatus[NotificationStatus.SENT] || 0;
    const deliveryRate = total > 0 ? (delivered / total) * 100 : 0;

    return {
      total,
      unread,
      byChannel,
      byType,
      byStatus,
      deliveryRate,
      lastUpdated: new Date(),
    };
  }

  /**
   * Private method to deliver notification via appropriate channel
   */
  private async deliverNotification(notification: NotificationEntity): Promise<NotificationDeliveryResult> {
    try {
      this.logger.debug(`Delivering notification ${notification.id} via ${notification.channel}`);

      // Update status to sending
      notification.status = NotificationStatus.SENDING;
      notification.deliveryStatus = DeliveryStatus.SENDING;
      await this.notificationRepository.save(notification);

      let result: NotificationDeliveryResult;

      switch (notification.channel) {
        case NotificationChannel.EMAIL:
          result = await this.deliverEmailNotification(notification);
          break;
        case NotificationChannel.IN_APP:
          result = await this.deliverInAppNotification(notification);
          break;
        case NotificationChannel.SMS:
          result = await this.deliverSmsNotification(notification);
          break;
        case NotificationChannel.PUSH:
          result = await this.deliverPushNotification(notification);
          break;
        default:
          throw new Error(`Unsupported notification channel: ${notification.channel}`);
      }

      if (result.success) {
        notification.markDelivered();
        this.logger.log(`Successfully delivered notification ${notification.id}`);
      } else {
        notification.markFailed(
          result.error?.code || 'DELIVERY_FAILED',
          result.error?.message || 'Unknown delivery error',
          result.error?.retryable ?? true,
        );
        this.logger.warn(`Failed to deliver notification ${notification.id}`, result.error);
      }

      await this.notificationRepository.save(notification);
      return result;
    } catch (error) {
      this.logger.error(`Error delivering notification ${notification.id}`, error);

      notification.markFailed(
        'DELIVERY_ERROR',
        error instanceof Error ? error.message : 'Unknown error',
        true,
      );
      await this.notificationRepository.save(notification);

      return {
        success: false,
        error: {
          code: 'DELIVERY_ERROR',
          message: error instanceof Error ? error.message : 'Unknown error',
          retryable: true,
        },
      };
    }
  }

  /**
   * Deliver email notification
   */
  private async deliverEmailNotification(notification: NotificationEntity): Promise<NotificationDeliveryResult> {
    const emailConfig = notification.channelConfig.email;
    if (!emailConfig?.to) {
      throw new Error('Email configuration missing recipient address');
    }

    const emailResult = await this.emailService.sendEmail({
      to: emailConfig.to,
      subject: emailConfig.subject || notification.title,
      template: notification.templateId,
      variables: notification.templateVariables,
      htmlContent: notification.templateId ? undefined : notification.message,
    });

    return {
      success: emailResult.success,
      messageId: emailResult.messageId,
      error: emailResult.error
        ? {
            code: 'EMAIL_DELIVERY_FAILED',
            message: emailResult.error,
            retryable: true,
          }
        : undefined,
    };
  }

  /**
   * Deliver in-app notification via WebSocket
   */
  private async deliverInAppNotification(notification: NotificationEntity): Promise<NotificationDeliveryResult> {
    try {
      await this.notificationGateway.sendToUser(notification.userId, 'user.notification', {
        id: notification.id,
        type: notification.notificationType,
        title: notification.title,
        message: notification.message,
        priority: notification.priority,
        createdAt: notification.createdAt,
      });

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: {
          code: 'WEBSOCKET_DELIVERY_FAILED',
          message: error instanceof Error ? error.message : 'WebSocket delivery failed',
          retryable: true,
        },
      };
    }
  }

  /**
   * Placeholder for SMS delivery (architecture design only)
   */
  private async deliverSmsNotification(notification: NotificationEntity): Promise<NotificationDeliveryResult> {
    // This is a placeholder for SMS delivery architecture
    // In a real implementation, this would integrate with SMS providers like Twilio, AWS SNS, etc.
    
    this.logger.warn(`SMS delivery not implemented for notification ${notification.id}`);
    return {
      success: false,
      error: {
        code: 'SMS_NOT_IMPLEMENTED',
        message: 'SMS delivery is not yet implemented',
        retryable: false,
      },
    };
  }

  /**
   * Placeholder for push notification delivery (architecture design only)
   */
  private async deliverPushNotification(notification: NotificationEntity): Promise<NotificationDeliveryResult> {
    // This is a placeholder for push notification delivery architecture
    // In a real implementation, this would integrate with FCM, APNS, etc.
    
    this.logger.warn(`Push notification delivery not implemented for notification ${notification.id}`);
    return {
      success: false,
      error: {
        code: 'PUSH_NOT_IMPLEMENTED',
        message: 'Push notification delivery is not yet implemented',
        retryable: false,
      },
    };
  }

  /**
   * Validate channel-specific configuration
   */
  private validateChannelConfig(channel: NotificationChannel, config?: any): void {
    switch (channel) {
      case NotificationChannel.EMAIL:
        if (!config?.email?.to) {
          throw new BadRequestException('Email channel requires recipient address');
        }
        break;
      case NotificationChannel.SMS:
        if (!config?.sms?.phoneNumber) {
          throw new BadRequestException('SMS channel requires phone number');
        }
        break;
      case NotificationChannel.PUSH:
        if (!config?.push?.deviceTokens?.length) {
          throw new BadRequestException('Push channel requires device tokens');
        }
        break;
      // IN_APP channel doesn't require specific config
    }
  }

  /**
   * Map database entity to response DTO
   */
  private mapToResponse(notification: NotificationEntity): NotificationResponse {
    return {
      id: notification.id,
      userId: notification.userId,
      notificationType: notification.notificationType,
      channel: notification.channel,
      priority: notification.priority,
      status: notification.status,
      deliveryStatus: notification.deliveryStatus,
      title: notification.title,
      message: notification.message,
      templateId: notification.templateId,
      scheduledAt: notification.scheduledAt,
      deliveredAt: notification.deliveredAt,
      expiresAt: notification.expiresAt,
      retryCount: notification.retryCount,
      maxRetries: notification.maxRetries,
      lastError: notification.lastError,
      sourceService: notification.sourceService,
      triggerEvent: notification.triggerEvent,
      readAt: notification.readAt,
      clickedAt: notification.clickedAt,
      createdAt: notification.createdAt,
      updatedAt: notification.updatedAt,
    };
  }
}