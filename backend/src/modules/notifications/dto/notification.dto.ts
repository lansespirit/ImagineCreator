/**
 * @fileoverview Notification DTOs for Request/Response Validation
 * 
 * Provides type-safe DTOs for notification API operations with comprehensive validation
 * using class-validator decorators following NestJS v11 best practices.
 */

import {
  IsUUID,
  IsEnum,
  IsString,
  IsOptional,
  IsObject,
  IsDateString,
  IsInt,
  Min,
  Max,
  Length,
  ValidateNested,
  IsArray,
  IsEmail,
  IsPhoneNumber,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

import {
  NotificationChannel,
  NotificationPriority,
  NotificationStatus,
  DeliveryStatus,
  NotificationType,
} from '../../../common';

/**
 * Base DTO for creating notifications
 */
export class CreateNotificationDto {
  @ApiProperty({
    description: 'User ID to send notification to',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsUUID('4')
  userId!: string;

  @ApiProperty({
    description: 'Type of notification',
    enum: NotificationType,
    example: NotificationType.GENERATION_COMPLETE,
  })
  @IsEnum(NotificationType)
  notificationType!: NotificationType;

  @ApiProperty({
    description: 'Delivery channel for notification',
    enum: NotificationChannel,
    example: NotificationChannel.EMAIL,
  })
  @IsEnum(NotificationChannel)
  channel!: NotificationChannel;

  @ApiProperty({
    description: 'Notification title',
    example: 'Image Generation Complete',
    maxLength: 200,
  })
  @IsString()
  @Length(1, 200)
  title!: string;

  @ApiProperty({
    description: 'Notification message content',
    example: 'Your image generation task has been completed successfully.',
  })
  @IsString()
  @Length(1, 2000)
  message!: string;

  @ApiPropertyOptional({
    description: 'Notification priority level',
    enum: NotificationPriority,
    default: NotificationPriority.MEDIUM,
  })
  @IsOptional()
  @IsEnum(NotificationPriority)
  priority?: NotificationPriority;

  @ApiPropertyOptional({
    description: 'Template ID for formatted notifications',
    example: 'generation-complete-email',
  })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  templateId?: string;

  @ApiPropertyOptional({
    description: 'Variables for template rendering',
    example: { userName: 'John Doe', taskId: 'task-123' },
  })
  @IsOptional()
  @IsObject()
  templateVariables?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Scheduled delivery time (ISO 8601)',
    example: '2024-08-02T10:00:00Z',
  })
  @IsOptional()
  @IsDateString()
  scheduledAt?: string;

  @ApiPropertyOptional({
    description: 'Notification expiration time (ISO 8601)',
    example: '2024-08-09T10:00:00Z',
  })
  @IsOptional()
  @IsDateString()
  expiresAt?: string;

  @ApiPropertyOptional({
    description: 'Maximum retry attempts',
    example: 3,
    minimum: 0,
    maximum: 10,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10)
  maxRetries?: number;

  @ApiPropertyOptional({
    description: 'Channel-specific configuration',
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ChannelConfigDto)
  channelConfig?: ChannelConfigDto;

  @ApiProperty({
    description: 'Source service generating the notification',
    example: 'generation-service',
  })
  @IsString()
  @Length(1, 100)
  sourceService!: string;

  @ApiProperty({
    description: 'Event that triggered the notification',
    example: 'image_generation_completed',
  })
  @IsString()
  @Length(1, 100)
  triggerEvent!: string;
}

/**
 * Channel-specific configuration DTO
 */
export class ChannelConfigDto {
  @ApiPropertyOptional({
    description: 'Email-specific configuration',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => EmailConfigDto)
  email?: EmailConfigDto;

  @ApiPropertyOptional({
    description: 'SMS-specific configuration',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => SmsConfigDto)
  sms?: SmsConfigDto;

  @ApiPropertyOptional({
    description: 'Push notification configuration',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => PushConfigDto)
  push?: PushConfigDto;

  @ApiPropertyOptional({
    description: 'In-app notification configuration',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => InAppConfigDto)
  inApp?: InAppConfigDto;
}

export class EmailConfigDto {
  @ApiProperty({
    description: 'Recipient email address',
    example: 'user@example.com',
  })
  @IsEmail()
  to!: string;

  @ApiPropertyOptional({
    description: 'Email subject line',
    example: 'Your Image Generation is Complete',
  })
  @IsOptional()
  @IsString()
  @Length(1, 200)
  subject?: string;
}

export class SmsConfigDto {
  @ApiProperty({
    description: 'Recipient phone number',
    example: '+1234567890',
  })
  @IsPhoneNumber()
  phoneNumber!: string;
}

export class PushConfigDto {
  @ApiProperty({
    description: 'Device tokens for push notifications',
    example: ['token1', 'token2'],
  })
  @IsArray()
  @IsString({ each: true })
  deviceTokens!: string[];
}

export class InAppConfigDto {
  @ApiPropertyOptional({
    description: 'Whether notification should persist in app',
    example: true,
  })
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  persistent?: boolean;
}

/**
 * DTO for updating notification status
 */
export class UpdateNotificationStatusDto {
  @ApiProperty({
    description: 'Updated notification status',
    enum: NotificationStatus,
    example: NotificationStatus.SENT,
  })
  @IsEnum(NotificationStatus)
  status!: NotificationStatus;

  @ApiPropertyOptional({
    description: 'Updated delivery status',
    enum: DeliveryStatus,
    example: DeliveryStatus.DELIVERED,
  })
  @IsOptional()
  @IsEnum(DeliveryStatus)
  deliveryStatus?: DeliveryStatus;
}

/**
 * DTO for notification template without userId (for bulk operations)
 */
export class CreateNotificationTemplateDto {
  @ApiProperty({
    description: 'Type of notification',
    enum: NotificationType,
    example: NotificationType.GENERATION_COMPLETE,
  })
  @IsEnum(NotificationType)
  notificationType!: NotificationType;

  @ApiProperty({
    description: 'Delivery channel for notification',
    enum: NotificationChannel,
    example: NotificationChannel.EMAIL,
  })
  @IsEnum(NotificationChannel)
  channel!: NotificationChannel;

  @ApiProperty({
    description: 'Notification title',
    example: 'Image Generation Complete',
    maxLength: 200,
  })
  @IsString()
  @Length(1, 200)
  title!: string;

  @ApiProperty({
    description: 'Notification message content',
    example: 'Your image generation task has been completed successfully.',
  })
  @IsString()
  @Length(1, 2000)
  message!: string;

  @ApiPropertyOptional({
    description: 'Notification priority level',
    enum: NotificationPriority,
    default: NotificationPriority.MEDIUM,
  })
  @IsOptional()
  @IsEnum(NotificationPriority)
  priority?: NotificationPriority;

  @ApiPropertyOptional({
    description: 'Template ID for formatted notifications',
    example: 'generation-complete-email',
  })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  templateId?: string;

  @ApiPropertyOptional({
    description: 'Variables for template rendering',
    example: { userName: 'John Doe', taskId: 'task-123' },
  })
  @IsOptional()
  @IsObject()
  templateVariables?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Scheduled delivery time (ISO 8601)',
    example: '2024-08-02T10:00:00Z',
  })
  @IsOptional()
  @IsDateString()
  scheduledAt?: string;

  @ApiPropertyOptional({
    description: 'Notification expiration time (ISO 8601)',
    example: '2024-08-09T10:00:00Z',
  })
  @IsOptional()
  @IsDateString()
  expiresAt?: string;

  @ApiPropertyOptional({
    description: 'Maximum retry attempts',
    example: 3,
    minimum: 0,
    maximum: 10,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(10)
  maxRetries?: number;

  @ApiPropertyOptional({
    description: 'Channel-specific configuration',
  })
  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => ChannelConfigDto)
  channelConfig?: ChannelConfigDto;

  @ApiProperty({
    description: 'Source service generating the notification',
    example: 'generation-service',
  })
  @IsString()
  @Length(1, 100)
  sourceService!: string;

  @ApiProperty({
    description: 'Event that triggered the notification',
    example: 'image_generation_completed',
  })
  @IsString()
  @Length(1, 100)
  triggerEvent!: string;
}

/**
 * DTO for bulk notification creation
 */
export class CreateBulkNotificationDto {
  @ApiProperty({
    description: 'Array of user IDs to send notifications to',
    example: ['123e4567-e89b-12d3-a456-426614174000'],
  })
  @IsArray()
  @IsUUID('4', { each: true })
  userIds!: string[];

  @ApiProperty({
    description: 'Notification template to use',
  })
  @ValidateNested()
  @Type(() => CreateNotificationTemplateDto)
  notification!: CreateNotificationTemplateDto;
}

/**
 * Response DTO for notification queries
 */
export class NotificationResponseDto {
  @ApiProperty({
    description: 'Notification ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id!: string;

  @ApiProperty({
    description: 'User ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  userId!: string;

  @ApiProperty({
    description: 'Notification type',
    enum: NotificationType,
  })
  notificationType!: NotificationType;

  @ApiProperty({
    description: 'Delivery channel',
    enum: NotificationChannel,
  })
  channel!: NotificationChannel;

  @ApiProperty({
    description: 'Notification priority',
    enum: NotificationPriority,
  })
  priority!: NotificationPriority;

  @ApiProperty({
    description: 'Current status',
    enum: NotificationStatus,
  })
  status!: NotificationStatus;

  @ApiProperty({
    description: 'Delivery status',
    enum: DeliveryStatus,
  })
  deliveryStatus!: DeliveryStatus;

  @ApiProperty({
    description: 'Notification title',
  })
  title!: string;

  @ApiProperty({
    description: 'Notification message',
  })
  message!: string;

  @ApiPropertyOptional({
    description: 'Template ID used',
  })
  templateId?: string;

  @ApiPropertyOptional({
    description: 'Scheduled delivery time',
  })
  scheduledAt?: Date;

  @ApiPropertyOptional({
    description: 'Delivered timestamp',
  })
  deliveredAt?: Date;

  @ApiPropertyOptional({
    description: 'Expiration timestamp',
  })
  expiresAt?: Date;

  @ApiProperty({
    description: 'Retry count',
  })
  retryCount!: number;

  @ApiProperty({
    description: 'Maximum retries allowed',
  })
  maxRetries!: number;

  @ApiPropertyOptional({
    description: 'Last error information',
  })
  lastError?: {
    code: string;
    message: string;
    timestamp: Date;
    retryable: boolean;
  };

  @ApiProperty({
    description: 'Source service',
  })
  sourceService!: string;

  @ApiProperty({
    description: 'Trigger event',
  })
  triggerEvent!: string;

  @ApiPropertyOptional({
    description: 'Read timestamp',
  })
  readAt?: Date;

  @ApiPropertyOptional({
    description: 'Clicked timestamp',
  })
  clickedAt?: Date;

  @ApiProperty({
    description: 'Creation timestamp',
  })
  createdAt!: Date;

  @ApiProperty({
    description: 'Last update timestamp',
  })
  updatedAt!: Date;
}

/**
 * Query parameters for filtering notifications
 */
export class NotificationQueryDto {
  @ApiPropertyOptional({
    description: 'Filter by user ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsOptional()
  @IsUUID('4')
  userId?: string;

  @ApiPropertyOptional({
    description: 'Filter by notification type',
    enum: NotificationType,
  })
  @IsOptional()
  @IsEnum(NotificationType)
  notificationType?: NotificationType;

  @ApiPropertyOptional({
    description: 'Filter by channel',
    enum: NotificationChannel,
  })
  @IsOptional()
  @IsEnum(NotificationChannel)
  channel?: NotificationChannel;

  @ApiPropertyOptional({
    description: 'Filter by status',
    enum: NotificationStatus,
  })
  @IsOptional()
  @IsEnum(NotificationStatus)
  status?: NotificationStatus;

  @ApiPropertyOptional({
    description: 'Filter by delivery status',
    enum: DeliveryStatus,
  })
  @IsOptional()
  @IsEnum(DeliveryStatus)
  deliveryStatus?: DeliveryStatus;

  @ApiPropertyOptional({
    description: 'Page number for pagination',
    example: 1,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({
    description: 'Number of items per page',
    example: 20,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiPropertyOptional({
    description: 'Include read notifications in results',
    example: true,
  })
  @IsOptional()
  @Type(() => Boolean)
  includeRead?: boolean;
}