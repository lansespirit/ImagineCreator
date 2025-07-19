import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './filters/global-exception.filter';
import { ResponseFormatInterceptor } from './interceptors/response-format.interceptor';
import { LoggingInterceptor } from './interceptors/logging.interceptor';
import { CustomLoggerService } from './loggers/logger.config';
import { EnvironmentValidator } from './config/env.validator';
import { UserServiceEnvSchema } from './config/env.schema';
import { TypeSafeConfigService } from './config/type-safe-config.service';

async function bootstrap(): Promise<void> {
  // Validate environment variables before starting the application
  EnvironmentValidator.validate(UserServiceEnvSchema, process.env, 'user-service');

  const app = await NestFactory.create(AppModule);

  // Get configuration service for type-safe access to environment variables
  const configService = app.get<TypeSafeConfigService>(TypeSafeConfigService);

  // Get the custom logger service
  const customLogger = app.get(CustomLoggerService);

  // Enable validation globally
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    })
  );

  // Apply global exception filter
  app.useGlobalFilters(new GlobalExceptionFilter());

  // Apply global interceptors
  app.useGlobalInterceptors(new ResponseFormatInterceptor());
  app.useGlobalInterceptors(new LoggingInterceptor(customLogger));

  // Enhanced CORS configuration
  app.enableCors({
    origin: (
      origin: string | undefined,
      callback: (error: Error | null, allow?: boolean) => void
    ) => {
      // Allow requests with no origin (like mobile apps or curl requests)
      if (!origin) {
        return callback(null, true);
      }

      // List of allowed origins
      const allowedOrigins = [
        'http://localhost:3010', // Frontend development
        'http://localhost:8090', // API Gateway
        'https://localhost:3010', // HTTPS frontend
        'https://localhost:8090', // HTTPS API Gateway
      ];

      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        customLogger.logSecurity('CORS origin blocked', { origin });
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
    optionsSuccessStatus: 200,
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

  app.setGlobalPrefix('api');

  const port = configService.get('PORT');
  await app.listen(port);
  customLogger.log(`User Service started successfully on port ${port}`, 'Bootstrap');
}
void bootstrap();
