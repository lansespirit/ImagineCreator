import { registerAs } from '@nestjs/config';

export interface EmailConfigInterface {
  provider: 'smtp' | 'sendgrid' | 'ses' | 'mailgun';
  from: {
    name: string;
    address: string;
  };
  smtp?: {
    host: string;
    port: number;
    secure: boolean;
    auth: {
      user: string;
      pass: string;
    };
    pool?: boolean;
    maxConnections?: number;
    maxMessages?: number;
  };
  sendgrid?: {
    apiKey: string;
  };
  ses?: {
    region: string;
    accessKeyId: string;
    secretAccessKey: string;
  };
  mailgun?: {
    apiKey: string;
    domain: string;
    host?: string;
  };
  templates: {
    verification: {
      subject: string;
      template: string;
    };
    passwordReset: {
      subject: string;
      template: string;
    };
    welcome: {
      subject: string;
      template: string;
    };
  };
  options: {
    enableRetries: boolean;
    maxRetries: number;
    retryDelay: number;
    timeout: number;
    enableQueue: boolean;
    queueConcurrency: number;
  };
}

export const emailConfig = registerAs('email', (): EmailConfigInterface => {
  const provider = (process.env.EMAIL_PROVIDER || 'smtp') as EmailConfigInterface['provider'];
  
  const config: EmailConfigInterface = {
    provider,
    
    from: {
      name: process.env.EMAIL_FROM_NAME || 'ImagineCreator',
      address: process.env.EMAIL_FROM_ADDRESS || 'noreply@imaginecreator.com',
    },
    
    templates: {
      verification: {
        subject: 'Verify your email address - ImagineCreator',
        template: 'email-verification',
      },
      passwordReset: {
        subject: 'Reset your password - ImagineCreator',
        template: 'password-reset',
      },
      welcome: {
        subject: 'Welcome to ImagineCreator!',
        template: 'welcome',
      },
    },
    
    options: {
      enableRetries: process.env.EMAIL_ENABLE_RETRIES !== 'false',
      maxRetries: parseInt(process.env.EMAIL_MAX_RETRIES || '3', 10),
      retryDelay: parseInt(process.env.EMAIL_RETRY_DELAY || '1000', 10), // 1 second
      timeout: parseInt(process.env.EMAIL_TIMEOUT || '30000', 10), // 30 seconds
      enableQueue: process.env.EMAIL_ENABLE_QUEUE === 'true',
      queueConcurrency: parseInt(process.env.EMAIL_QUEUE_CONCURRENCY || '5', 10),
    },
  };

  // Provider-specific configuration
  switch (provider) {
    case 'smtp':
      config.smtp = {
        host: process.env.SMTP_HOST || 'localhost',
        port: parseInt(process.env.SMTP_PORT || '587', 10),
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER || '',
          pass: process.env.SMTP_PASS || '',
        },
        pool: process.env.SMTP_POOL === 'true',
        maxConnections: parseInt(process.env.SMTP_MAX_CONNECTIONS || '5', 10),
        maxMessages: parseInt(process.env.SMTP_MAX_MESSAGES || '100', 10),
      };
      break;
      
    case 'sendgrid':
      config.sendgrid = {
        apiKey: process.env.SENDGRID_API_KEY || '',
      };
      break;
      
    case 'ses':
      config.ses = {
        region: process.env.AWS_SES_REGION || 'us-east-1',
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || '',
      };
      break;
      
    case 'mailgun':
      config.mailgun = {
        apiKey: process.env.MAILGUN_API_KEY || '',
        domain: process.env.MAILGUN_DOMAIN || '',
        host: process.env.MAILGUN_HOST || 'api.mailgun.net',
      };
      break;
  }

  // Validate required configuration based on provider
  if (process.env.NODE_ENV === 'production') {
    switch (provider) {
      case 'smtp':
        if (!config.smtp?.host || !config.smtp?.auth?.user) {
          throw new Error('SMTP configuration is incomplete for production');
        }
        break;
      case 'sendgrid':
        if (!config.sendgrid?.apiKey) {
          throw new Error('SendGrid API key is required for production');
        }
        break;
      case 'ses':
        if (!config.ses?.accessKeyId || !config.ses?.secretAccessKey) {
          throw new Error('AWS SES credentials are required for production');
        }
        break;
      case 'mailgun':
        if (!config.mailgun?.apiKey || !config.mailgun?.domain) {
          throw new Error('Mailgun configuration is incomplete for production');
        }
        break;
    }
  }

  return config;
});