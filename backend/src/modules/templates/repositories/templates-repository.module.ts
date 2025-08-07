import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  Category,
  Template,
  TemplateVersion,
  TemplateUsage,
  TemplateTag,
  PromptTemplate,
  PromptEmbedding,
} from '../../../database/entities';

// Repository implementations
import { TemplateRepository } from './template.repository';

/**
 * Templates repository module providing data access layer
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([
      // Template related entities
      Category,
      Template,
      TemplateVersion,
      TemplateUsage,
      TemplateTag,
      
      // Prompt related entities
      PromptTemplate,
      PromptEmbedding,
    ]),
  ],
  providers: [
    // Repository implementations
    TemplateRepository,
    
    // TODO: Add more repositories as needed
    // CategoryRepository,
    // TemplateVersionRepository,
    // TemplateUsageRepository,
    // TemplateTagRepository,
    // PromptTemplateRepository,
    // PromptEmbeddingRepository,
  ],
  exports: [
    // Export repositories for use in services
    TemplateRepository,
    
    // TODO: Export additional repositories as implemented
  ],
})
export class TemplatesRepositoryModule {}