import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  Query, 
  Request,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { Public } from '../guards/jwt-auth.guard';
import { IntelligentSearchService } from '../services/intelligent-search.service';
import { AIAgentAnalysisService } from '../services/ai-agent-analysis.service';
import { SearchCriteriaDto, SearchResultDto, MatchingWeightsDto } from '../dto/search.dto';
import { JwtPayload } from '@imagine-creator/shared';

@Controller('search')
export class IntelligentSearchController {
  private readonly logger = new Logger(IntelligentSearchController.name);

  constructor(
    private readonly intelligentSearchService: IntelligentSearchService,
    private readonly aiAgentAnalysisService: AIAgentAnalysisService,
  ) {}

  @Post('intelligent')
  async intelligentSearch(
    @Body() searchRequest: {
      criteria: SearchCriteriaDto;
      weights?: MatchingWeightsDto;
    },
  ): Promise<{ results: SearchResultDto[]; total: number }> {
    this.logger.debug('Intelligent search request:', searchRequest);

    const { criteria, weights } = searchRequest;
    return await this.intelligentSearchService.intelligentSearch(criteria, weights);
  }

  @Post('analyze')
  @Public()
  async analyzeUserRequirements(
    @Body() request: { userInput: string },
  ): Promise<{
    searchCriteria: SearchCriteriaDto;
    confidence: number;
    reasoning: string;
    extractedEntities: any;
  }> {
    this.logger.debug('AI analysis request:', request);

    if (!request.userInput || request.userInput.trim().length === 0) {
      throw new BadRequestException('User input is required');
    }

    const analysis = await this.aiAgentAnalysisService.analyzeUserRequirements(request.userInput);
    
    return {
      searchCriteria: analysis.searchCriteria,
      confidence: analysis.confidence,
      reasoning: analysis.reasoning,
      extractedEntities: analysis.extractedEntities,
    };
  }

  @Post('analyze-and-search')
  @Public()
  async analyzeAndSearch(
    @Body() request: { 
      userInput: string; 
      weights?: MatchingWeightsDto;
      limit?: number;
      offset?: number;
    },
  ): Promise<{
    analysis: {
      searchCriteria: SearchCriteriaDto;
      confidence: number;
      reasoning: string;
      extractedEntities: any;
    };
    searchResults: {
      results: SearchResultDto[];
      total: number;
    };
  }> {
    this.logger.debug('Combined analyze and search request:', request);

    // Step 1: Analyze user requirements
    const analysis = await this.aiAgentAnalysisService.analyzeUserRequirements(request.userInput);
    
    // Step 2: Apply pagination and weights to search criteria
    if (request.limit !== undefined) {
      analysis.searchCriteria.limit = request.limit;
    }
    if (request.offset !== undefined) {
      analysis.searchCriteria.offset = request.offset;
    }

    // Step 3: Perform intelligent search
    const searchResults = await this.intelligentSearchService.intelligentSearch(
      analysis.searchCriteria,
      request.weights,
    );

    return {
      analysis: {
        searchCriteria: analysis.searchCriteria,
        confidence: analysis.confidence,
        reasoning: analysis.reasoning,
        extractedEntities: analysis.extractedEntities,
      },
      searchResults,
    };
  }

  @Get('suggestions')
  async getSearchSuggestions(
    @Query('query') query: string,
    @Query('category') categoryId?: string,
  ): Promise<any[]> {
    if (!query || query.trim().length < 2) {
      return [];
    }

    // Simple suggestion based on common AI art terms
    const suggestions = await this.intelligentSearchService.suggestTags(query);
    return suggestions.map(tag => ({
      name: tag,
      type: 'keyword',
      confidence: 0.8,
    }));
  }

  @Get('trending-searches')
  @Public()
  async getTrendingSearches(): Promise<any[]> {
    // Placeholder implementation - in practice, would track search history
    return [
      { query: 'cyberpunk cityscape', count: 156 },
      { query: 'fantasy character art', count: 142 },
      { query: 'minimalist logo design', count: 98 },
      { query: 'realistic portrait', count: 87 },
      { query: 'abstract geometric pattern', count: 73 },
    ];
  }

  @Get('dimensions')
  @Public()
  async getAvailableDimensions() {
    return {
      industryDomain: {
        name: 'Industry Domain',
        description: 'Target industry or field',
        examples: ['gaming', 'marketing', 'film', 'publishing']
      },
      applicationScenario: {
        name: 'Application Scenario', 
        description: 'Intended use case',
        examples: ['concept_art', 'marketing_material', 'book_cover', 'game_asset']
      },
      subjectContent: {
        name: 'Subject Content',
        description: 'Main subject or content type',
        examples: ['character', 'landscape', 'cityscape', 'object']
      },
      artisticStyle: {
        name: 'Artistic Style',
        description: 'Visual style and aesthetic',
        examples: ['realistic', 'cyberpunk', 'fantasy', 'minimalist']
      },
      technicalParameters: {
        name: 'Technical Parameters',
        description: 'Technical specifications',
        examples: ['4k', 'hdr', 'oil_painting', 'digital_art']
      },
      emotionalAtmosphere: {
        name: 'Emotional Atmosphere',
        description: 'Mood and feeling',
        examples: ['dark', 'cheerful', 'dramatic', 'peaceful']
      },
      generationModel: {
        name: 'Generation Model',
        description: 'Target AI model',
        examples: ['midjourney', 'dall-e', 'stable_diffusion']
      }
    };
  }
}