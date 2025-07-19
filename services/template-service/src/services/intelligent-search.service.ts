import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import { PromptTemplate } from '@imagine-creator/shared';
import { SearchCriteriaDto, SearchResultDto, MatchingWeightsDto } from '../dto/search.dto';
import { TagDimensionsMetadata, getTagsFromMetadata } from '../types/tag-dimensions.types';

interface MatchingResult {
  template: PromptTemplate;
  relevanceScore: number;
  matchingTags: {
    dimension: keyof TagDimensionsMetadata;
    tags: string[];
    matchType: 'exact' | 'partial' | 'semantic';
  }[];
}

@Injectable()
export class IntelligentSearchService {
  private readonly logger = new Logger(IntelligentSearchService.name);

  constructor(
    @InjectRepository(PromptTemplate)
    private readonly templateRepository: Repository<PromptTemplate>
  ) {}

  async intelligentSearch(
    criteria: SearchCriteriaDto,
    weights: MatchingWeightsDto = new MatchingWeightsDto()
  ): Promise<{ results: SearchResultDto[]; total: number }> {
    this.logger.debug('Starting intelligent search with criteria:', criteria);

    // Build base query using JSONB operations
    const queryBuilder = this.buildBaseQuery(criteria);

    // Get total count
    const total = await queryBuilder.getCount();

    // Get templates with pagination
    const templates = await queryBuilder
      .skip(criteria.offset || 0)
      .take(criteria.limit || 20)
      .getMany();

    // Calculate relevance scores
    const matchingResults = await this.calculateRelevanceScores(templates, criteria, weights);

    // Sort by relevance or other criteria
    const sortedResults = this.sortResults(
      matchingResults,
      criteria.sortBy || 'relevance',
      criteria.sortOrder || 'desc'
    );

    // Convert to DTOs
    const results = sortedResults.map(result => this.toSearchResultDto(result));

    return { results, total };
  }

  private buildBaseQuery(criteria: SearchCriteriaDto): SelectQueryBuilder<PromptTemplate> {
    const queryBuilder = this.templateRepository
      .createQueryBuilder('template')
      .leftJoinAndSelect('template.category', 'category')
      .leftJoinAndSelect('template.creator', 'creator');

    // Apply basic filters
    if (criteria.isPublic !== undefined) {
      queryBuilder.andWhere('template.isPublic = :isPublic', { isPublic: criteria.isPublic });
    }

    if (criteria.minRating !== undefined) {
      queryBuilder.andWhere('template.rating >= :minRating', { minRating: criteria.minRating });
    }

    if (criteria.categoryId) {
      queryBuilder.andWhere('template.categoryId = :categoryId', {
        categoryId: criteria.categoryId,
      });
    }

    // Text search in title, description, or prompt text
    if (criteria.query) {
      queryBuilder.andWhere(
        '(template.title ILIKE :query OR template.description ILIKE :query OR template.promptText ILIKE :query)',
        { query: `%${criteria.query}%` }
      );
    }

    // JSONB tag-based filtering using metadata.tags
    this.applyJsonbTagFilters(queryBuilder, criteria);

    return queryBuilder;
  }

  private applyJsonbTagFilters(
    queryBuilder: SelectQueryBuilder<PromptTemplate>,
    criteria: SearchCriteriaDto
  ): void {
    const dimensions = [
      'industryDomain',
      'applicationScenario',
      'subjectContent',
      'artisticStyle',
      'technicalParameters',
      'emotionalAtmosphere',
      'generationModel',
    ] as const;

    dimensions.forEach(dimension => {
      const tags = criteria[dimension];
      if (tags && tags.length > 0) {
        // Use JSONB operators to query tags within metadata
        const paramName = `${dimension}Tags`;
        queryBuilder.andWhere(`template.metadata->'tags'->>'${dimension}' @> :${paramName}`, {
          [paramName]: JSON.stringify(tags),
        });
      }
    });
  }

  private async calculateRelevanceScores(
    templates: PromptTemplate[],
    criteria: SearchCriteriaDto,
    weights: MatchingWeightsDto
  ): Promise<MatchingResult[]> {
    const results: MatchingResult[] = [];

    for (const template of templates) {
      const matchingResult = await this.calculateTemplateRelevance(template, criteria, weights);
      results.push(matchingResult);
    }

    return results;
  }

  private async calculateTemplateRelevance(
    template: PromptTemplate,
    criteria: SearchCriteriaDto,
    weights: MatchingWeightsDto
  ): Promise<MatchingResult> {
    let totalScore = 0;
    const matchingTags: MatchingResult['matchingTags'] = [];

    // Get tags from metadata
    const templateTags = getTagsFromMetadata(template.metadata);

    // Calculate scores for each dimension
    const dimensions = [
      'industryDomain',
      'applicationScenario',
      'subjectContent',
      'artisticStyle',
      'technicalParameters',
      'emotionalAtmosphere',
      'generationModel',
    ] as const;

    for (const dimension of dimensions) {
      const criteriaTagsInDimension = criteria[dimension];
      const templateTagsInDimension = templateTags[dimension] || [];

      if (criteriaTagsInDimension && criteriaTagsInDimension.length > 0) {
        const dimensionScore = this.calculateDimensionScore(
          templateTagsInDimension,
          criteriaTagsInDimension,
          weights
        );

        totalScore += dimensionScore.score;

        if (dimensionScore.matchedTags.length > 0) {
          matchingTags.push({
            dimension,
            tags: dimensionScore.matchedTags,
            matchType: dimensionScore.matchType,
          });
        }
      }
    }

    // Apply popularity boost
    const popularityBoost = (template.usageCount / 1000) * (weights.popularityBoost || 0.1);
    totalScore += Math.min(popularityBoost, 0.2); // Cap at 0.2

    return {
      template,
      relevanceScore: Math.min(totalScore, 1.0), // Cap at 1.0
      matchingTags,
    };
  }

  private calculateDimensionScore(
    templateTags: string[],
    criteriaTags: string[],
    weights: MatchingWeightsDto
  ): { score: number; matchedTags: string[]; matchType: 'exact' | 'partial' | 'semantic' } {
    let score = 0;
    let matchedTags: string[] = [];
    let matchType: 'exact' | 'partial' | 'semantic' = 'partial';

    // Exact matches
    const exactMatches = templateTags.filter(tag =>
      criteriaTags.some(criteriaTag => tag.toLowerCase() === criteriaTag.toLowerCase())
    );

    if (exactMatches.length > 0) {
      score += (exactMatches.length / criteriaTags.length) * (weights.exactMatch || 0.4);
      matchedTags = [...exactMatches];
      matchType = 'exact';
    }

    // Partial matches (substring matching)
    const partialMatches = templateTags.filter(tag =>
      criteriaTags.some(
        criteriaTag =>
          tag.toLowerCase().includes(criteriaTag.toLowerCase()) ||
          criteriaTag.toLowerCase().includes(tag.toLowerCase())
      )
    );

    if (partialMatches.length > 0 && exactMatches.length === 0) {
      score += (partialMatches.length / criteriaTags.length) * (weights.partialMatch || 0.3);
      matchedTags = [...partialMatches];
      matchType = 'partial';
    }

    // Semantic similarity (simplified - could be enhanced with embeddings)
    if (exactMatches.length === 0 && partialMatches.length === 0) {
      const semanticMatches = this.findSemanticMatches(templateTags, criteriaTags);
      if (semanticMatches.length > 0) {
        score +=
          (semanticMatches.length / criteriaTags.length) * (weights.semanticSimilarity || 0.2);
        matchedTags = [...semanticMatches];
        matchType = 'semantic';
      }
    }

    return { score, matchedTags, matchType };
  }

  private findSemanticMatches(templateTags: string[], criteriaTags: string[]): string[] {
    // Simplified semantic matching - could be enhanced with word embeddings
    const semanticGroups = {
      cyberpunk: ['futuristic', 'neon', 'dystopian', 'tech', 'digital'],
      realistic: ['photorealistic', 'detailed', 'lifelike', 'natural'],
      gaming: ['game', 'video game', 'interactive', 'entertainment'],
      portrait: ['face', 'person', 'character', 'human'],
      landscape: ['scenery', 'nature', 'environment', 'outdoor'],
    };

    const matches: string[] = [];

    for (const criteriaTag of criteriaTags) {
      const lowerCriteria = criteriaTag.toLowerCase();

      for (const templateTag of templateTags) {
        const lowerTemplate = templateTag.toLowerCase();

        // Check if they belong to the same semantic group
        for (const [key, group] of Object.entries(semanticGroups)) {
          if (
            (group.includes(lowerCriteria) || key === lowerCriteria) &&
            (group.includes(lowerTemplate) || key === lowerTemplate)
          ) {
            matches.push(templateTag);
            break;
          }
        }
      }
    }

    return matches;
  }

  private sortResults(
    results: MatchingResult[],
    sortBy: string,
    sortOrder: string
  ): MatchingResult[] {
    return results.sort((a, b) => {
      let comparison = 0;

      switch (sortBy) {
        case 'relevance':
          comparison = a.relevanceScore - b.relevanceScore;
          break;
        case 'rating':
          comparison = a.template.rating - b.template.rating;
          break;
        case 'usage':
          comparison = a.template.usageCount - b.template.usageCount;
          break;
        case 'created_at':
          comparison = a.template.createdAt.getTime() - b.template.createdAt.getTime();
          break;
        default:
          comparison = a.relevanceScore - b.relevanceScore;
      }

      return sortOrder === 'asc' ? comparison : -comparison;
    });
  }

  private toSearchResultDto(result: MatchingResult): SearchResultDto {
    const templateTags = getTagsFromMetadata(result.template.metadata);

    return {
      id: result.template.id,
      title: result.template.title,
      description: result.template.description,
      promptText: result.template.promptText,
      rating: result.template.rating,
      usageCount: result.template.usageCount,
      price: result.template.price,
      tagsDimensions: templateTags,
      relevanceScore: result.relevanceScore,
      matchingTags: result.matchingTags,
      createdAt: result.template.createdAt,
      creatorId: result.template.creatorId,
    };
  }

  // Additional utility methods for tag management
  async suggestTags(templateContent: string, limit: number = 10): Promise<string[]> {
    // Simple keyword extraction - could be enhanced with NLP
    const keywords = this.extractKeywords(templateContent);
    return keywords.slice(0, limit);
  }

  private extractKeywords(content: string): string[] {
    // Simple keyword extraction based on common AI art terms
    const artKeywords = [
      'realistic',
      'abstract',
      'cyberpunk',
      'fantasy',
      'portrait',
      'landscape',
      'minimalist',
      'detailed',
      'colorful',
      'monochrome',
      'neon',
      'dark',
      'bright',
      'atmospheric',
      'dramatic',
      'soft',
      'hard',
      'smooth',
      'textured',
      'glossy',
      'matte',
      'metallic',
      'organic',
      'geometric',
    ];

    const foundKeywords: string[] = [];
    const lowerContent = content.toLowerCase();

    for (const keyword of artKeywords) {
      if (lowerContent.includes(keyword)) {
        foundKeywords.push(keyword);
      }
    }

    return foundKeywords;
  }
}
