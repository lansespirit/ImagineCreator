import { registerAs } from '@nestjs/config';

export interface ServiceConfig {
  name: string;
  url: string;
  prefix: string;
  timeout: number;
  retries: number;
  healthCheck: string;
}

export interface GatewayConfig {
  port: number;
  globalPrefix: string;
  cors: {
    origin: string[];
    credentials: boolean;
  };
  services: ServiceConfig[];
  jwt: {
    secret: string;
    expiresIn: string;
  };
  rateLimit: {
    windowMs: number;
    max: number;
  };
}

export default registerAs(
  'gateway',
  (): GatewayConfig => ({
    port: parseInt(process.env['PORT'] || '8090', 10),
    globalPrefix: 'api',
    cors: {
      origin: [
        'http://localhost:3010',
        'http://localhost:3000',
        'https://localhost:3010',
        'https://localhost:3000',
      ],
      credentials: true,
    },
    services: [
      {
        name: 'user-service',
        url: process.env['USER_SERVICE_URL'] || 'http://localhost:8091',
        prefix: '/users',
        timeout: 30000,
        retries: 3,
        healthCheck: '/api/health',
      },
      {
        name: 'ai-agent-service',
        url: process.env['AI_AGENT_SERVICE_URL'] || 'http://localhost:8092',
        prefix: '/ai-agents',
        timeout: 60000,
        retries: 2,
        healthCheck: '/api/health',
      },
      {
        name: 'template-service',
        url: process.env['TEMPLATE_SERVICE_URL'] || 'http://localhost:8093',
        prefix: '/templates',
        timeout: 30000,
        retries: 3,
        healthCheck: '/api/health',
      },
      {
        name: 'generation-service',
        url: process.env['GENERATION_SERVICE_URL'] || 'http://localhost:8094',
        prefix: '/generations',
        timeout: 120000,
        retries: 2,
        healthCheck: '/api/health',
      },
    ],
    jwt: {
      secret:
        process.env['JWT_SECRET'] ||
        (() => {
          throw new Error('JWT_SECRET environment variable is required');
        })(),
      expiresIn: process.env['JWT_EXPIRES_IN'] || '1h',
    },
    rateLimit: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // limit each IP to 100 requests per windowMs
    },
  })
);
