import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PromptTemplate } from '@imagine-creator/shared';
import { IntelligentSearchController } from '../controllers/intelligent-search.controller';
import { IntelligentSearchService } from '../services/intelligent-search.service';
import { AIAgentAnalysisService } from '../services/ai-agent-analysis.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([PromptTemplate]),
  ],
  controllers: [IntelligentSearchController],
  providers: [IntelligentSearchService, AIAgentAnalysisService],
  exports: [IntelligentSearchService, AIAgentAnalysisService],
})
export class IntelligentSearchModule {}