/**
 * @fileoverview Email Service Interfaces
 * 
 * Defines contracts for email service operations, provider integrations,
 * and template management with comprehensive type safety.
 */

import * as nodemailer from 'nodemailer';
import { EmailPriority, EmailTemplateType } from '../dto/email.dto';

/**
 * Core email sending options
 */
export interface EmailOptions {
  to: string;
  subject: string;
  template?: string;
  variables?: Record<string, any>;
  htmlContent?: string;
  textContent?: string;
  priority?: EmailPriority;
  attachments?: EmailAttachment[];
  headers?: Record<string, string>;
  tracking?: EmailTrackingOptions;
}

/**
 * Email attachment interface
 */
export interface EmailAttachment {
  filename: string;
  content: string | Buffer;
  contentType: string;
  disposition?: 'attachment' | 'inline';
  cid?: string;
}

/**
 * Email tracking configuration
 */
export interface EmailTrackingOptions {
  trackOpens?: boolean;
  trackClicks?: boolean;
  campaignId?: string;
  metadata?: Record<string, any>;
}

/**
 * Email send result interface
 */
export interface EmailResult {
  success: boolean;
  messageId?: string;
  accepted?: any[];
  rejected?: any[];
  error?: string;
  metadata?: Record<string, any>;
}

/**
 * Bulk email options
 */
export interface BulkEmailOptions {
  recipients: string[];
  templateId: string;
  subject: string;
  globalVariables?: Record<string, any>;
  personalization?: Record<string, Record<string, any>>;
  priority?: EmailPriority;
  batchSize?: number;
}

/**
 * Email template interface
 */
export interface EmailTemplate {
  id: string;
  name: string;
  type: EmailTemplateType;
  subject: string;
  htmlContent: string;
  textContent?: string;
  variables: string[];
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Template rendering context
 */
export interface TemplateRenderContext {
  variables: Record<string, any>;
  helpers?: Record<string, (...args: any[]) => any>;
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
 * Email provider configuration
 */
export interface EmailProviderConfig {
  type: 'smtp' | 'ses' | 'sendgrid' | 'mailgun';
  host?: string;
  port?: number;
  secure?: boolean;
  auth?: {
    user: string;
    pass: string;
  };
  apiKey?: string;
  region?: string;
  domain?: string;
}

/**
 * Email service interface
 */
export interface IEmailService {
  /**
   * Send a single email
   */
  sendEmail(options: EmailOptions): Promise<EmailResult>;

  /**
   * Send bulk emails with optional personalization
   */
  sendBulkEmail(options: BulkEmailOptions): Promise<EmailResult[]>;

  /**
   * Validate email template
   */
  validateTemplate(
    htmlContent: string,
    textContent?: string,
    sampleVariables?: Record<string, any>,
  ): Promise<TemplateValidationResult>;

  /**
   * Render template with variables
   */
  renderTemplate(
    templateId: string,
    variables: Record<string, any>,
  ): Promise<RenderedTemplate>;

  /**
   * Check email service health
   */
  checkHealth(): Promise<EmailHealthStatus>;
}

/**
 * Template validation result
 */
export interface TemplateValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
  preview?: RenderedTemplate;
}

/**
 * Email service health status
 */
export interface EmailHealthStatus {
  isHealthy: boolean;
  provider: string;
  latency?: number;
  lastError?: string;
  timestamp: Date;
}

/**
 * Email delivery webhook payload
 */
export interface EmailDeliveryWebhook {
  messageId: string;
  event: 'delivered' | 'bounced' | 'complained' | 'rejected' | 'opened' | 'clicked';
  timestamp: Date;
  recipient: string;
  details?: Record<string, any>;
}

/**
 * Email analytics interface
 */
export interface EmailAnalytics {
  messageId: string;
  recipient: string;
  status: 'sent' | 'delivered' | 'bounced' | 'complained' | 'opened' | 'clicked';
  timestamp: Date;
  campaignId?: string;
  metadata?: Record<string, any>;
}

/**
 * Email queue job interface
 */
export interface EmailQueueJob {
  id: string;
  priority: EmailPriority;
  attempts: number;
  maxAttempts: number;
  email: EmailOptions;
  scheduledFor?: Date;
  createdAt: Date;
}

/**
 * Email retry strategy interface
 */
export interface EmailRetryStrategy {
  maxAttempts: number;
  backoffStrategy: 'fixed' | 'exponential' | 'linear';
  baseDelay: number;
  maxDelay: number;
  shouldRetry: (error: any, attempt: number) => boolean;
}

/**
 * Email rate limiting configuration
 */
export interface EmailRateLimit {
  maxPerSecond: number;
  maxPerMinute: number;
  maxPerHour: number;
  maxPerDay: number;
}

/**
 * Email service statistics
 */
export interface EmailServiceStats {
  totalSent: number;
  totalDelivered: number;
  totalBounced: number;
  totalComplaints: number;
  deliveryRate: number;
  bounceRate: number;
  complaintRate: number;
  lastUpdated: Date;
}