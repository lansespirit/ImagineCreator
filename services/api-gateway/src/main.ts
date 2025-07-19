import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import compression from 'compression';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { EnvironmentValidator } from './config/env.validator';
import { ApiGatewayEnvSchema } from './config/env.schema';
import { TypeSafeConfigService } from './config/type-safe-config.service';

async function bootstrap(): Promise<void> {
  // Validate environment variables before starting the application
  EnvironmentValidator.validate(ApiGatewayEnvSchema, process.env, 'api-gateway');

  const app = await NestFactory.create(AppModule);
  const configService = app.get<TypeSafeConfigService>(TypeSafeConfigService);
  const logger = new Logger('Bootstrap');

  // Security middleware
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", 'data:', 'https:'],
        },
      },
      crossOriginEmbedderPolicy: false,
    })
  );

  // Compression middleware
  app.use(compression());

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      disableErrorMessages: false,
    })
  );

  // CORS configuration
  const corsOrigins = [
    'http://localhost:3010',
    'http://localhost:3000',
    'https://localhost:3010',
    'https://localhost:3000',
  ];
  app.enableCors({
    origin: corsOrigins,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: [
      'Origin',
      'X-Requested-With',
      'Content-Type',
      'Accept',
      'Authorization',
      'x-request-id',
      'x-correlation-id',
    ],
    exposedHeaders: ['x-request-id', 'x-correlation-id'],
    maxAge: 86400, // 24 hours
  });

  // Global prefix
  app.setGlobalPrefix('api');

  // Start the server
  const port = configService.get('PORT');
  await app.listen(port);

  logger.log(`🚀 API Gateway started successfully on port ${port}`);
  logger.log(`🌐 Environment: ${configService.get('NODE_ENV')}`);
  logger.log(`📡 Service URLs configured`);

  const serviceUrls = configService.getServiceUrls();
  logger.log(`   - User Service: ${serviceUrls.userService}`);
  logger.log(`   - AI Agent Service: ${serviceUrls.aiAgentService}`);
  logger.log(`   - Template Service: ${serviceUrls.templateService}`);
  logger.log(`   - Generation Service: ${serviceUrls.generationService}`);
}

bootstrap().catch(error => {
  console.error('Failed to start API Gateway:', error);
  process.exit(1);
});
