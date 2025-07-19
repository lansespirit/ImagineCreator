import { NestFactory } from '@nestjs/core';
import { Logger, ValidationPipe } from '@nestjs/common';
import { MetricsModule } from './metrics.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { EnvironmentValidator } from './config/env.validator';
import { AnalyticsServiceEnvSchema } from './config/env.schema';
import { TypeSafeConfigService } from './config/type-safe-config.service';

async function bootstrap(): Promise<void> {
  // Validate environment variables before starting the application
  EnvironmentValidator.validate(AnalyticsServiceEnvSchema, process.env, 'analytics-service');

  const app = await NestFactory.create(MetricsModule);
  const configService = app.get<TypeSafeConfigService>(TypeSafeConfigService);
  const logger = new Logger('AnalyticsService');

  // Enable CORS
  app.enableCors({
    origin: true,
    credentials: true,
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    })
  );

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('Analytics Service API')
    .setDescription('Analytics and metrics service for ImagineCreator platform')
    .setVersion('1.0')
    .addTag('analytics')
    .addTag('metrics')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // Health check endpoint
  app.getHttpAdapter().get('/health', (req, res) => {
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'analytics-service',
      version: '1.0.0',
    });
  });

  const port = configService.get('PORT');
  await app.listen(port);

  logger.log(`🚀 Analytics Service started successfully on port ${port}`);
  logger.log(`🌐 Environment: ${configService.get('NODE_ENV')}`);
  logger.log(`📊 Analytics configuration loaded`);
  logger.log(`   - Retention: ${configService.getAnalyticsConfig().retentionDays} days`);
  logger.log(`   - Batch size: ${configService.getAnalyticsConfig().batchSize}`);
  logger.log(
    `   - Real-time metrics: ${configService.getAnalyticsConfig().enableRealTimeMetrics ? 'enabled' : 'disabled'}`
  );
  logger.log(
    `💾 Database: ${configService.getDatabaseConfig().host}:${configService.getDatabaseConfig().port}`
  );
  logger.log(`🩺 Health check available at http://localhost:${port}/health`);
  logger.log(`📚 Swagger docs available at http://localhost:${port}/api/docs`);
}

bootstrap().catch(error => {
  console.error('Failed to start Analytics Service:', error);
  process.exit(1);
});
