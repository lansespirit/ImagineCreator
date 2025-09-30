import { Injectable, Logger } from '@nestjs/common';
import { NotificationService } from '../../modules/notifications/services/notification.service';
import { MetricsService } from '../../modules/analytics/services/metrics.service';
import { UsersService } from '../../modules/users/services/users.service';
import { WebSocketCoordinatorService } from './websocket-coordinator.service';

/**
 * Module Coordinator Service
 * 
 * Replaces event-driven communication with direct module-to-module service calls.
 * Provides a centralized coordination layer for cross-module interactions in the monolithic architecture.
 */
@Injectable()
export class ModuleCoordinatorService {
  private readonly logger = new Logger(ModuleCoordinatorService.name);

  constructor(
    private readonly notificationService: NotificationService,
    private readonly metricsService: MetricsService,
    private readonly usersService: UsersService,
    private readonly webSocketCoordinator: WebSocketCoordinatorService,
  ) {}

  /**
   * Handle user registration completion
   * Replaces: user.registered event
   */
  async onUserRegistered(userId: string, userData: { email: string; firstName: string; lastName: string }) {
    this.logger.debug(`Handling user registration for: ${userId}`);

    try {
      // Send welcome notification
      await this.notificationService.createNotification({
        userId,
        notificationType: 'USER_REGISTRATION' as any,
        channel: 'EMAIL' as any,
        title: 'Welcome to ImagineCreator!',
        message: `Welcome ${userData.firstName}! Your account has been successfully created.`,
        sourceService: 'user-service',
        triggerEvent: 'user_registered',
      });

      // Record user registration metric
      await this.metricsService.recordActivityMetric(userId, {
        action: 'user_registered',
        timestamp: new Date(),
        metadata: {
          email: userData.email,
          source: 'direct_registration',
        },
      });

      this.logger.log(`User registration coordination completed for: ${userId}`);
    } catch (error) {
      this.logger.error(`Failed to coordinate user registration for ${userId}:`, error);
      // Don't throw - registration should succeed even if coordination fails
    }
  }

  /**
   * Handle image generation completion
   * Replaces: generation.completed event
   */
  async onImageGenerationCompleted(userId: string, generationData: {
    imageId: string;
    prompt: string;
    imageUrl: string;
    processingTime: number;
  }) {
    this.logger.debug(`Handling image generation completion for: ${userId}`);

    try {
      // Send completion notification
      await this.notificationService.createNotification({
        userId,
        notificationType: 'GENERATION_COMPLETE' as any,
        channel: 'IN_APP' as any,
        title: 'Image Generation Complete',
        message: 'Your image has been generated successfully and is ready for download.',
        sourceService: 'generation-service',
        triggerEvent: 'image_generated',
        templateVariables: {
          prompt: generationData.prompt,
          imageUrl: generationData.imageUrl,
          processingTime: generationData.processingTime,
        },
      });

      // Record generation metrics
      await this.metricsService.recordUsageMetric(userId, {
        category: 'image_generation',
        action: 'image_generated',
        value: 1,
        metadata: {
          imageId: generationData.imageId,
          prompt: generationData.prompt,
          processingTime: generationData.processingTime,
        },
      });

      await this.metricsService.recordPerformanceMetric(userId, {
        operation: 'image_generation',
        duration: generationData.processingTime,
        success: true,
        timestamp: new Date(),
        metadata: {
          imageId: generationData.imageId,
        },
      });

      this.logger.log(`Image generation coordination completed for: ${userId}`);
    } catch (error) {
      this.logger.error(`Failed to coordinate image generation completion for ${userId}:`, error);
    }
  }

  /**
   * Handle metric recording with real-time updates
   * Replaces: metric.recorded event
   */
  async onMetricRecorded(data: {
    userId: string;
    type: import('../../common/enums/analytics/analytics.enums').MetricType;
    metric: any;
  }) {
    this.logger.debug(`Handling metric recorded for: ${data.userId}`);

    try {
      // Broadcast to WebSocket clients for real-time updates
      this.webSocketCoordinator.broadcastMetricUpdate(data);
      
      this.logger.debug(`Metric recorded: ${data.type} for user ${data.userId}`);
    } catch (error) {
      this.logger.error(`Failed to coordinate metric recording:`, error);
    }
  }

  /**
   * Handle notification status changes
   * Replaces: notification.* events
   */
  async onNotificationStatusChanged(data: {
    notificationId: string;
    userId: string;
    status: 'read' | 'clicked' | 'delivered';
  }) {
    this.logger.debug(`Handling notification ${data.status} for: ${data.userId}`);

    try {
      // Record notification interaction metrics
      await this.metricsService.recordActivityMetric(data.userId, {
        action: `notification_${data.status}`,
        timestamp: new Date(),
        metadata: {
          notificationId: data.notificationId,
        },
      });

      this.logger.debug(`Notification ${data.status} coordination completed`);
    } catch (error) {
      this.logger.error(`Failed to coordinate notification ${data.status}:`, error);
    }
  }

  /**
   * Handle template usage
   * Replaces: template.used event
   */
  async onTemplateUsed(userId: string, templateData: {
    templateId: string;
    category: string;
    tags: string[];
  }) {
    this.logger.debug(`Handling template usage for: ${userId}`);

    try {
      // Record template usage metrics
      await this.metricsService.recordUsageMetric(userId, {
        category: 'template_usage',
        action: 'template_used',
        value: 1,
        metadata: {
          templateId: templateData.templateId,
          category: templateData.category,
          tags: templateData.tags,
        },
      });

      this.logger.debug(`Template usage coordination completed for: ${userId}`);
    } catch (error) {
      this.logger.error(`Failed to coordinate template usage for ${userId}:`, error);
    }
  }
}
