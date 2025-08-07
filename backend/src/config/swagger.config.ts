import { registerAs } from '@nestjs/config';
import { DocumentBuilder } from '@nestjs/swagger';

export interface SwaggerConfigInterface {
  enabled: boolean;
  path: string;
  title: string;
  description: string;
  version: string;
  contact: {
    name: string;
    email: string;
    url: string;
  };
  license: {
    name: string;
    url: string;
  };
  servers: Array<{
    url: string;
    description: string;
  }>;
  tags: Array<{
    name: string;
    description: string;
  }>;
  security: {
    bearerAuth: boolean;
    apiKey: boolean;
  };
  options: {
    persistAuthorization: boolean;
    displayRequestDuration: boolean;
    docExpansion: 'none' | 'list' | 'full';
    filter: boolean;
    showExtensions: boolean;
    showCommonExtensions: boolean;
    deepLinking: boolean;
  };
}

export const swaggerConfig = registerAs('swagger', (): SwaggerConfigInterface => ({
  enabled: process.env.NODE_ENV === 'development' || process.env.SWAGGER_ENABLED === 'true',
  path: process.env.SWAGGER_PATH || 'api/docs',
  title: process.env.SWAGGER_TITLE || 'ImagineCreator Backend API',
  description: process.env.SWAGGER_DESCRIPTION || 'Comprehensive API documentation for the ImagineCreator platform',
  version: process.env.SWAGGER_VERSION || process.env.APP_VERSION || '1.0.0',
  
  contact: {
    name: process.env.SWAGGER_CONTACT_NAME || 'ImagineCreator Team',
    email: process.env.SWAGGER_CONTACT_EMAIL || 'support@imaginecreator.com',
    url: process.env.SWAGGER_CONTACT_URL || 'https://imaginecreator.com/support',
  },
  
  license: {
    name: process.env.SWAGGER_LICENSE_NAME || 'MIT',
    url: process.env.SWAGGER_LICENSE_URL || 'https://opensource.org/licenses/MIT',
  },
  
  servers: [
    {
      url: process.env.SWAGGER_SERVER_URL || `http://localhost:${process.env.PORT || 8090}`,
      description: process.env.SWAGGER_SERVER_DESCRIPTION || 'Development server',
    },
    ...(process.env.SWAGGER_PROD_SERVER_URL ? [{
      url: process.env.SWAGGER_PROD_SERVER_URL,
      description: 'Production server',
    }] : []),
    ...(process.env.SWAGGER_STAGING_SERVER_URL ? [{
      url: process.env.SWAGGER_STAGING_SERVER_URL,
      description: 'Staging server',
    }] : []),
  ],
  
  tags: [
    {
      name: 'Authentication',
      description: 'User authentication and authorization endpoints',
    },
    {
      name: 'Users',
      description: 'User management operations',
    },
    {
      name: 'Templates',
      description: 'Template management and search operations',
    },
    {
      name: 'Generation',
      description: 'AI image generation operations',
    },
    {
      name: 'AI Agents',
      description: 'AI agent management and interaction',
    },
    {
      name: 'Analytics',
      description: 'Analytics and metrics operations',
    },
    {
      name: 'Notifications',
      description: 'Notification management operations',
    },
    {
      name: 'Files',
      description: 'File upload and management operations',
    },
    {
      name: 'Health',
      description: 'System health and monitoring endpoints',
    },
    {
      name: 'Admin',
      description: 'Administrative operations',
    },
  ],
  
  security: {
    bearerAuth: true,
    apiKey: process.env.SWAGGER_ENABLE_API_KEY === 'true',
  },
  
  options: {
    persistAuthorization: process.env.SWAGGER_PERSIST_AUTH !== 'false',
    displayRequestDuration: process.env.SWAGGER_DISPLAY_DURATION !== 'false',
    docExpansion: (process.env.SWAGGER_DOC_EXPANSION as any) || 'none',
    filter: process.env.SWAGGER_FILTER !== 'false',
    showExtensions: process.env.SWAGGER_SHOW_EXTENSIONS === 'true',
    showCommonExtensions: process.env.SWAGGER_SHOW_COMMON_EXTENSIONS === 'true',
    deepLinking: process.env.SWAGGER_DEEP_LINKING !== 'false',
  },
}));

/**
 * Create Swagger DocumentBuilder configuration
 */
export function createSwaggerDocumentBuilder(config: SwaggerConfigInterface) {
  const builder = new DocumentBuilder()
    .setTitle(config.title)
    .setDescription(config.description)
    .setVersion(config.version)
    .setContact(config.contact.name, config.contact.url, config.contact.email)
    .setLicense(config.license.name, config.license.url);

  // Add servers
  config.servers.forEach(server => {
    builder.addServer(server.url, server.description);
  });

  // Add tags
  config.tags.forEach(tag => {
    builder.addTag(tag.name, tag.description);
  });

  // Add security schemes
  if (config.security.bearerAuth) {
    builder.addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'Authorization',
        description: 'Enter JWT token',
        in: 'header',
      },
      'bearer',
    );
  }

  if (config.security.apiKey) {
    builder.addApiKey(
      {
        type: 'apiKey',
        name: 'X-API-Key',
        in: 'header',
        description: 'API Key for authentication',
      },
      'apiKey',
    );
  }

  return builder;
}