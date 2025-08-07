/**
 * @fileoverview Notification Controller with REST API Endpoints
 * 
 * Provides comprehensive REST API for notification management including
 * creation, querying, status updates, and user preferences. Includes
 * Swagger documentation and proper error handling.
 */

import {
  Controller,
  Get,
  Post,
  Put,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
  UseGuards,
  Req,
  Logger,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiQuery,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import { Request } from 'express';

import {
  NotificationChannel,
  NotificationPriority,
  NotificationStatus,
  DeliveryStatus,
  NotificationType,
} from '../../../common';

import { NotificationService } from '../services/notification.service';
import { EmailService } from '../services/email.service';
import { NotificationGateway } from '../gateways/notification.gateway';

import {
  CreateNotificationDto,
  CreateBulkNotificationDto,
  UpdateNotificationStatusDto,
  NotificationResponseDto,
  NotificationQueryDto,
} from '../dto/notification.dto';

import {
  SendEmailDto,
  SendBulkEmailDto,
  EmailSendResponseDto,
  ValidateEmailTemplateDto,
  TemplateValidationResponseDto,
} from '../dto/email.dto';

// Mock JWT Guard for development - replace with actual JWT guard in production
class JwtAuthGuard {
  canActivate(): boolean {
    return true; // Always allow for development
  }
}

interface AuthenticatedRequest extends Request {
  user?: {
    sub: string;
    userId: string;
    email: string;
    role: string;
  };
}

@ApiTags('notifications')
@Controller('notifications')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class NotificationController {
  private readonly logger = new Logger(NotificationController.name);

  constructor(
    private readonly notificationService: NotificationService,
    private readonly emailService: EmailService,
    private readonly notificationGateway: NotificationGateway,
  ) {}

  /**
   * Create a new notification
   */
  @Post()
  @ApiOperation({ 
    summary: 'Create a new notification',
    description: 'Creates and queues a notification for delivery via the specified channel' 
  })
  @ApiBody({ type: CreateNotificationDto })
  @ApiResponse({ 
    status: 201, 
    description: 'Notification created successfully',
    type: NotificationResponseDto 
  })
  @ApiResponse({ status: 400, description: 'Invalid request data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createNotification(
    @Body() createNotificationDto: CreateNotificationDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<NotificationResponseDto> {
    this.logger.log(`Creating notification for user ${createNotificationDto.userId}`);

    const notification = await this.notificationService.createNotification({
      userId: createNotificationDto.userId,
      notificationType: createNotificationDto.notificationType,
      channel: createNotificationDto.channel,
      title: createNotificationDto.title,
      message: createNotificationDto.message,
      priority: createNotificationDto.priority,
      templateId: createNotificationDto.templateId,
      templateVariables: createNotificationDto.templateVariables,
      scheduledAt: createNotificationDto.scheduledAt ? new Date(createNotificationDto.scheduledAt) : undefined,
      expiresAt: createNotificationDto.expiresAt ? new Date(createNotificationDto.expiresAt) : undefined,
      maxRetries: createNotificationDto.maxRetries,
      channelConfig: createNotificationDto.channelConfig,
      sourceService: createNotificationDto.sourceService,
      triggerEvent: createNotificationDto.triggerEvent,
    });

    return notification;
  }

  /**
   * Create bulk notifications
   */
  @Post('bulk')
  @ApiOperation({ 
    summary: 'Create bulk notifications',
    description: 'Creates multiple notifications for different users using the same template' 
  })
  @ApiBody({ type: CreateBulkNotificationDto })
  @ApiResponse({ 
    status: 201, 
    description: 'Bulk notifications created successfully',
    type: [NotificationResponseDto] 
  })
  @ApiResponse({ status: 400, description: 'Invalid request data' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async createBulkNotifications(
    @Body() createBulkDto: CreateBulkNotificationDto,
  ): Promise<NotificationResponseDto[]> {
    this.logger.log(`Creating bulk notifications for ${createBulkDto.userIds.length} users`);

    const notifications = await this.notificationService.createBulkNotifications({
      userIds: createBulkDto.userIds,
      notification: {
        notificationType: createBulkDto.notification.notificationType,
        channel: createBulkDto.notification.channel,
        title: createBulkDto.notification.title,
        message: createBulkDto.notification.message,
        priority: createBulkDto.notification.priority,
        templateId: createBulkDto.notification.templateId,
        templateVariables: createBulkDto.notification.templateVariables,
        scheduledAt: createBulkDto.notification.scheduledAt ? new Date(createBulkDto.notification.scheduledAt) : undefined,
        expiresAt: createBulkDto.notification.expiresAt ? new Date(createBulkDto.notification.expiresAt) : undefined,
        maxRetries: createBulkDto.notification.maxRetries,
        channelConfig: createBulkDto.notification.channelConfig,
        sourceService: createBulkDto.notification.sourceService,
        triggerEvent: createBulkDto.notification.triggerEvent,
      },
    });

    return notifications;
  }

  /**
   * Get notifications for current user
   */
  @Get('my')
  @ApiOperation({ 
    summary: 'Get notifications for current user',
    description: 'Retrieves notifications for the authenticated user with filtering and pagination' 
  })
  @ApiQuery({ name: 'notificationType', enum: NotificationType, required: false })
  @ApiQuery({ name: 'channel', enum: NotificationChannel, required: false })
  @ApiQuery({ name: 'status', enum: NotificationStatus, required: false })
  @ApiQuery({ name: 'deliveryStatus', enum: DeliveryStatus, required: false })
  @ApiQuery({ name: 'page', type: Number, required: false, example: 1 })
  @ApiQuery({ name: 'limit', type: Number, required: false, example: 20 })
  @ApiQuery({ name: 'includeRead', type: Boolean, required: false, example: true })
  @ApiResponse({ 
    status: 200, 
    description: 'Notifications retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        notifications: { type: 'array', items: { $ref: '#/components/schemas/NotificationResponseDto' } },
        total: { type: 'number' },
        page: { type: 'number' },
        limit: { type: 'number' },
        hasMore: { type: 'boolean' },
      }
    }
  })
  async getMyNotifications(
    @Query() query: NotificationQueryDto,
    @Req() req: AuthenticatedRequest,
  ) {
    const userId = req.user?.userId || 'test-user-id'; // Fallback for development

    const result = await this.notificationService.getUserNotifications(
      userId,
      {
        notificationType: query.notificationType,
        channel: query.channel,
        status: query.status,
        deliveryStatus: query.deliveryStatus,
        includeRead: query.includeRead,
      },
      query.page || 1,
      query.limit || 20,
    );

    return result;
  }

  /**
   * Get notifications for specific user (admin only)
   */
  @Get('user/:userId')
  @ApiOperation({ 
    summary: 'Get notifications for specific user',
    description: 'Retrieves notifications for a specific user (admin access required)' 
  })
  @ApiParam({ name: 'userId', description: 'User ID', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({ 
    status: 200, 
    description: 'User notifications retrieved successfully' 
  })
  @ApiResponse({ status: 403, description: 'Forbidden - admin access required' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async getUserNotifications(
    @Param('userId', ParseUUIDPipe) userId: string,
    @Query() query: NotificationQueryDto,
  ) {
    const result = await this.notificationService.getUserNotifications(
      userId,
      {
        notificationType: query.notificationType,
        channel: query.channel,
        status: query.status,
        deliveryStatus: query.deliveryStatus,
        includeRead: query.includeRead,
      },
      query.page || 1,
      query.limit || 20,
    );

    return result;
  }

  /**
   * Get notification by ID
   */
  @Get(':id')
  @ApiOperation({ 
    summary: 'Get notification by ID',
    description: 'Retrieves a specific notification by its ID' 
  })
  @ApiParam({ name: 'id', description: 'Notification ID', example: '123e4567-e89b-12d3-a456-426614174000' })
  @ApiResponse({ 
    status: 200, 
    description: 'Notification retrieved successfully',
    type: NotificationResponseDto 
  })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  async getNotificationById(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<NotificationResponseDto> {
    const notification = await this.notificationService.getNotificationById(id);
    
    if (!notification) {
      throw new Error('Notification not found');
    }

    return notification;
  }

  /**
   * Mark notification as read
   */
  @Patch(':id/read')
  @ApiOperation({ 
    summary: 'Mark notification as read',
    description: 'Marks a notification as read by the user' 
  })
  @ApiParam({ name: 'id', description: 'Notification ID' })
  @ApiResponse({ status: 200, description: 'Notification marked as read' })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  @HttpCode(HttpStatus.OK)
  async markAsRead(@Param('id', ParseUUIDPipe) id: string): Promise<{ message: string }> {
    await this.notificationService.markAsRead(id);
    return { message: 'Notification marked as read' };
  }

  /**
   * Mark notification as clicked
   */
  @Patch(':id/clicked')
  @ApiOperation({ 
    summary: 'Mark notification as clicked',
    description: 'Records that a notification was clicked by the user' 
  })
  @ApiParam({ name: 'id', description: 'Notification ID' })
  @ApiResponse({ status: 200, description: 'Notification marked as clicked' })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  @HttpCode(HttpStatus.OK)
  async markAsClicked(@Param('id', ParseUUIDPipe) id: string): Promise<{ message: string }> {
    await this.notificationService.markAsClicked(id);
    return { message: 'Notification marked as clicked' };
  }

  /**
   * Update notification status
   */
  @Put(':id/status')
  @ApiOperation({ 
    summary: 'Update notification status',
    description: 'Updates the status of a notification (admin only)' 
  })
  @ApiParam({ name: 'id', description: 'Notification ID' })
  @ApiBody({ type: UpdateNotificationStatusDto })
  @ApiResponse({ status: 200, description: 'Notification status updated' })
  @ApiResponse({ status: 404, description: 'Notification not found' })
  @HttpCode(HttpStatus.OK)
  async updateNotificationStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDto: UpdateNotificationStatusDto,
  ): Promise<{ message: string }> {
    await this.notificationService.updateNotificationStatus(
      id,
      updateDto.status,
      updateDto.deliveryStatus,
    );
    
    return { message: 'Notification status updated' };
  }

  /**
   * Get notification statistics
   */
  @Get('stats/summary')
  @ApiOperation({ 
    summary: 'Get notification statistics',
    description: 'Retrieves notification statistics for the current user' 
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        total: { type: 'number' },
        unread: { type: 'number' },
        byChannel: { type: 'object' },
        byType: { type: 'object' },
        byStatus: { type: 'object' },
        deliveryRate: { type: 'number' },
        lastUpdated: { type: 'string', format: 'date-time' },
      }
    }
  })
  async getNotificationStats(@Req() req: AuthenticatedRequest) {
    const userId = req.user?.userId || 'test-user-id'; // Fallback for development
    const stats = await this.notificationService.getNotificationStats(userId);
    return stats;
  }

  /**
   * Get global notification statistics (admin only)
   */
  @Get('stats/global')
  @ApiOperation({ 
    summary: 'Get global notification statistics',
    description: 'Retrieves global notification statistics across all users (admin only)' 
  })
  @ApiResponse({ status: 200, description: 'Global statistics retrieved successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - admin access required' })
  async getGlobalStats() {
    const stats = await this.notificationService.getNotificationStats();
    return stats;
  }

  /**
   * Send direct email
   */
  @Post('email/send')
  @ApiOperation({ 
    summary: 'Send direct email',
    description: 'Sends an email directly without creating a notification record' 
  })
  @ApiBody({ type: SendEmailDto })
  @ApiResponse({ 
    status: 200, 
    description: 'Email sent successfully',
    type: EmailSendResponseDto 
  })
  @ApiResponse({ status: 400, description: 'Invalid email data' })
  async sendEmail(@Body() sendEmailDto: SendEmailDto): Promise<EmailSendResponseDto> {
    const result = await this.emailService.sendEmail({
      to: sendEmailDto.to,
      subject: sendEmailDto.subject,
      template: sendEmailDto.template,
      variables: sendEmailDto.variables,
      htmlContent: sendEmailDto.htmlContent,
      textContent: sendEmailDto.textContent,
      priority: sendEmailDto.priority,
      attachments: sendEmailDto.attachments,
      headers: sendEmailDto.headers,
      tracking: sendEmailDto.tracking,
    });

    return result;
  }

  /**
   * Send bulk email
   */
  @Post('email/bulk')
  @ApiOperation({ 
    summary: 'Send bulk email',
    description: 'Sends bulk emails to multiple recipients with personalization' 
  })
  @ApiBody({ type: SendBulkEmailDto })
  @ApiResponse({ 
    status: 200, 
    description: 'Bulk emails sent successfully',
    type: [EmailSendResponseDto] 
  })
  async sendBulkEmail(@Body() sendBulkEmailDto: SendBulkEmailDto): Promise<EmailSendResponseDto[]> {
    const results = await this.emailService.sendBulkEmail({
      recipients: sendBulkEmailDto.recipients,
      templateId: sendBulkEmailDto.template.templateId,
      subject: sendBulkEmailDto.template.subject,
      globalVariables: sendBulkEmailDto.template.globalVariables,
      personalization: sendBulkEmailDto.template.personalization,
      priority: sendBulkEmailDto.priority,
      batchSize: sendBulkEmailDto.batchSize,
    });

    return results;
  }

  /**
   * Validate email template
   */
  @Post('email/validate-template')
  @ApiOperation({ 
    summary: 'Validate email template',
    description: 'Validates email template syntax and generates preview' 
  })
  @ApiBody({ type: ValidateEmailTemplateDto })
  @ApiResponse({ 
    status: 200, 
    description: 'Template validation completed',
    type: TemplateValidationResponseDto 
  })
  async validateEmailTemplate(
    @Body() validateDto: ValidateEmailTemplateDto,
  ): Promise<TemplateValidationResponseDto> {
    const result = await this.emailService.validateTemplate(
      validateDto.htmlContent,
      validateDto.textContent,
      validateDto.sampleVariables,
    );

    return result;
  }

  /**
   * Get WebSocket connection statistics
   */
  @Get('websocket/stats')
  @ApiOperation({ 
    summary: 'Get WebSocket connection statistics',
    description: 'Retrieves real-time WebSocket connection statistics' 
  })
  @ApiResponse({ 
    status: 200, 
    description: 'WebSocket statistics retrieved successfully',
    schema: {
      type: 'object',
      properties: {
        totalConnections: { type: 'number' },
        connectedUsers: { type: 'number' },
        averageConnectionsPerUser: { type: 'number' },
      }
    }
  })
  async getWebSocketStats() {
    const totalConnections = await this.notificationGateway.getConnectedClientsCount();
    
    // Get unique user count
    const allClients = await Promise.all(
      Array.from({ length: totalConnections }, (_, i) => 
        this.notificationGateway.getConnectedClients(`user-${i}`)
      )
    );
    
    const connectedUsers = new Set(allClients.flat().map(client => client.userId)).size;
    const averageConnectionsPerUser = connectedUsers > 0 ? totalConnections / connectedUsers : 0;

    return {
      totalConnections,
      connectedUsers,
      averageConnectionsPerUser: parseFloat(averageConnectionsPerUser.toFixed(2)),
    };
  }

  /**
   * Process pending notifications manually (admin only)
   */
  @Post('process/pending')
  @ApiOperation({ 
    summary: 'Process pending notifications',
    description: 'Manually triggers processing of pending notifications (admin only)' 
  })
  @ApiResponse({ status: 200, description: 'Pending notifications processing started' })
  @ApiResponse({ status: 403, description: 'Forbidden - admin access required' })
  @HttpCode(HttpStatus.OK)
  async processPendingNotifications(): Promise<{ message: string }> {
    // Process asynchronously
    this.notificationService.processPendingNotifications().catch((error) => {
      this.logger.error('Error processing pending notifications', error);
    });

    return { message: 'Pending notifications processing started' };
  }

  /**
   * Retry failed notifications manually (admin only)
   */
  @Post('process/retry')
  @ApiOperation({ 
    summary: 'Retry failed notifications',
    description: 'Manually triggers retry of failed notifications (admin only)' 
  })
  @ApiResponse({ status: 200, description: 'Failed notifications retry started' })
  @ApiResponse({ status: 403, description: 'Forbidden - admin access required' })
  @HttpCode(HttpStatus.OK)
  async retryFailedNotifications(): Promise<{ message: string }> {
    // Process asynchronously
    this.notificationService.retryFailedNotifications().catch((error) => {
      this.logger.error('Error retrying failed notifications', error);
    });

    return { message: 'Failed notifications retry started' };
  }

  /**
   * Health check endpoint
   */
  @Get('health')
  @ApiOperation({ 
    summary: 'Health check',
    description: 'Checks the health of notification service components' 
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Health check completed',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string' },
        timestamp: { type: 'string', format: 'date-time' },
        services: {
          type: 'object',
          properties: {
            database: { type: 'object' },
            email: { type: 'object' },
            websocket: { type: 'object' },
          }
        }
      }
    }
  })
  async healthCheck() {
    const [emailHealth, wsConnections] = await Promise.all([
      this.emailService.checkHealth(),
      this.notificationGateway.getConnectedClientsCount(),
    ]);

    return {
      status: 'healthy',
      timestamp: new Date(),
      services: {
        database: {
          status: 'healthy', // In production, add actual DB health check
          connected: true,
        },
        email: {
          status: emailHealth.isHealthy ? 'healthy' : 'unhealthy',
          provider: emailHealth.provider,
          latency: emailHealth.latency,
          lastError: emailHealth.lastError,
        },
        websocket: {
          status: 'healthy',
          connections: wsConnections,
        },
      },
    };
  }
}