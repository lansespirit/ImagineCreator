import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { AppConfig } from './config/app.config';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService<{ app: AppConfig }>);
  const logger = new Logger('Bootstrap');

  // Global pipes
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    })
  );

  // CORS configuration
  const corsConfig = configService.get('app.cors', { infer: true });
  if (corsConfig) {
    app.enableCors(corsConfig);
  }

  // Global prefix
  app.setGlobalPrefix('api');

  // Get port from configuration
  const port = configService.get('app.port', { infer: true }) || 8093;
  const dbConfig = configService.get('app.database', { infer: true });

  await app.listen(port);

  logger.log(`🚀 Template Service started successfully on port ${port}`);
  logger.log(`🌐 Environment: ${process.env['NODE_ENV'] || 'development'}`);
  if (dbConfig && 'host' in dbConfig && 'port' in dbConfig) {
    logger.log(`📊 Database: ${dbConfig.host}:${dbConfig.port}`);
  }
}

void bootstrap();
