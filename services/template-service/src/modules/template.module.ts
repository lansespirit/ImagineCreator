import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PromptTemplate, Category, PromptEmbedding } from '@imagine-creator/shared';
import { TemplateController } from '../controllers/template.controller';
import { TemplateService } from '../services/template.service';
import { EmbeddingService } from '../services/embedding.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([PromptTemplate, Category, PromptEmbedding]),
  ],
  controllers: [TemplateController],
  providers: [TemplateService, EmbeddingService],
  exports: [TemplateService, EmbeddingService],
})
export class TemplateModule {}