import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DatabaseModule } from '../../database/database.module';
import { GenerationController } from './controllers/generation.controller';
import { GenerationService } from './services/generation.service';
import { GenerationTask } from '../../database/entities/generation/generation-task.entity';
import { GeneratedImage } from '../../database/entities/content/generated-image.entity';
import { OpenAIProvider } from '../../generation/providers/openai.provider';

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    TypeOrmModule.forFeature([GeneratedImage, GenerationTask]),
  ],
  controllers: [GenerationController],
  providers: [
    GenerationService,
    // 使用工厂方式注册第三方Provider（无依赖构造）
    {
      provide: OpenAIProvider,
      useFactory: () => new OpenAIProvider(),
    },
  ],
  exports: [GenerationService],
})
export class GenerationModule {}
