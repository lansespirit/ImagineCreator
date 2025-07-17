import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { PromptTemplate, PromptEmbedding } from '@imagine-creator/shared';
import { AppConfig } from '../config/app.config';

@Injectable()
export class EmbeddingService {
  private readonly logger = new Logger(EmbeddingService.name);

  constructor(
    @InjectRepository(PromptEmbedding)
    private readonly embeddingRepository: Repository<PromptEmbedding>,
    @InjectRepository(PromptTemplate)
    private readonly templateRepository: Repository<PromptTemplate>,
    private readonly configService: ConfigService<{ app: AppConfig }>,
  ) {}

  async generateEmbedding(template: PromptTemplate): Promise<void> {
    try {
      const openaiConfig = this.configService.get('app.openai', { infer: true });
      
      if (!openaiConfig) {
        this.logger.warn('OpenAI configuration not found, skipping embedding generation');
        return;
      }

      // For now, create a mock embedding. In production, you would use OpenAI's API
      const mockEmbedding = this.generateMockEmbedding(template.promptText);

      // Remove existing embedding if it exists
      await this.embeddingRepository.delete({ templateId: template.id });

      // Create new embedding
      const embedding = this.embeddingRepository.create({
        templateId: template.id,
        embedding: mockEmbedding,
        model: 'text-embedding-3-small',
      });

      await this.embeddingRepository.save(embedding);
      
      this.logger.debug(`Generated embedding for template ${template.id}`);
    } catch (error) {
      this.logger.error(`Failed to generate embedding for template ${template.id}:`, error);
    }
  }

  async findSimilarTemplates(promptText: string, limit = 10, threshold = 0.7): Promise<PromptTemplate[]> {
    try {
      const queryEmbedding = this.generateMockEmbedding(promptText);

      // In production, you would use pgvector's similarity search
      // For now, we'll use a simpler approach
      const templates = await this.templateRepository
        .createQueryBuilder('template')
        .innerJoinAndSelect('template.embeddings', 'embedding')
        .where('template.isPublic = true')
        .orderBy('template.rating', 'DESC')
        .addOrderBy('template.usageCount', 'DESC')
        .take(limit)
        .getMany();

      return templates;
    } catch (error) {
      this.logger.error('Failed to find similar templates:', error);
      return [];
    }
  }

  private generateMockEmbedding(text: string): number[] {
    // This is a mock implementation. In production, you would use OpenAI's embedding API
    // or another embedding service
    const embedding = new Array(1536).fill(0);
    
    // Simple hash-based mock embedding
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      const char = text.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }

    // Distribute hash across embedding dimensions
    for (let i = 0; i < embedding.length; i++) {
      embedding[i] = ((hash + i) % 1000) / 1000 - 0.5; // Normalize to [-0.5, 0.5]
    }

    return embedding;
  }

  async regenerateAllEmbeddings(): Promise<void> {
    this.logger.log('Starting to regenerate all embeddings');
    
    const templates = await this.templateRepository.find();
    let processed = 0;

    for (const template of templates) {
      await this.generateEmbedding(template);
      processed++;
      
      if (processed % 100 === 0) {
        this.logger.log(`Processed ${processed}/${templates.length} templates`);
      }
    }

    this.logger.log(`Completed regenerating embeddings for ${processed} templates`);
  }
}