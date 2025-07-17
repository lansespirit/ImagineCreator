import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { UserModule } from './user.module';
import { GlobalExceptionFilter } from './filters/global-exception.filter';
import { ResponseFormatInterceptor } from './interceptors/response-format.interceptor';
import { LoggingInterceptor } from './interceptors/logging.interceptor';
import { CustomLoggerService } from './loggers/logger.config';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(UserModule);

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
    origin: (origin: string | undefined, callback: (error: Error | null, allow?: boolean) => void) => {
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

  await app.listen(8091);
  customLogger.log(
    'User Service started successfully on port 8091',
    'Bootstrap'
  );
}
void bootstrap();
