/**
 * @fileoverview Notification Service Interfaces
 * 
 * Core interfaces for notification management, delivery tracking,
 * and real-time communication patterns.
 */

import {
  NotificationChannel,
  NotificationPriority,
  NotificationStatus,
  DeliveryStatus,
  NotificationType,
} from '../../../common';

/**
 * Task notification payload for WebSocket events
 */
export interface TaskNotification {
  userId: string;
  taskId: string;
  taskType: 'image_generation' | 'template_processing' | 'analytics_export';
  status: 'started' | 'progress' | 'completed' | 'failed';
  progress?: number;
  result?: any;
  error?: string;
  metadata?: Record<string, any>;
}

/**
 * WebSocket notification events
 */
export enum NotificationEvent {
  TASK_STARTED = 'task.started',
  TASK_PROGRESS = 'task.progress',
  TASK_COMPLETED = 'task.completed',
  TASK_FAILED = 'task.failed',
  USER_NOTIFICATION = 'user.notification',
  SYSTEM_ANNOUNCEMENT = 'system.announcement',
}

/**
 * WebSocket client connection interface
 */
export interface NotificationClient {
  id: string;
  userId: string;
  socketId: string;
  subscriptions: string[];
  connectedAt: Date;
  lastSeen: Date;
  metadata?: Record<string, any>;
}

/**
 * Notification creation options
 */
export interface CreateNotificationOptions {
  userId: string;
  notificationType: NotificationType;
  channel: NotificationChannel;
  title: string;
  message: string;
  priority?: NotificationPriority;
  templateId?: string;
  templateVariables?: Record<string, any>;
  scheduledAt?: Date;
  expiresAt?: Date;
  maxRetries?: number;
  channelConfig?: NotificationChannelConfig;
  sourceService: string;
  triggerEvent: string;
}

/**
 * Channel-specific configuration
 */
export interface NotificationChannelConfig {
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
}

/**
 * Notification delivery result
 */
export interface NotificationDeliveryResult {
  success: boolean;
  messageId?: string;
  deliveredAt?: Date;
  error?: {
    code: string;
    message: string;
    retryable: boolean;
  };
  metadata?: Record<string, any>;
}

/**
 * Bulk notification options
 */
export interface BulkNotificationOptions {
  userIds: string[];
  notification: Omit<CreateNotificationOptions, 'userId'>;
  batchSize?: number;
}

/**
 * Notification query filters
 */
export interface NotificationQueryFilters {
  userId?: string;
  notificationType?: NotificationType;
  channel?: NotificationChannel;
  status?: NotificationStatus;
  deliveryStatus?: DeliveryStatus;
  dateFrom?: Date;
  dateTo?: Date;
  includeRead?: boolean;
}

/**
 * Paginated notification result
 */
export interface PaginatedNotifications {
  notifications: NotificationResponse[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

/**
 * Notification response interface
 */
export interface NotificationResponse {
  id: string;
  userId: string;
  notificationType: NotificationType;
  channel: NotificationChannel;
  priority: NotificationPriority;
  status: NotificationStatus;
  deliveryStatus: DeliveryStatus;
  title: string;
  message: string;
  templateId?: string;
  scheduledAt?: Date;
  deliveredAt?: Date;
  expiresAt?: Date;
  retryCount: number;
  maxRetries: number;
  lastError?: {
    code: string;
    message: string;
    timestamp: Date;
    retryable: boolean;
  };
  sourceService: string;
  triggerEvent: string;
  readAt?: Date;
  clickedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Notification service interface
 */
export interface INotificationService {
  /**
   * Create and send a notification
   */
  createNotification(options: CreateNotificationOptions): Promise<NotificationResponse>;

  /**
   * Create bulk notifications
   */
  createBulkNotifications(options: BulkNotificationOptions): Promise<NotificationResponse[]>;

  /**
   * Get notifications for a user
   */
  getUserNotifications(
    userId: string,
    filters?: NotificationQueryFilters,
    page?: number,
    limit?: number,
  ): Promise<PaginatedNotifications>;

  /**
   * Get notification by ID
   */
  getNotificationById(id: string): Promise<NotificationResponse | null>;

  /**
   * Mark notification as read
   */
  markAsRead(id: string): Promise<void>;

  /**
   * Mark notification as clicked
   */
  markAsClicked(id: string): Promise<void>;

  /**
   * Update notification status
   */
  updateNotificationStatus(
    id: string,
    status: NotificationStatus,
    deliveryStatus?: DeliveryStatus,
  ): Promise<void>;

  /**
   * Process pending notifications
   */
  processPendingNotifications(): Promise<void>;

  /**
   * Retry failed notifications
   */
  retryFailedNotifications(): Promise<void>;

  /**
   * Get notification statistics
   */
  getNotificationStats(userId?: string): Promise<NotificationStats>;
}

/**
 * Notification statistics interface
 */
export interface NotificationStats {
  total: number;
  unread: number;
  byChannel: Record<NotificationChannel, number>;
  byType: Record<NotificationType, number>;
  byStatus: Record<NotificationStatus, number>;
  deliveryRate: number;
  lastUpdated: Date;
}

/**
 * Real-time notification gateway interface
 */
export interface INotificationGateway {
  /**
   * Subscribe client to user notifications
   */
  subscribeToUser(clientId: string, userId: string): Promise<void>;

  /**
   * Unsubscribe client from user notifications
   */
  unsubscribeFromUser(clientId: string, userId: string): Promise<void>;

  /**
   * Send real-time notification to user
   */
  sendToUser(userId: string, event: string, data: any): Promise<void>;

  /**
   * Send real-time notification to multiple users
   */
  sendToUsers(userIds: string[], event: string, data: any): Promise<void>;

  /**
   * Broadcast system-wide notification
   */
  broadcast(event: string, data: any): Promise<void>;

  /**
   * Get connected clients for user
   */
  getConnectedClients(userId: string): Promise<NotificationClient[]>;

  /**
   * Get total connected clients count
   */
  getConnectedClientsCount(): Promise<number>;
}

/**
 * Kafka event interface for generation tasks
 */
export interface GenerationTaskEvent {
  taskId: string;
  userId: string;
  status: 'started' | 'progress' | 'completed' | 'failed';
  progress?: number;
  result?: {
    imageUrl: string;
    metadata: any;
  };
  error?: string;
  timestamp: Date;
}

/**
 * Template render context interface
 */
export interface TemplateRenderContext {
  variables: Record<string, any>;
  helpers?: Record<string, (...args: any[]) => any>;
}

/**
 * Template service interface for email templates
 */
export interface ITemplateService {
  /**
   * Get email template by ID
   */
  getTemplate(templateId: string): Promise<EmailTemplate | null>;

  /**
   * Render template with variables
   */
  renderTemplate(templateId: string, variables: Record<string, any>): Promise<RenderedTemplate>;

  /**
   * Validate template syntax
   */
  validateTemplate(content: string, variables?: Record<string, any>): Promise<TemplateValidationResult>;
}

/**
 * Email template interface
 */
export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  htmlContent: string;
  textContent?: string;
  variables: string[];
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Rendered template result
 */
export interface RenderedTemplate {
  html: string;
  text?: string;
  subject: string;
}

/**
 * Template validation result
 */
export interface TemplateValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Notification service health check result
 */
export interface NotificationServiceHealth {
  isHealthy: boolean;
  database: {
    connected: boolean;
    latency?: number;
  };
  email: {
    available: boolean;
    provider: string;
    latency?: number;
  };
  websocket: {
    active: boolean;
    connectedClients: number;
  };
  kafka: {
    connected: boolean;
    latency?: number;
  };
  lastCheck: Date;
}