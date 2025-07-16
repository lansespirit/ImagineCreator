import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  app.enableCors({
    origin: ['http://localhost:3010', 'http://localhost:8090'],
    credentials: true,
  });
  
  app.setGlobalPrefix('api');
  
  await app.listen(8093);
  console.log('Template Service running on port 8093');
}
bootstrap();