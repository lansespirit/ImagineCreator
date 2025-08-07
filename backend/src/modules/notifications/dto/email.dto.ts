/**
 * @fileoverview Email Service DTOs for Type-Safe Email Operations
 * 
 * Provides comprehensive DTOs for email sending, template management,
 * and delivery tracking with strict validation.
 */

import {
  IsEmail,
  IsString,
  IsOptional,
  IsObject,
  IsEnum,
  IsArray,
  IsBoolean,
  Length,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Email priority levels for queue management
 */
export enum EmailPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

/**
 * Email template types
 */
export enum EmailTemplateType {
  WELCOME = 'welcome',
  PASSWORD_RESET = 'password-reset',
  EMAIL_VERIFICATION = 'email-verification',
  GENERATION_COMPLETE = 'generation-complete',
  GENERATION_FAILED = 'generation-failed',
  SUBSCRIPTION_CONFIRMATION = 'subscription-confirmation',
  BILLING_RECEIPT = 'billing-receipt',
  SECURITY_ALERT = 'security-alert',
  PRODUCT_UPDATE = 'product-update',
  WEEKLY_DIGEST = 'weekly-digest',
}

/**
 * DTO for sending individual emails
 */
export class SendEmailDto {
  @ApiProperty({
    description: 'Recipient email address',
    example: 'user@example.com',
  })
  @IsEmail()
  to!: string;

  @ApiProperty({
    description: 'Email subject line',
    example: 'Welcome to ImagineCreator!',
    maxLength: 200,
  })
  @IsString()
  @Length(1, 200)
  subject!: string;

  @ApiPropertyOptional({
    description: 'Email template ID to use',
    example: 'welcome',
  })
  @IsOptional()
  @IsString()
  @Length(1, 100)
  template?: string;

  @ApiPropertyOptional({
    description: 'Template variables for dynamic content',
    example: {
      firstName: 'John',
      verificationUrl: 'https://app.imaginecreator.com/verify?token=xyz',
    },
  })
  @IsOptional()
  @IsObject()
  variables?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Raw HTML content (if not using template)',
  })
  @IsOptional()
  @IsString()
  htmlContent?: string;

  @ApiPropertyOptional({
    description: 'Plain text content (fallback)',
  })
  @IsOptional()
  @IsString()
  textContent?: string;

  @ApiPropertyOptional({
    description: 'Email priority level',
    enum: EmailPriority,
    default: EmailPriority.MEDIUM,
  })
  @IsOptional()
  @IsEnum(EmailPriority)
  priority?: EmailPriority;

  @ApiPropertyOptional({
    description: 'Email attachments',
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => EmailAttachmentDto)
  attachments?: EmailAttachmentDto[];

  @ApiPropertyOptional({
    description: 'Custom headers for email',
    example: {
      'X-Campaign-ID': 'welcome-series-1',
      'X-User-Segment': 'new-users',
    },
  })
  @IsOptional()
  @IsObject()
  headers?: Record<string, string>;

  @ApiPropertyOptional({
    description: 'Tracking options for analytics',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => EmailTrackingDto)
  tracking?: EmailTrackingDto;
}

/**
 * Email attachment configuration
 */
export class EmailAttachmentDto {
  @ApiProperty({
    description: 'Attachment filename',
    example: 'receipt.pdf',
  })
  @IsString()
  filename!: string;

  @ApiProperty({
    description: 'File content (base64 encoded or Buffer)',
  })
  @IsString()
  content!: string | Buffer;

  @ApiProperty({
    description: 'MIME content type',
    example: 'application/pdf',
  })
  @IsString()
  contentType!: string;

  @ApiPropertyOptional({
    description: 'Content disposition',
    example: 'attachment',
    enum: ['attachment', 'inline'],
  })
  @IsOptional()
  @IsString()
  disposition?: 'attachment' | 'inline';

  @ApiPropertyOptional({
    description: 'Content ID for inline attachments',
    example: 'logo',
  })
  @IsOptional()
  @IsString()
  cid?: string;
}

/**
 * Email tracking configuration
 */
export class EmailTrackingDto {
  @ApiPropertyOptional({
    description: 'Track email opens',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  trackOpens?: boolean;

  @ApiPropertyOptional({
    description: 'Track link clicks',
    default: true,
  })
  @IsOptional()
  @IsBoolean()
  trackClicks?: boolean;

  @ApiPropertyOptional({
    description: 'Campaign identifier for analytics',
    example: 'welcome-series',
  })
  @IsOptional()
  @IsString()
  campaignId?: string;

  @ApiPropertyOptional({
    description: 'Additional tracking metadata',
  })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, any>;
}

/**
 * DTO for bulk email sending
 */
export class SendBulkEmailDto {
  @ApiProperty({
    description: 'Array of recipient email addresses',
    example: ['user1@example.com', 'user2@example.com'],
  })
  @IsArray()
  @IsEmail({}, { each: true })
  recipients!: string[];

  @ApiProperty({
    description: 'Email template configuration',
  })
  @ValidateNested()
  @Type(() => EmailTemplateDto)
  template!: EmailTemplateDto;

  @ApiPropertyOptional({
    description: 'Priority level for bulk email',
    enum: EmailPriority,
    default: EmailPriority.LOW,
  })
  @IsOptional()
  @IsEnum(EmailPriority)
  priority?: EmailPriority;

  @ApiPropertyOptional({
    description: 'Batch size for sending (to avoid rate limits)',
    example: 100,
  })
  @IsOptional()
  batchSize?: number;
}

/**
 * Email template configuration
 */
export class EmailTemplateDto {
  @ApiProperty({
    description: 'Template ID or name',
    example: 'welcome',
  })
  @IsString()
  templateId!: string;

  @ApiProperty({
    description: 'Email subject line (can include variables)',
    example: 'Welcome {{firstName}} to ImagineCreator!',
  })
  @IsString()
  @Length(1, 200)
  subject!: string;

  @ApiPropertyOptional({
    description: 'Global variables applied to all recipients',
    example: {
      companyName: 'ImagineCreator',
      supportEmail: 'support@imaginecreator.com',
    },
  })
  @IsOptional()
  @IsObject()
  globalVariables?: Record<string, any>;

  @ApiPropertyOptional({
    description: 'Per-recipient personalization data',
    example: {
      'user1@example.com': { firstName: 'John', lastName: 'Doe' },
      'user2@example.com': { firstName: 'Jane', lastName: 'Smith' },
    },
  })
  @IsOptional()
  @IsObject()
  personalization?: Record<string, Record<string, any>>;
}

/**
 * Response DTO for email send operations
 */
export class EmailSendResponseDto {
  @ApiProperty({
    description: 'Whether the email was successfully queued/sent',
    example: true,
  })
  success!: boolean;

  @ApiPropertyOptional({
    description: 'Unique message ID from email provider',
    example: '<20230802120000.1234567890@smtp.gmail.com>',
  })
  messageId?: string;

  @ApiPropertyOptional({
    description: 'Accepted recipient addresses',
    example: ['user@example.com'],
  })
  accepted?: string[];

  @ApiPropertyOptional({
    description: 'Rejected recipient addresses',
    example: [],
  })
  rejected?: string[];

  @ApiPropertyOptional({
    description: 'Error message if sending failed',
  })
  error?: string;

  @ApiPropertyOptional({
    description: 'Additional response metadata',
  })
  metadata?: Record<string, any>;
}

/**
 * DTO for email delivery status updates
 */
export class EmailDeliveryStatusDto {
  @ApiProperty({
    description: 'Message ID from original send',
  })
  @IsString()
  messageId!: string;

  @ApiProperty({
    description: 'Delivery status',
    enum: ['delivered', 'bounced', 'complained', 'rejected'],
  })
  @IsString()
  status!: 'delivered' | 'bounced' | 'complained' | 'rejected';

  @ApiPropertyOptional({
    description: 'Timestamp of status update',
  })
  @IsOptional()
  timestamp?: Date;

  @ApiPropertyOptional({
    description: 'Additional details about delivery status',
  })
  @IsOptional()
  @IsObject()
  details?: Record<string, any>;
}

/**
 * DTO for email template validation
 */
export class ValidateEmailTemplateDto {
  @ApiProperty({
    description: 'Template HTML content',
  })
  @IsString()
  htmlContent!: string;

  @ApiPropertyOptional({
    description: 'Template text content',
  })
  @IsOptional()
  @IsString()
  textContent?: string;

  @ApiPropertyOptional({
    description: 'Sample variables for validation',
    example: {
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
    },
  })
  @IsOptional()
  @IsObject()
  sampleVariables?: Record<string, any>;
}

/**
 * Response DTO for template validation
 */
export class TemplateValidationResponseDto {
  @ApiProperty({
    description: 'Whether the template is valid',
  })
  isValid!: boolean;

  @ApiPropertyOptional({
    description: 'Validation errors found',
  })
  errors?: string[];

  @ApiPropertyOptional({
    description: 'Warnings about template issues',
  })
  warnings?: string[];

  @ApiPropertyOptional({
    description: 'Rendered template preview (if valid)',
  })
  preview?: {
    html: string;
    text?: string;
  };
}