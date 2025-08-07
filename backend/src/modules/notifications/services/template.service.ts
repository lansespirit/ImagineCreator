/**
 * @fileoverview Template Service for Email Template Management
 * 
 * Provides template rendering, validation, and management capabilities
 * with support for variable substitution and template caching.
 */

import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import {
  ITemplateService,
  EmailTemplate,
  TemplateRenderContext,
  RenderedTemplate,
  TemplateValidationResult,
} from '../interfaces/notification.interface';

@Injectable()
export class TemplateService implements ITemplateService {
  private readonly logger = new Logger(TemplateService.name);
  private readonly templateCache = new Map<string, EmailTemplate>();
  private readonly renderCache = new Map<string, RenderedTemplate>();

  // Built-in templates for common notifications
  private readonly builtInTemplates: Record<string, EmailTemplate> = {
    'welcome': {
      id: 'welcome',
      name: 'Welcome Email',
      subject: 'Welcome to ImagineCreator, {{firstName}}!',
      htmlContent: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome to ImagineCreator</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; color: #666; font-size: 14px; margin-top: 30px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to ImagineCreator!</h1>
            </div>
            <div class="content">
              <h2>Hello {{firstName}},</h2>
              <p>Welcome to ImagineCreator - your AI-powered image creation platform! We're excited to have you on board.</p>
              <p>With ImagineCreator, you can:</p>
              <ul>
                <li>Generate stunning images using advanced AI</li>
                <li>Access professional templates and tools</li>
                <li>Collaborate with your team</li>
                <li>Track your creative progress</li>
              </ul>
              <p>Ready to get started?</p>
              <a href="{{dashboardUrl}}" class="button">Go to Dashboard</a>
              <p>If you have any questions, our support team is here to help at <a href="mailto:{{supportEmail}}">{{supportEmail}}</a>.</p>
              <p>Happy creating!</p>
              <p>The ImagineCreator Team</p>
            </div>
            <div class="footer">
              <p>&copy; 2024 ImagineCreator. All rights reserved.</p>
              <p>You're receiving this email because you signed up for ImagineCreator.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      textContent: `
        Welcome to ImagineCreator!

        Hello {{firstName}},

        Welcome to ImagineCreator - your AI-powered image creation platform! We're excited to have you on board.

        With ImagineCreator, you can:
        - Generate stunning images using advanced AI
        - Access professional templates and tools
        - Collaborate with your team
        - Track your creative progress

        Ready to get started? Visit your dashboard: {{dashboardUrl}}

        If you have any questions, our support team is here to help at {{supportEmail}}.

        Happy creating!
        The ImagineCreator Team

        © 2024 ImagineCreator. All rights reserved.
        You're receiving this email because you signed up for ImagineCreator.
      `,
      variables: ['firstName', 'dashboardUrl', 'supportEmail'],
      createdAt: new Date(),
      updatedAt: new Date(),
    },

    'generation-complete': {
      id: 'generation-complete',
      name: 'Image Generation Complete',
      subject: 'Your image is ready, {{firstName}}!',
      htmlContent: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Image Generation Complete</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #4ade80 0%, #22c55e 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            .image-preview { text-align: center; margin: 20px 0; }
            .image-preview img { max-width: 100%; height: auto; border-radius: 8px; box-shadow: 0 4px 8px rgba(0,0,0,0.1); }
            .button { display: inline-block; padding: 12px 30px; background: #22c55e; color: white; text-decoration: none; border-radius: 5px; margin: 10px 5px; }
            .stats { background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0; }
            .footer { text-align: center; color: #666; font-size: 14px; margin-top: 30px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Your Image is Ready!</h1>
            </div>
            <div class="content">
              <h2>Hi {{firstName}},</h2>
              <p>Great news! Your image generation task has completed successfully.</p>
              
              {{#if imageUrl}}
              <div class="image-preview">
                <img src="{{imageUrl}}" alt="Generated Image" />
              </div>
              {{/if}}

              <div class="stats">
                <h3>Generation Details:</h3>
                <ul>
                  <li><strong>Task ID:</strong> {{taskId}}</li>
                  <li><strong>Completion Time:</strong> {{completionTime}}</li>
                  {{#if processingTime}}<li><strong>Processing Time:</strong> {{processingTime}}</li>{{/if}}
                  {{#if prompt}}<li><strong>Prompt:</strong> {{prompt}}</li>{{/if}}
                </ul>
              </div>

              <p>What would you like to do next?</p>
              <div style="text-align: center;">
                <a href="{{viewUrl}}" class="button">View Full Image</a>
                <a href="{{downloadUrl}}" class="button">Download</a>
                <a href="{{shareUrl}}" class="button">Share</a>
              </div>

              <p>Ready to create more? <a href="{{dashboardUrl}}">Visit your dashboard</a> to start a new generation.</p>
              
              <p>Happy creating!</p>
              <p>The ImagineCreator Team</p>
            </div>
            <div class="footer">
              <p>&copy; 2024 ImagineCreator. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      textContent: `
        Your Image is Ready!

        Hi {{firstName}},

        Great news! Your image generation task has completed successfully.

        Generation Details:
        - Task ID: {{taskId}}
        - Completion Time: {{completionTime}}
        {{#if processingTime}}- Processing Time: {{processingTime}}{{/if}}
        {{#if prompt}}- Prompt: {{prompt}}{{/if}}

        View your image: {{viewUrl}}
        Download: {{downloadUrl}}
        Share: {{shareUrl}}

        Ready to create more? Visit your dashboard: {{dashboardUrl}}

        Happy creating!
        The ImagineCreator Team

        © 2024 ImagineCreator. All rights reserved.
      `,
      variables: ['firstName', 'taskId', 'completionTime', 'processingTime', 'prompt', 'imageUrl', 'viewUrl', 'downloadUrl', 'shareUrl', 'dashboardUrl'],
      createdAt: new Date(),
      updatedAt: new Date(),
    },

    'generation-failed': {
      id: 'generation-failed',
      name: 'Image Generation Failed',
      subject: 'Generation unsuccessful - {{firstName}}',
      htmlContent: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Generation Unsuccessful</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background: white; padding: 30px; border-radius: 0 0 8px 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
            .error-box { background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; padding: 20px; margin: 20px 0; }
            .button { display: inline-block; padding: 12px 30px; background: #3b82f6; color: white; text-decoration: none; border-radius: 5px; margin: 10px 5px; }
            .tips { background: #f0f9ff; border-left: 4px solid #3b82f6; padding: 20px; margin: 20px 0; }
            .footer { text-align: center; color: #666; font-size: 14px; margin-top: 30px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Generation Unsuccessful</h1>
            </div>
            <div class="content">
              <h2>Hi {{firstName}},</h2>
              <p>We're sorry, but your image generation task encountered an issue and couldn't be completed.</p>
              
              <div class="error-box">
                <h3>Error Details:</h3>
                <ul>
                  <li><strong>Task ID:</strong> {{taskId}}</li>
                  <li><strong>Error:</strong> {{errorMessage}}</li>
                  <li><strong>Time:</strong> {{errorTime}}</li>
                </ul>
              </div>

              <div class="tips">
                <h3>💡 Tips for better results:</h3>
                <ul>
                  <li>Try rephrasing your prompt with more specific details</li>
                  <li>Avoid potentially problematic content</li>
                  <li>Check that your prompt isn't too long or complex</li>
                  <li>Make sure you have sufficient credits</li>
                </ul>
              </div>

              <p>Don't worry - generation failures don't count against your usage quota. You can try again right away!</p>
              
              <div style="text-align: center;">
                <a href="{{retryUrl}}" class="button">Try Again</a>
                <a href="{{supportUrl}}" class="button">Contact Support</a>
              </div>

              <p>If you continue experiencing issues, our support team is here to help at <a href="mailto:{{supportEmail}}">{{supportEmail}}</a>.</p>
              
              <p>Keep creating!</p>
              <p>The ImagineCreator Team</p>
            </div>
            <div class="footer">
              <p>&copy; 2024 ImagineCreator. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      textContent: `
        Generation Unsuccessful

        Hi {{firstName}},

        We're sorry, but your image generation task encountered an issue and couldn't be completed.

        Error Details:
        - Task ID: {{taskId}}
        - Error: {{errorMessage}}
        - Time: {{errorTime}}

        Tips for better results:
        - Try rephrasing your prompt with more specific details
        - Avoid potentially problematic content
        - Check that your prompt isn't too long or complex
        - Make sure you have sufficient credits

        Don't worry - generation failures don't count against your usage quota. You can try again right away!

        Try again: {{retryUrl}}
        Contact support: {{supportUrl}}

        If you continue experiencing issues, our support team is here to help at {{supportEmail}}.

        Keep creating!
        The ImagineCreator Team

        © 2024 ImagineCreator. All rights reserved.
      `,
      variables: ['firstName', 'taskId', 'errorMessage', 'errorTime', 'retryUrl', 'supportUrl', 'supportEmail'],
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  };

  constructor(private readonly configService: ConfigService) {
    this.initializeBuiltInTemplates();
  }

  /**
   * Initialize built-in templates in cache
   */
  private initializeBuiltInTemplates(): void {
    Object.values(this.builtInTemplates).forEach((template) => {
      this.templateCache.set(template.id, template);
    });
    
    this.logger.log(`Initialized ${Object.keys(this.builtInTemplates).length} built-in templates`);
  }

  /**
   * Get email template by ID
   */
  async getTemplate(templateId: string): Promise<EmailTemplate | null> {
    // Check cache first
    if (this.templateCache.has(templateId)) {
      return this.templateCache.get(templateId)!;
    }

    // In a production environment, this would fetch from template-service
    // For now, we'll only support built-in templates
    this.logger.warn(`Template ${templateId} not found in built-in templates`);
    return null;
  }

  /**
   * Render template with variables
   */
  async renderTemplate(templateId: string, variables: Record<string, any>): Promise<RenderedTemplate> {
    const cacheKey = `${templateId}:${JSON.stringify(variables)}`;
    
    // Check render cache
    if (this.renderCache.has(cacheKey)) {
      return this.renderCache.get(cacheKey)!;
    }

    const template = await this.getTemplate(templateId);
    if (!template) {
      throw new NotFoundException(`Template ${templateId} not found`);
    }

    try {
      // Merge default variables with provided variables
      const mergedVariables = {
        ...this.getDefaultVariables(),
        ...variables,
      };

      // Render template content
      const renderedHtml = this.renderContent(template.htmlContent, mergedVariables);
      const renderedText = template.textContent 
        ? this.renderContent(template.textContent, mergedVariables)
        : undefined;
      const renderedSubject = this.renderContent(template.subject, mergedVariables);

      const result: RenderedTemplate = {
        html: renderedHtml,
        text: renderedText,
        subject: renderedSubject,
      };

      // Cache the result (with TTL in production)
      this.renderCache.set(cacheKey, result);

      return result;
    } catch (error) {
      this.logger.error(`Failed to render template ${templateId}`, error);
      throw new Error(`Template rendering failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Validate template syntax and variables
   */
  async validateTemplate(content: string, variables?: Record<string, any>): Promise<TemplateValidationResult> {
    const errors: string[] = [];
    const warnings: string[] = [];

    try {
      // Extract variables from template
      const templateVariables = this.extractVariables(content);
      
      // Check for basic syntax issues
      const braceCount = (content.match(/{{/g) || []).length;
      const closeBraceCount = (content.match(/}}/g) || []).length;
      
      if (braceCount !== closeBraceCount) {
        errors.push('Mismatched template braces - ensure all {{variable}} tags are properly closed');
      }

      // Check for nested braces (not supported)
      if (content.includes('{{{')) {
        errors.push('Triple braces not supported - use {{variable}} format');
      }

      // Validate variables if provided
      if (variables) {
        const providedVars = Object.keys(variables);
        const missingVars = templateVariables.filter(v => !providedVars.includes(v));
        
        if (missingVars.length > 0) {
          warnings.push(`Missing variables: ${missingVars.join(', ')}`);
        }
      }

      // Check for common mistakes
      if (content.includes('{{ ') || content.includes(' }}')) {
        warnings.push('Consider removing spaces inside template braces for consistency');
      }

      return {
        isValid: errors.length === 0,
        errors,
        warnings,
      };
    } catch (error) {
      return {
        isValid: false,
        errors: [`Validation error: ${error instanceof Error ? error.message : 'Unknown error'}`],
        warnings,
      };
    }
  }

  /**
   * Render content with variables and helpers
   */
  private renderContent(
    content: string, 
    variables: Record<string, any>, 
    helpers?: Record<string, (...args: any[]) => any>
  ): string {
    let rendered = content;

    // Simple variable substitution
    Object.entries(variables).forEach(([key, value]) => {
      const regex = new RegExp(`{{\\s*${this.escapeRegex(key)}\\s*}}`, 'g');
      rendered = rendered.replace(regex, String(value ?? ''));
    });

    // Simple conditional rendering (basic if/endif support)
    rendered = this.processConditionals(rendered, variables);

    // Process helpers if provided
    if (helpers) {
      Object.entries(helpers).forEach(([helperName, helperFn]) => {
        const helperRegex = new RegExp(`{{\\s*${this.escapeRegex(helperName)}\\s+([^}]+)\\s*}}`, 'g');
        rendered = rendered.replace(helperRegex, (match, args) => {
          try {
            // Simple argument parsing - in production, use a proper template engine
            const argValues = args.split(/\\s+/).map((arg: string) => variables[arg] || arg);
            return String(helperFn(...argValues));
          } catch (error) {
            this.logger.warn(`Helper ${helperName} failed:`, error);
            return match; // Return original if helper fails
          }
        });
      });
    }

    return rendered;
  }

  /**
   * Process simple conditionals in templates
   */
  private processConditionals(content: string, variables: Record<string, any>): string {
    // Simple {{#if variable}} ... {{/if}} support
    const ifRegex = /{{#if\\s+([^}]+)}}([\\s\\S]*?){{\/if}}/g;
    
    return content.replace(ifRegex, (match, condition, innerContent) => {
      const varName = condition.trim();
      const value = variables[varName];
      
      // Truthy check
      if (value && value !== '' && value !== false && value !== 0) {
        return innerContent;
      }
      
      return '';
    });
  }

  /**
   * Extract variables from template content
   */
  private extractVariables(content: string): string[] {
    const variableRegex = /{{\\s*([a-zA-Z_][a-zA-Z0-9_.]*)\\s*}}/g;
    const variables: string[] = [];
    let match;

    while ((match = variableRegex.exec(content)) !== null) {
      // Skip conditional helpers
      if (!match[1].startsWith('#') && !match[1].startsWith('/')) {
        variables.push(match[1]);
      }
    }

    return [...new Set(variables)]; // Remove duplicates
  }

  /**
   * Get default variables available in all templates
   */
  private getDefaultVariables(): Record<string, any> {
    return {
      currentYear: new Date().getFullYear(),
      companyName: 'ImagineCreator',
      supportEmail: this.configService.get('SUPPORT_EMAIL', 'support@imaginecreator.com'),
      dashboardUrl: this.configService.get('APP_URL', 'https://app.imaginecreator.com') + '/dashboard',
      baseUrl: this.configService.get('APP_URL', 'https://app.imaginecreator.com'),
    };
  }

  /**
   * Escape special regex characters
   */
  private escapeRegex(string: string): string {
    return string.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&');
  }
}