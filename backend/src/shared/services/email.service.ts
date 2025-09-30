import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

interface EmailOptions {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  from?: string;
  replyTo?: string;
  cc?: string | string[];
  bcc?: string | string[];
}

interface EmailTemplate {
  subject: string;
  html: string;
  variables?: Record<string, any>;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly emailConfig: {
    provider: string;
    from: { name: string; address: string };
    smtp?: {
      host: string;
      port: number;
      secure: boolean;
      auth: { user: string; pass: string };
    };
  };

  constructor(private readonly configService: ConfigService) {
    this.emailConfig = {
      provider: this.configService.get('EMAIL_PROVIDER', 'smtp'),
      from: {
        name: this.configService.get('EMAIL_FROM_NAME', 'ImagineCreator'),
        address: this.configService.get('EMAIL_FROM_ADDRESS', 'noreply@imaginecreator.com'),
      },
      smtp: {
        host: this.configService.get('SMTP_HOST') || '',
        port: this.configService.get<number>('SMTP_PORT', 587)!,
        secure: this.configService.get('SMTP_SECURE') === 'true',
        auth: {
          user: this.configService.get('SMTP_USER') || '',
          pass: this.configService.get('SMTP_PASS') || '',
        },
      },
    };
  }

  /**
   * Send a single email
   */
  async sendEmail(options: EmailOptions): Promise<boolean> {
    try {
      // In development, just log the email
      if (this.configService.get('NODE_ENV') === 'development') {
        this.logger.debug('Email would be sent:', {
          to: options.to,
          subject: options.subject,
          from: options.from || this.getDefaultFrom(),
        });
        return true;
      }

      // TODO: Implement actual email sending based on provider
      switch (this.emailConfig.provider) {
        case 'smtp':
          return await this.sendViaSMTP(options);
        case 'sendgrid':
          return await this.sendViaSendGrid(options);
        case 'ses':
          return await this.sendViaSES(options);
        default:
          this.logger.warn(`Unsupported email provider: ${this.emailConfig.provider}`);
          return false;
      }
    } catch (error) {
      this.logger.error('Failed to send email:', error);
      return false;
    }
  }

  /**
   * Send email using template
   */
  async sendTemplatedEmail(
    template: EmailTemplate,
    to: string | string[],
    variables: Record<string, any> = {},
  ): Promise<boolean> {
    const html = this.processTemplate(template.html, variables);
    const subject = this.processTemplate(template.subject, variables);

    return this.sendEmail({
      to,
      subject,
      html,
    });
  }

  /**
   * Send verification email
   */
  async sendVerificationEmail(
    email: string,
    token: string,
    userName?: string,
  ): Promise<boolean> {
    const verificationUrl = `${this.configService.get('FRONTEND_URL')}/verify-email/${token}`;
    
    return this.sendTemplatedEmail(
      {
        subject: 'Verify your email address',
        html: `
          <h2>Welcome to ImagineCreator!</h2>
          <p>Hi ${userName || 'there'},</p>
          <p>Please click the link below to verify your email address:</p>
          <a href="${verificationUrl}" style="background: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Verify Email</a>
          <p>If you didn't create an account, you can safely ignore this email.</p>
          <p>Thanks,<br>The ImagineCreator Team</p>
        `,
      },
      email,
      { userName, verificationUrl },
    );
  }

  /**
   * Send password reset email
   */
  async sendPasswordResetEmail(
    email: string,
    token: string,
    userName?: string,
  ): Promise<boolean> {
    const resetUrl = `${this.configService.get('FRONTEND_URL')}/reset-password/${token}`;
    
    return this.sendTemplatedEmail(
      {
        subject: 'Reset your password',
        html: `
          <h2>Password Reset Request</h2>
          <p>Hi ${userName || 'there'},</p>
          <p>You requested a password reset. Click the link below to set a new password:</p>
          <a href="${resetUrl}" style="background: #dc3545; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reset Password</a>
          <p>This link expires in 1 hour. If you didn't request this, you can safely ignore this email.</p>
          <p>Thanks,<br>The ImagineCreator Team</p>
        `,
      },
      email,
      { userName, resetUrl },
    );
  }

  /**
   * Check email service health
   */
  async isHealthy(): Promise<boolean> {
    try {
      // In development, always return healthy
      if (this.configService.get('NODE_ENV') === 'development') {
        return true;
      }

      // TODO: Implement actual health check based on provider
      return true;
    } catch (error) {
      this.logger.error('Email service health check failed:', error);
      return false;
    }
  }

  /**
   * Get default from address
   */
  private getDefaultFrom(): string {
    return `${this.emailConfig.from.name} <${this.emailConfig.from.address}>`;
  }

  /**
   * Process template variables
   */
  private processTemplate(template: string, variables: Record<string, any>): string {
    let processed = template;
    
    for (const [key, value] of Object.entries(variables)) {
      const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'g');
      processed = processed.replace(regex, String(value));
    }

    return processed;
  }

  /**
   * Send via SMTP (placeholder)
   */
  private async sendViaSMTP(options: EmailOptions): Promise<boolean> {
    // TODO: Implement SMTP sending using nodemailer
    this.logger.debug('SMTP email sending not yet implemented');
    return false;
  }

  /**
   * Send via SendGrid (placeholder)
   */
  private async sendViaSendGrid(options: EmailOptions): Promise<boolean> {
    // TODO: Implement SendGrid sending
    this.logger.debug('SendGrid email sending not yet implemented');
    return false;
  }

  /**
   * Send via AWS SES (placeholder)
   */
  private async sendViaSES(options: EmailOptions): Promise<boolean> {
    // TODO: Implement SES sending
    this.logger.debug('SES email sending not yet implemented');
    return false;
  }
}
