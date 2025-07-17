import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import compression from 'compression';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { GatewayConfig } from './config/gateway.config';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService<{ gateway: GatewayConfig }>);
  const gatewayConfig = configService.get('gateway', { infer: true });
  const logger = new Logger('Bootstrap');

  // Security middleware
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
    crossOriginEmbedderPolicy: false,
  }));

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
  app.enableCors({
    origin: gatewayConfig?.cors.origin || ['http://localhost:3010'],
    credentials: gatewayConfig?.cors.credentials || true,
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
  app.setGlobalPrefix(gatewayConfig?.globalPrefix || 'api');

  // Start the server
  const port = gatewayConfig?.port || 8090;
  await app.listen(port);
  
  logger.log(`🚀 API Gateway started successfully on port ${port}`);
  logger.log(`🌐 Environment: ${process.env['NODE_ENV'] || 'development'}`);
  logger.log(`📡 Services configured: ${gatewayConfig?.services.length || 0}`);
}

bootstrap().catch((error) => {
  console.error('Failed to start API Gateway:', error);
  process.exit(1);
});