/**
 * @fileoverview Email Service with SMTP Integration
 * 
 * Comprehensive email service with nodemailer integration, template rendering,
 * retry logic, and delivery status tracking. Supports both individual and
 * bulk email sending with rate limiting and error handling.
 */

import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { Transporter } from 'nodemailer';
import * as SMTPTransport from 'nodemailer/lib/smtp-transport';

import {
  IEmailService,
  EmailOptions,
  EmailResult,
  BulkEmailOptions,
  EmailTemplate,
  TemplateRenderContext,
  RenderedTemplate,
  TemplateValidationResult,
  EmailHealthStatus,
} from '../interfaces/email.interface';

import { EmailPriority } from '../dto/email.dto';
import { TemplateService } from './template.service';

@Injectable()
export class EmailService implements IEmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: Transporter<SMTPTransport.SentMessageInfo>;
  private readonly fromAddress: string;
  private readonly fromName: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly templateService: TemplateService,
  ) {
    this.fromAddress = this.configService.get<string>('EMAIL_FROM_ADDRESS', 'noreply@imaginecreator.com');
    this.fromName = this.configService.get<string>('EMAIL_FROM_NAME', 'ImagineCreator');
    this.initializeTransporter();
  }

  /**
   * Initialize nodemailer transporter with SMTP configuration
   */
  private initializeTransporter(): void {
    const smtpConfig = {
      host: this.configService.get<string>('SMTP_HOST', 'localhost'),
      port: this.configService.get<number>('SMTP_PORT', 587),
      secure: this.configService.get<boolean>('SMTP_SECURE', false),
      auth: {
        user: this.configService.get<string>('SMTP_USER'),
        pass: this.configService.get<string>('SMTP_PASS'),
      },
      pool: true,
      maxConnections: this.configService.get<number>('SMTP_MAX_CONNECTIONS', 5),
      maxMessages: this.configService.get<number>('SMTP_MAX_MESSAGES', 100),
      rateLimit: this.configService.get<number>('SMTP_RATE_LIMIT', 14), // emails per second
    };

    this.transporter = nodemailer.createTransport(smtpConfig);

    // Verify connection configuration
    this.transporter.verify((error, success) => {
      if (error) {
        this.logger.error('SMTP connection verification failed', error);
      } else {
        this.logger.log('SMTP server connection verified successfully');
      }
    });
  }

  /**
   * Send a single email with template support
   */
  async sendEmail(options: EmailOptions): Promise<EmailResult> {
    try {
      this.logger.debug(`Sending email to ${options.to}`, {
        subject: options.subject,
        template: options.template,
        priority: options.priority,
      });

      // Prepare email content
      let htmlContent = options.htmlContent;
      let textContent = options.textContent;
      let subject = options.subject;

      // Render template if specified
      if (options.template && options.variables) {
        try {
          const rendered = await this.templateService.renderTemplate(options.template, options.variables);
          htmlContent = rendered.html;
          textContent = rendered.text;
          subject = rendered.subject || subject;
        } catch (templateError) {
          this.logger.warn(`Template rendering failed for ${options.template}`, templateError);
          // Fall back to provided content
        }
      }

      // Prepare mail options
      const mailOptions = {
        from: {
          name: this.fromName,
          address: this.fromAddress,
        },
        to: options.to,
        subject,
        html: htmlContent,
        text: textContent,
        attachments: options.attachments?.map((attachment) => ({
          filename: attachment.filename,
          content: attachment.content,
          contentType: attachment.contentType,
          disposition: attachment.disposition,
          cid: attachment.cid,
        })),
        headers: {
          ...options.headers,
          'X-Priority': this.getPriorityHeader(options.priority),
          'X-Service': 'notification-service',
          'X-Timestamp': new Date().toISOString(),
        } as Record<string, string>,
      };

      // Add tracking headers if configured
      if (options.tracking) {
        const headers = mailOptions.headers as Record<string, string>;
        if (options.tracking.campaignId) {
          headers['X-Campaign-ID'] = options.tracking.campaignId;
        }
        if (options.tracking.metadata) {
          headers['X-Tracking-Data'] = JSON.stringify(options.tracking.metadata);
        }
      }

      // Send email
      const info = await this.transporter.sendMail(mailOptions);

      this.logger.log(`Email sent successfully to ${options.to}`, {
        messageId: info.messageId,
        accepted: info.accepted,
        rejected: info.rejected,
      });

      return {
        success: true,
        messageId: info.messageId,
        accepted: info.accepted,
        rejected: info.rejected,
        metadata: {
          provider: 'smtp',
          timestamp: new Date().toISOString(),
        },
      };
    } catch (error) {
      this.logger.error(`Failed to send email to ${options.to}`, error);

      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        metadata: {
          provider: 'smtp',
          timestamp: new Date().toISOString(),
          errorCode: error instanceof Error ? error.name : 'UnknownError',
        },
      };
    }
  }

  /**
   * Send bulk emails with personalization and rate limiting
   */
  async sendBulkEmail(options: BulkEmailOptions): Promise<EmailResult[]> {
    this.logger.log(`Sending bulk email to ${options.recipients.length} recipients`, {
      templateId: options.templateId,
      batchSize: options.batchSize,
    });

    const batchSize = options.batchSize || 50;
    const results: EmailResult[] = [];

    // Process recipients in batches to avoid overwhelming the SMTP server
    for (let i = 0; i < options.recipients.length; i += batchSize) {
      const batch = options.recipients.slice(i, i + batchSize);
      
      this.logger.debug(`Processing batch ${Math.floor(i / batchSize) + 1} of ${Math.ceil(options.recipients.length / batchSize)}`);

      // Send emails in parallel within each batch
      const batchPromises = batch.map(async (recipient) => {
        // Merge global variables with personalization
        const variables = {
          ...options.globalVariables,
          ...options.personalization?.[recipient],
          recipientEmail: recipient,
        };

        // Render subject with variables
        const subject = this.renderStringTemplate(options.subject, variables);

        return this.sendEmail({
          to: recipient,
          subject,
          template: options.templateId,
          variables,
          priority: options.priority || EmailPriority.LOW,
          tracking: {
            campaignId: `bulk-${options.templateId}`,
            metadata: {
              batchId: Math.floor(i / batchSize) + 1,
              recipient,
            },
          },
        });
      });

      const batchResults = await Promise.allSettled(batchPromises);
      
      // Process results and handle failures
      batchResults.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          results.push(result.value);
        } else {
          const recipient = batch[index];
          this.logger.error(`Failed to send email to ${recipient}`, result.reason);
          results.push({
            success: false,
            error: result.reason instanceof Error ? result.reason.message : 'Unknown error',
            metadata: {
              recipient,
              batchId: Math.floor(i / batchSize) + 1,
            },
          });
        }
      });

      // Rate limiting between batches
      if (i + batchSize < options.recipients.length) {
        await new Promise((resolve) => setTimeout(resolve, 1000)); // 1 second delay between batches
      }
    }

    const successCount = results.filter((r) => r.success).length;
    const failureCount = results.length - successCount;

    this.logger.log(`Bulk email completed: ${successCount} sent, ${failureCount} failed`);

    return results;
  }

  /**
   * Validate email template syntax and variables
   */
  async validateTemplate(
    htmlContent: string,
    textContent?: string,
    sampleVariables?: Record<string, any>,
  ): Promise<TemplateValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];
    let preview: RenderedTemplate | undefined;

    try {
      // Basic HTML validation
      if (!htmlContent || htmlContent.trim().length === 0) {
        errors.push('HTML content cannot be empty');
      }

      // Check for required elements
      if (htmlContent && !htmlContent.includes('<html>')) {
        warnings.push('Template should include <html> tag for proper rendering');
      }

      if (htmlContent && !htmlContent.includes('<body>')) {
        warnings.push('Template should include <body> tag');
      }

      // Variable validation
      const htmlVariables = this.extractTemplateVariables(htmlContent);
      const textVariables = textContent ? this.extractTemplateVariables(textContent) : [];
      const allVariables = [...new Set([...htmlVariables, ...textVariables])];

      if (sampleVariables) {
        const providedVariables = Object.keys(sampleVariables);
        const missingVariables = allVariables.filter((v) => !providedVariables.includes(v));
        const unusedVariables = providedVariables.filter((v) => !allVariables.includes(v));

        if (missingVariables.length > 0) {
          warnings.push(`Missing sample variables: ${missingVariables.join(', ')}`);
        }

        if (unusedVariables.length > 0) {
          warnings.push(`Unused variables: ${unusedVariables.join(', ')}`);
        }

        // Generate preview if no critical errors
        if (errors.length === 0) {
          try {
            preview = {
              html: this.renderStringTemplate(htmlContent, sampleVariables),
              text: textContent ? this.renderStringTemplate(textContent, sampleVariables) : undefined,
              subject: 'Preview Subject',
            };
          } catch (renderError) {
            errors.push(`Template rendering failed: ${renderError instanceof Error ? renderError.message : 'Unknown error'}`);
          }
        }
      }

      return {
        isValid: errors.length === 0,
        errors,
        warnings,
        preview,
      };
    } catch (error) {
      return {
        isValid: false,
        errors: [`Validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`],
        warnings,
      };
    }
  }

  /**
   * Render template with variables (delegates to template service)
   */
  async renderTemplate(templateId: string, variables: Record<string, any>): Promise<RenderedTemplate> {
    return this.templateService.renderTemplate(templateId, variables);
  }

  /**
   * Check email service health
   */
  async checkHealth(): Promise<EmailHealthStatus> {
    const startTime = Date.now();

    try {
      // Verify SMTP connection
      await this.transporter.verify();
      const latency = Date.now() - startTime;

      return {
        isHealthy: true,
        provider: 'smtp',
        latency,
        timestamp: new Date(),
      };
    } catch (error) {
      return {
        isHealthy: false,
        provider: 'smtp',
        lastError: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date(),
      };
    }
  }

  /**
   * Convert email priority to SMTP priority header
   */
  private getPriorityHeader(priority?: EmailPriority): string {
    switch (priority) {
      case EmailPriority.URGENT:
        return '1'; // High
      case EmailPriority.HIGH:
        return '2'; // High
      case EmailPriority.MEDIUM:
        return '3'; // Normal
      case EmailPriority.LOW:
        return '4'; // Low
      default:
        return '3'; // Normal
    }
  }

  /**
   * Extract template variables from content
   */
  private extractTemplateVariables(content: string): string[] {
    const variableRegex = /{{\\s*([a-zA-Z_][a-zA-Z0-9_.]*)\\s*}}/g;
    const variables: string[] = [];
    let match;

    while ((match = variableRegex.exec(content)) !== null) {
      variables.push(match[1]);
    }

    return [...new Set(variables)]; // Remove duplicates
  }

  /**
   * Simple template rendering for strings (fallback)
   */
  private renderStringTemplate(template: string, variables: Record<string, any>): string {
    let rendered = template;

    Object.entries(variables).forEach(([key, value]) => {
      const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
      rendered = rendered.replace(regex, String(value || ''));
    });

    return rendered;
  }

  /**
   * Utility method to add delay between operations
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}