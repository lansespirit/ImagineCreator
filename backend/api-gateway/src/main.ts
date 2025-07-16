import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // 启用 CORS
  app.enableCors({
    origin: ['http://localhost:3010', 'http://localhost:3000'],
    credentials: true,
  });
  
  // 全局前缀
  app.setGlobalPrefix('api');
  
  await app.listen(8090);
  console.log('API Gateway running on port 8090');
}
bootstrap();