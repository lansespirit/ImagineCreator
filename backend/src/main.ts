import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import helmet from 'helmet';
import compression from 'compression';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { createSwaggerDocumentBuilder } from './config/swagger.config';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  
  try {
    const app = await NestFactory.create(AppModule, {
      logger: ['error', 'warn', 'log', 'debug', 'verbose'],
      cors: true, // Will be configured properly below
    });

    const configService = app.get(ConfigService);
    
    // Get configuration values
    const port = configService.get<number>('app.server.port');
    const host = configService.get<string>('app.server.host');
    const apiPrefix = configService.get<string>('app.server.apiPrefix');
    const environment = configService.get<string>('app.environment');
    const corsConfig = configService.get('app.cors');
    const swaggerConfig = configService.get('swagger');

    // Configure CORS
    if (corsConfig.enabled) {
      app.enableCors({
        origin: corsConfig.origins,
        methods: corsConfig.methods,
        allowedHeaders: corsConfig.allowedHeaders,
        credentials: corsConfig.credentials,
        maxAge: corsConfig.maxAge,
      });
      logger.log(`CORS enabled for origins: ${corsConfig.origins.join(', ')}`);
    }

    // Security middlewares
    app.use(helmet());
    app.use(compression());

    // Global validation pipe
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
        disableErrorMessages: environment === 'production',
        validationError: {
          target: false,
          value: false,
        },
      }),
    );

    // API prefix
    app.setGlobalPrefix(apiPrefix);
    logger.log(`API prefix set to: ${apiPrefix}`);

    // Swagger documentation
    if (swaggerConfig.enabled) {
      const documentBuilder = createSwaggerDocumentBuilder(swaggerConfig);
      const document = SwaggerModule.createDocument(app, documentBuilder.build());
      
      SwaggerModule.setup(swaggerConfig.path, app, document, {
        swaggerOptions: {
          persistAuthorization: swaggerConfig.options.persistAuthorization,
          displayRequestDuration: swaggerConfig.options.displayRequestDuration,
          docExpansion: swaggerConfig.options.docExpansion,
          filter: swaggerConfig.options.filter,
          showExtensions: swaggerConfig.options.showExtensions,
          showCommonExtensions: swaggerConfig.options.showCommonExtensions,
          deepLinking: swaggerConfig.options.deepLinking,
        },
        customSiteTitle: `${swaggerConfig.title} - API Documentation`,
        customfavIcon: '/favicon.ico',
        customCssUrl: [
          'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/4.15.5/swagger-ui.min.css',
        ],
      });
      
      logger.log(`📚 Swagger documentation available at: http://${host}:${port}/${swaggerConfig.path}`);
    }

    // Enable shutdown hooks for graceful shutdown
    app.enableShutdownHooks();

    // Start the server
    await app.listen(port, host);
    
    const baseUrl = `http://${host}:${port}`;
    logger.log(`🚀 ImagineCreator Backend is running on: ${baseUrl}`);
    logger.log(`🌍 Environment: ${environment}`);
    logger.log(`🔗 API Base URL: ${baseUrl}/${apiPrefix}`);
    logger.log(`❤️ Health Check: ${baseUrl}/${configService.get('app.server.healthCheckPath')}`);
    
    if (swaggerConfig.enabled) {
      logger.log(`📖 API Documentation: ${baseUrl}/${swaggerConfig.path}`);
    }

    // Graceful shutdown
    process.on('SIGINT', async () => {
      logger.log('🛑 Received SIGINT, shutting down gracefully...');
      await app.close();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      logger.log('🛑 Received SIGTERM, shutting down gracefully...');
      await app.close();
      process.exit(0);
    });

  } catch (error) {
    logger.error('❌ Failed to start the application', error);
    process.exit(1);
  }
}

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  const logger = new Logger('UncaughtException');
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  const logger = new Logger('UnhandledRejection');
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

bootstrap();
