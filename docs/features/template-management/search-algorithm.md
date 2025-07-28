# Template Search Algorithm - Technical Specification

## Executive Summary

The Template Search Algorithm is the core discovery engine for the
ImagineCreator platform, responsible for matching user queries with relevant
prompt templates. This document defines the comprehensive search architecture,
including tag-based primary search, vector-based fallback search, multi-signal
ranking algorithms, and performance optimization strategies.

**Key Performance Targets**:

- Search Response Time: <500ms (95th percentile)
- Search Success Rate: >85% (user finds satisfactory results)
- Commercial Conversion: >5% (for premium templates)
- Relevance Accuracy: >90% (top 3 results relevant)

## Business Context

### User Search Patterns

Based on AI prompt template marketplace analysis:

1. **Discovery-Driven Search (60%)**
   - Users browse by artistic style or industry
   - High importance on visual appeal and trending content
   - Price sensitivity varies by membership tier

2. **Problem-Solving Search (30%)**
   - Users have specific use cases (e.g., "game character design")
   - Emphasis on functionality and compatibility
   - Willing to pay premium for quality solutions

3. **Inspiration Search (10%)**
   - Users explore creative possibilities
   - High emphasis on novelty and artistic quality
   - Less price-sensitive, more quality-focused

### Commercial Objectives

- **Creator Revenue Optimization**: Balance exposure between free and paid
  templates
- **User Retention**: Ensure high success rate for template discovery
- **Platform Growth**: Promote high-quality creators and diverse content
- **Quality Assurance**: Surface well-rated, frequently-used templates

## Search Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           Search Pipeline                                  │
├─────────────────────────────────────────────────────────────────────────────┤
│ Input: SearchCriteriaDto                                                    │
│   ├── Query Text (optional)                                                │
│   ├── Tag Dimensions (7-dimensional)                                       │
│   ├── Filters (price, rating, category, etc.)                             │
│   └── User Context (authentication, preferences)                           │
├─────────────────────────────────────────────────────────────────────────────┤
│                              Phase 1: Tag-Based Search                     │
│   ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐       │
│   │ Query Parsing   │    │ Tag Matching    │    │ Initial Filter  │       │
│   │ - Normalize     │ -> │ - Exact Match   │ -> │ - Permissions   │       │
│   │ - Validate      │    │ - Partial Match │    │ - Availability  │       │
│   │ - Expand        │    │ - Semantic Map  │    │ - Quality Gate  │       │
│   └─────────────────┘    └─────────────────┘    └─────────────────┘       │
├─────────────────────────────────────────────────────────────────────────────┤
│                          Phase 2: Vector Search (Fallback)                 │
│   ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐       │
│   │ Embedding Gen   │    │ Similarity      │    │ Threshold       │       │
│   │ - OpenAI API    │ -> │ - Cosine Dist   │ -> │ - Filter Results│       │
│   │ - Cache Check   │    │ - Top-K Search  │    │ - Quality Check │       │
│   │ - Error Handle  │    │ - Performance   │    │ - Permission    │       │
│   └─────────────────┘    └─────────────────┘    └─────────────────┘       │
├─────────────────────────────────────────────────────────────────────────────┤
│                         Phase 3: Multi-Signal Ranking                      │
│   ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐       │
│   │ Signal Collection│   │ Weight Algorithm│    │ Final Ranking   │       │
│   │ - Relevance     │ -> │ - Business Logic│ -> │ - Personalization│      │
│   │ - Quality       │    │ - A/B Testing   │    │ - Diversity     │       │
│   │ - Popularity    │    │ - User Context  │    │ - Commercial    │       │
│   │ - Commercial    │    │ - Optimization  │    │ - Explanations  │       │
│   └─────────────────┘    └─────────────────┘    └─────────────────┘       │
├─────────────────────────────────────────────────────────────────────────────┤
│ Output: RankedSearchResults                                                 │
│   ├── Templates with Scores                                                │
│   ├── Match Explanations                                                   │
│   ├── Performance Metrics                                                  │
│   └── Personalization Data                                                 │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Phase 1: Tag-Based Primary Search

### 1.1 Seven-Dimensional Tag System

```typescript
interface TagDimensionConfig {
  dimension: keyof TagDimensionsMetadata;
  businessWeight: number; // Importance for business outcomes
  matchingStrategy: 'strict' | 'flexible' | 'semantic';
  expansionRules: string[]; // Synonym and related term expansion
  qualityThreshold: number; // Minimum quality gate for this dimension
}

const TAG_DIMENSION_CONFIG: Record<string, TagDimensionConfig> = {
  industryDomain: {
    dimension: 'industryDomain',
    businessWeight: 0.25, // Highest weight - drives commercial value
    matchingStrategy: 'strict',
    expansionRules: ['exact_match_priority', 'industry_hierarchy'],
    qualityThreshold: 0.8,
  },

  applicationScenario: {
    dimension: 'applicationScenario',
    businessWeight: 0.2, // High weight - determines use case fit
    matchingStrategy: 'flexible',
    expansionRules: ['use_case_expansion', 'workflow_mapping'],
    qualityThreshold: 0.7,
  },

  artisticStyle: {
    dimension: 'artisticStyle',
    businessWeight: 0.18, // High visual impact
    matchingStrategy: 'semantic',
    expansionRules: ['style_hierarchy', 'visual_similarity'],
    qualityThreshold: 0.7,
  },

  subjectContent: {
    dimension: 'subjectContent',
    businessWeight: 0.15, // Core content matching
    matchingStrategy: 'flexible',
    expansionRules: ['content_taxonomy', 'semantic_expansion'],
    qualityThreshold: 0.6,
  },

  technicalParameters: {
    dimension: 'technicalParameters',
    businessWeight: 0.12, // Technical requirements
    matchingStrategy: 'strict',
    expansionRules: ['spec_compatibility', 'quality_tiers'],
    qualityThreshold: 0.8,
  },

  emotionalAtmosphere: {
    dimension: 'emotionalAtmosphere',
    businessWeight: 0.06, // Aesthetic enhancement
    matchingStrategy: 'semantic',
    expansionRules: ['mood_mapping', 'emotional_similarity'],
    qualityThreshold: 0.5,
  },

  generationModel: {
    dimension: 'generationModel',
    businessWeight: 0.04, // Compatibility factor
    matchingStrategy: 'strict',
    expansionRules: ['model_compatibility', 'version_mapping'],
    qualityThreshold: 0.9,
  },
};
```

### 1.2 Advanced Tag Matching Algorithm

```typescript
interface MatchingResult {
  score: number; // 0-1 relevance score
  confidence: number; // 0-1 confidence in match quality
  explanation: MatchExplanation;
  businessValue: number; // Commercial potential score
}

interface MatchExplanation {
  matchType: 'exact' | 'partial' | 'semantic' | 'expanded';
  matchedTerms: string[];
  expandedTerms?: string[];
  dimensionContribution: Record<string, number>;
  qualityFactors: string[];
}

@Injectable()
export class AdvancedTagMatcher {
  async calculateTagMatch(
    templateTags: TagDimensionsMetadata,
    searchTags: TagDimensionsMetadata,
    userContext?: UserContext
  ): Promise<MatchingResult> {
    let totalScore = 0;
    let totalWeight = 0;
    let totalConfidence = 0;
    const explanations: Record<string, any> = {};
    let businessValue = 0;

    for (const [dimension, config] of Object.entries(TAG_DIMENSION_CONFIG)) {
      const searchTerms =
        searchTags[dimension as keyof TagDimensionsMetadata] || [];
      const templateTerms =
        templateTags[dimension as keyof TagDimensionsMetadata] || [];

      if (searchTerms.length === 0) continue;

      const dimensionMatch = await this.calculateDimensionMatch(
        templateTerms,
        searchTerms,
        config,
        userContext
      );

      if (dimensionMatch.score >= config.qualityThreshold) {
        totalScore += dimensionMatch.score * config.businessWeight;
        totalWeight += config.businessWeight;
        totalConfidence += dimensionMatch.confidence * config.businessWeight;
        explanations[dimension] = dimensionMatch.explanation;
        businessValue += dimensionMatch.businessValue * config.businessWeight;
      }
    }

    const finalScore = totalWeight > 0 ? totalScore / totalWeight : 0;
    const finalConfidence = totalWeight > 0 ? totalConfidence / totalWeight : 0;

    return {
      score: finalScore,
      confidence: finalConfidence,
      explanation: {
        matchType: this.determineOverallMatchType(explanations),
        matchedTerms: this.extractMatchedTerms(explanations),
        dimensionContribution: this.calculateDimensionContributions(
          explanations,
          totalScore
        ),
        qualityFactors: this.identifyQualityFactors(explanations),
      },
      businessValue: businessValue / totalWeight,
    };
  }

  private async calculateDimensionMatch(
    templateTerms: string[],
    searchTerms: string[],
    config: TagDimensionConfig,
    userContext?: UserContext
  ): Promise<DimensionMatch> {
    let bestScore = 0;
    let bestConfidence = 0;
    let bestExplanation: any = {};
    let businessValue = 0;

    // 1. Exact Matching (Highest Priority)
    const exactMatches = this.findExactMatches(templateTerms, searchTerms);
    if (exactMatches.length > 0) {
      const exactScore = exactMatches.length / searchTerms.length;
      if (exactScore > bestScore) {
        bestScore = exactScore;
        bestConfidence = 0.95;
        bestExplanation = { type: 'exact', matches: exactMatches };
        businessValue = this.calculateBusinessValue(
          exactMatches,
          config.dimension,
          userContext
        );
      }
    }

    // 2. Semantic Expansion Matching
    if (config.matchingStrategy !== 'strict') {
      const expandedTerms = await this.expandSearchTerms(
        searchTerms,
        config.expansionRules
      );
      const semanticMatches = this.findSemanticMatches(
        templateTerms,
        expandedTerms
      );

      if (semanticMatches.length > 0) {
        const semanticScore =
          (semanticMatches.length / searchTerms.length) * 0.8; // Discount for expansion
        if (semanticScore > bestScore) {
          bestScore = semanticScore;
          bestConfidence = 0.75;
          bestExplanation = {
            type: 'semantic',
            matches: semanticMatches,
            expanded: expandedTerms,
          };
          businessValue =
            this.calculateBusinessValue(
              semanticMatches,
              config.dimension,
              userContext
            ) * 0.8;
        }
      }
    }

    // 3. Fuzzy/Partial Matching (Lowest Priority)
    if (config.matchingStrategy === 'flexible') {
      const partialMatches = this.findPartialMatches(
        templateTerms,
        searchTerms
      );
      if (partialMatches.length > 0) {
        const partialScore = (partialMatches.length / searchTerms.length) * 0.6;
        if (partialScore > bestScore) {
          bestScore = partialScore;
          bestConfidence = 0.6;
          bestExplanation = { type: 'partial', matches: partialMatches };
          businessValue =
            this.calculateBusinessValue(
              partialMatches,
              config.dimension,
              userContext
            ) * 0.6;
        }
      }
    }

    return {
      score: bestScore,
      confidence: bestConfidence,
      explanation: bestExplanation,
      businessValue,
    };
  }

  private async expandSearchTerms(
    terms: string[],
    expansionRules: string[]
  ): Promise<string[]> {
    const expanded = new Set(terms);

    for (const term of terms) {
      for (const rule of expansionRules) {
        const expansions = await this.applyExpansionRule(term, rule);
        expansions.forEach(exp => expanded.add(exp));
      }
    }

    return Array.from(expanded);
  }

  private async applyExpansionRule(
    term: string,
    rule: string
  ): Promise<string[]> {
    switch (rule) {
      case 'industry_hierarchy':
        return this.getIndustryHierarchy(term);
      case 'style_hierarchy':
        return this.getStyleHierarchy(term);
      case 'use_case_expansion':
        return this.getUseCaseExpansions(term);
      case 'semantic_expansion':
        return this.getSemanticExpansions(term);
      default:
        return [];
    }
  }

  private calculateBusinessValue(
    matchedTerms: string[],
    dimension: string,
    userContext?: UserContext
  ): number {
    // Business value calculation based on:
    // 1. Commercial potential of matched terms
    // 2. User's purchasing history/tier
    // 3. Market demand for these combinations
    // 4. Creator revenue potential

    let value = 0;

    // High-value terms in each dimension
    const highValueTerms = {
      industryDomain: ['gaming', 'marketing', 'e-commerce', 'technology'],
      applicationScenario: [
        'logo-design',
        'character-design',
        'product-visualization',
      ],
      artisticStyle: ['photorealistic', 'professional', 'commercial'],
      technicalParameters: ['4k', '8k', 'hdr', 'commercial-license'],
    };

    const dimensionHighValue =
      highValueTerms[dimension as keyof typeof highValueTerms] || [];
    const highValueMatches = matchedTerms.filter(term =>
      dimensionHighValue.some(hv => term.toLowerCase().includes(hv))
    );

    value += highValueMatches.length * 0.3;

    // User context bonus
    if (
      userContext?.membershipTier &&
      ['PROFESSIONAL', 'BUSINESS', 'ENTERPRISE'].includes(
        userContext.membershipTier
      )
    ) {
      value *= 1.2;
    }

    return Math.min(value, 1.0);
  }
}
```

### 1.3 Semantic Knowledge Base

```typescript
// Comprehensive semantic mapping for AI art terminology
const SEMANTIC_KNOWLEDGE_BASE = {
  // Industry Domain Hierarchies
  industryHierarchy: {
    entertainment: ['gaming', 'film', 'animation', 'media', 'streaming'],
    marketing: ['advertising', 'branding', 'social-media', 'content-marketing'],
    technology: ['software', 'ai', 'blockchain', 'fintech', 'saas'],
    creative: ['design', 'art', 'illustration', 'photography', 'publishing'],
  },

  // Artistic Style Relationships
  styleRelationships: {
    realistic: [
      'photorealistic',
      'hyperrealistic',
      'lifelike',
      'natural',
      'authentic',
    ],
    cyberpunk: ['futuristic', 'neon', 'tech-noir', 'dystopian', 'sci-fi'],
    fantasy: ['magical', 'mythical', 'ethereal', 'enchanted', 'mystical'],
    minimalist: ['clean', 'simple', 'geometric', 'modern', 'sleek'],
    vintage: ['retro', 'classic', 'nostalgic', 'antique', 'historical'],
  },

  // Application Scenario Workflows
  workflowMapping: {
    'character-design': [
      'concept-art',
      'game-character',
      'animation-character',
      'illustration',
    ],
    'logo-design': [
      'branding',
      'corporate-identity',
      'business-logo',
      'brand-mark',
    ],
    'product-visualization': [
      '3d-rendering',
      'product-mockup',
      'commercial-photography',
    ],
    'social-media': [
      'instagram-post',
      'facebook-banner',
      'twitter-header',
      'story-template',
    ],
  },

  // Technical Parameter Compatibility
  technicalCompatibility: {
    'high-resolution': ['4k', '8k', 'ultra-hd', 'print-ready'],
    'professional-quality': [
      'commercial-use',
      'high-quality',
      'professional-grade',
    ],
    'web-optimized': ['social-media-ready', 'responsive', 'mobile-friendly'],
  },

  // Subject Content Taxonomy
  contentTaxonomy: {
    person: ['human', 'character', 'portrait', 'figure', 'individual'],
    landscape: ['scenery', 'environment', 'nature', 'outdoor', 'vista'],
    object: ['product', 'item', 'artifact', 'still-life', 'prop'],
    abstract: ['conceptual', 'non-representational', 'artistic', 'expressive'],
  },

  // Emotional Atmosphere Mapping
  moodMapping: {
    dramatic: ['intense', 'powerful', 'striking', 'bold', 'dynamic'],
    peaceful: ['calm', 'serene', 'tranquil', 'relaxing', 'harmonious'],
    energetic: ['vibrant', 'lively', 'dynamic', 'active', 'spirited'],
    mysterious: ['enigmatic', 'dark', 'shadowy', 'secretive', 'intriguing'],
  },

  // Generation Model Compatibility
  modelCompatibility: {
    midjourney: ['mj', 'midjourney-v5', 'midjourney-v6'],
    'stable-diffusion': ['sd', 'automatic1111', 'comfyui', 'sd-xl'],
    'dall-e': ['dall-e-2', 'dall-e-3', 'openai'],
    'leonardo-ai': ['leonardo', 'phoenix', 'dreamshaper'],
  },
};

@Injectable()
export class SemanticExpansionService {
  async getIndustryHierarchy(term: string): Promise<string[]> {
    const normalized = term.toLowerCase();
    const expansions: string[] = [];

    // Direct children
    if (SEMANTIC_KNOWLEDGE_BASE.industryHierarchy[normalized]) {
      expansions.push(...SEMANTIC_KNOWLEDGE_BASE.industryHierarchy[normalized]);
    }

    // Reverse lookup for parents
    for (const [parent, children] of Object.entries(
      SEMANTIC_KNOWLEDGE_BASE.industryHierarchy
    )) {
      if (children.includes(normalized)) {
        expansions.push(parent);
        // Add siblings
        expansions.push(...children.filter(child => child !== normalized));
      }
    }

    return [...new Set(expansions)];
  }

  async getStyleHierarchy(term: string): Promise<string[]> {
    const normalized = term.toLowerCase();
    const expansions: string[] = [];

    if (SEMANTIC_KNOWLEDGE_BASE.styleRelationships[normalized]) {
      expansions.push(
        ...SEMANTIC_KNOWLEDGE_BASE.styleRelationships[normalized]
      );
    }

    // Reverse lookup
    for (const [style, variants] of Object.entries(
      SEMANTIC_KNOWLEDGE_BASE.styleRelationships
    )) {
      if (variants.includes(normalized)) {
        expansions.push(style);
        expansions.push(...variants.filter(v => v !== normalized).slice(0, 3)); // Limit siblings
      }
    }

    return [...new Set(expansions)];
  }

  async getUseCaseExpansions(term: string): Promise<string[]> {
    const normalized = term.toLowerCase();
    const expansions: string[] = [];

    if (SEMANTIC_KNOWLEDGE_BASE.workflowMapping[normalized]) {
      expansions.push(...SEMANTIC_KNOWLEDGE_BASE.workflowMapping[normalized]);
    }

    return [...new Set(expansions)];
  }
}
```

## Phase 2: Vector-Based Fallback Search

### 2.1 OpenAI Embedding Integration

```typescript
interface VectorSearchConfig {
  model: 'text-embedding-ada-002';
  dimensions: 1536;
  maxTokens: 8191;
  batchSize: 100;
  similarityThreshold: 0.8;
  maxResults: 50;
  cacheEnabled: true;
  cacheTTL: 86400; // 24 hours
  fallbackEnabled: true;
}

@Injectable()
export class VectorSearchService {
  private readonly config: VectorSearchConfig;
  private readonly rateLimiter: RateLimiter;
  private readonly costTracker: CostTracker;

  constructor(
    private readonly openai: OpenAI,
    private readonly cacheService: CacheService,
    private readonly metricsService: MetricsService
  ) {
    this.config = {
      model: 'text-embedding-ada-002',
      dimensions: 1536,
      maxTokens: 8191,
      batchSize: 100,
      similarityThreshold: 0.8,
      maxResults: 50,
      cacheEnabled: true,
      cacheTTL: 86400,
      fallbackEnabled: true,
    };

    this.rateLimiter = new RateLimiter({
      tokensPerMinute: 150000, // OpenAI rate limit
      requestsPerMinute: 3000,
    });

    this.costTracker = new CostTracker();
  }

  async performVectorSearch(
    searchCriteria: SearchCriteriaDto,
    userContext?: UserContext
  ): Promise<VectorSearchResult[]> {
    const startTime = Date.now();

    try {
      // 1. Generate query embedding
      const queryEmbedding = await this.generateQueryEmbedding(searchCriteria);

      // 2. Perform similarity search
      const similarTemplates = await this.findSimilarTemplates(
        queryEmbedding,
        searchCriteria,
        userContext
      );

      // 3. Apply post-filters
      const filteredResults = await this.applyPostFilters(
        similarTemplates,
        searchCriteria,
        userContext
      );

      // 4. Track metrics
      const duration = Date.now() - startTime;
      this.metricsService.recordVectorSearch(
        duration,
        filteredResults.length,
        'success'
      );

      return filteredResults;
    } catch (error) {
      const duration = Date.now() - startTime;
      this.metricsService.recordVectorSearch(duration, 0, 'error');

      if (this.config.fallbackEnabled) {
        return this.performFallbackSearch(searchCriteria, userContext);
      }

      throw error;
    }
  }

  private async generateQueryEmbedding(
    criteria: SearchCriteriaDto
  ): Promise<number[]> {
    // Construct comprehensive query text from all criteria
    const queryText = this.constructQueryText(criteria);

    // Check cache first
    const cacheKey = `embedding:query:${this.hashQuery(queryText)}`;
    if (this.config.cacheEnabled) {
      const cached = await this.cacheService.get(cacheKey);
      if (cached) return JSON.parse(cached);
    }

    // Rate limiting check
    await this.rateLimiter.acquire(this.estimateTokens(queryText));

    // Generate embedding via OpenAI
    const response = await this.openai.embeddings.create({
      model: this.config.model,
      input: queryText,
    });

    const embedding = response.data[0].embedding;

    // Cache result
    if (this.config.cacheEnabled) {
      await this.cacheService.set(
        cacheKey,
        JSON.stringify(embedding),
        this.config.cacheTTL
      );
    }

    // Track cost
    this.costTracker.recordEmbeddingCost(this.estimateTokens(queryText));

    return embedding;
  }

  private constructQueryText(criteria: SearchCriteriaDto): string {
    const parts: string[] = [];

    // Primary text query
    if (criteria.query) {
      parts.push(criteria.query);
    }

    // Tag dimensions converted to natural language
    if (criteria.industryDomain?.length) {
      parts.push(`Industry: ${criteria.industryDomain.join(', ')}`);
    }

    if (criteria.applicationScenario?.length) {
      parts.push(`Use case: ${criteria.applicationScenario.join(', ')}`);
    }

    if (criteria.artisticStyle?.length) {
      parts.push(`Style: ${criteria.artisticStyle.join(', ')}`);
    }

    if (criteria.subjectContent?.length) {
      parts.push(`Subject: ${criteria.subjectContent.join(', ')}`);
    }

    if (criteria.technicalParameters?.length) {
      parts.push(`Technical: ${criteria.technicalParameters.join(', ')}`);
    }

    if (criteria.emotionalAtmosphere?.length) {
      parts.push(`Mood: ${criteria.emotionalAtmosphere.join(', ')}`);
    }

    if (criteria.generationModel?.length) {
      parts.push(`Compatible with: ${criteria.generationModel.join(', ')}`);
    }

    return parts.join('. ');
  }

  private async findSimilarTemplates(
    queryEmbedding: number[],
    criteria: SearchCriteriaDto,
    userContext?: UserContext
  ): Promise<VectorSearchResult[]> {
    // PostgreSQL vector similarity query using pgvector
    const query = `
      WITH template_permissions AS (
        SELECT 
          t.id,
          t.title,
          t.description,
          t.prompt_text,
          t.creator_id,
          t.category_id,
          t.visibility,
          t.moderation_status,
          t.is_public,
          t.price_usd,
          t.rating,
          t.usage_count,
          t.metadata,
          t.created_at,
          e.embedding,
          (1 - (e.embedding <=> $1::vector)) as similarity_score
        FROM prompt_templates t
        JOIN template_embeddings e ON t.id = e.template_id
        WHERE 
          t.is_active = true
          AND t.moderation_status IN ('APPROVED', 'AUTO_APPROVED')
          AND e.embedding_type = 'COMBINED'
          AND (1 - (e.embedding <=> $1::vector)) >= $2
          ${this.buildPermissionFilter(userContext)}
          ${this.buildCriteriaFilter(criteria)}
      )
      SELECT * FROM template_permissions
      ORDER BY similarity_score DESC
      LIMIT $3
    `;

    const params = [
      JSON.stringify(queryEmbedding),
      this.config.similarityThreshold,
      this.config.maxResults,
    ];

    const results = await this.executeVectorQuery(query, params);

    return results.map((row: any) => ({
      templateId: row.id,
      title: row.title,
      description: row.description,
      promptText: row.prompt_text,
      creatorId: row.creator_id,
      categoryId: row.category_id,
      visibility: row.visibility,
      rating: parseFloat(row.rating),
      usageCount: parseInt(row.usage_count),
      priceUSD: row.price_usd ? parseFloat(row.price_usd) : undefined,
      metadata: row.metadata,
      similarityScore: parseFloat(row.similarity_score),
      searchType: 'vector' as const,
      createdAt: row.created_at,
    }));
  }

  private buildPermissionFilter(userContext?: UserContext): string {
    if (!userContext) {
      return "AND t.visibility = 'PUBLIC' AND t.is_public = true";
    }

    // Admin and moderators see everything
    if (['ADMIN', 'MODERATOR'].includes(userContext.role)) {
      return '';
    }

    // Users see public + their own + tier-appropriate content
    const tierFilter = this.buildTierFilter(userContext.membershipTier);
    return `
      AND (
        (t.visibility = 'PUBLIC' AND t.is_public = true)
        OR t.creator_id = '${userContext.userId}'
        ${tierFilter}
      )
    `;
  }

  private buildTierFilter(membershipTier?: string): string {
    const tierHierarchy = {
      FREE: ['PUBLIC'],
      STARTER: ['PUBLIC', 'PREMIUM'],
      PROFESSIONAL: ['PUBLIC', 'PREMIUM', 'PROFESSIONAL'],
      BUSINESS: ['PUBLIC', 'PREMIUM', 'PROFESSIONAL', 'BUSINESS'],
      ENTERPRISE: [
        'PUBLIC',
        'PREMIUM',
        'PROFESSIONAL',
        'BUSINESS',
        'ENTERPRISE',
      ],
    };

    const allowedVisibilities = tierHierarchy[
      membershipTier as keyof typeof tierHierarchy
    ] || ['PUBLIC'];

    return `OR t.visibility IN (${allowedVisibilities.map(v => `'${v}'`).join(', ')})`;
  }

  private async performFallbackSearch(
    criteria: SearchCriteriaDto,
    userContext?: UserContext
  ): Promise<VectorSearchResult[]> {
    // Fallback to keyword-based search when vector search fails
    // This ensures the system remains functional even during OpenAI outages

    const keywordQuery = this.buildKeywordQuery(criteria);

    const query = `
      SELECT 
        id, title, description, prompt_text, creator_id, category_id,
        visibility, rating, usage_count, price_usd, metadata, created_at,
        ts_rank(search_vector, plainto_tsquery($1)) as relevance_score
      FROM prompt_templates
      WHERE 
        is_active = true
        AND moderation_status IN ('APPROVED', 'AUTO_APPROVED')
        AND search_vector @@ plainto_tsquery($1)
        ${this.buildPermissionFilter(userContext)}
      ORDER BY relevance_score DESC
      LIMIT $2
    `;

    const results = await this.executeQuery(query, [
      keywordQuery,
      this.config.maxResults,
    ]);

    return results.map((row: any) => ({
      templateId: row.id,
      title: row.title,
      description: row.description,
      promptText: row.prompt_text,
      creatorId: row.creator_id,
      categoryId: row.category_id,
      visibility: row.visibility,
      rating: parseFloat(row.rating),
      usageCount: parseInt(row.usage_count),
      priceUSD: row.price_usd ? parseFloat(row.price_usd) : undefined,
      metadata: row.metadata,
      similarityScore: parseFloat(row.relevance_score) * 0.7, // Discount for fallback
      searchType: 'fallback_keyword' as const,
      createdAt: row.created_at,
    }));
  }
}
```

## Phase 3: Multi-Signal Ranking Algorithm

### 3.1 Comprehensive Signal Collection

```typescript
interface RankingSignals {
  // Relevance Signals (40% base weight)
  tagMatchScore: number; // Tag-based relevance
  titleMatchScore: number; // Title keyword relevance
  descriptionMatchScore: number; // Description relevance
  promptMatchScore: number; // Prompt text relevance
  semanticSimilarity: number; // Vector similarity score

  // Quality Signals (25% base weight)
  templateRating: number; // User ratings (1-5)
  ratingReliability: number; // Rating count reliability factor
  moderationQuality: number; // AI quality assessment
  creatorReputation: number; // Creator's overall performance
  contentCompleteness: number; // Metadata completeness

  // Popularity Signals (20% base weight)
  usageCount: number; // Total historical usage
  recentUsageVelocity: number; // Usage trend (7-day velocity)
  purchaseConversionRate: number; // Purchase success rate
  userReturnRate: number; // Users who return to this template
  trendingScore: number; // Velocity-based trending indicator

  // Freshness Signals (10% base weight)
  recencyScore: number; // Template age factor
  updateRecency: number; // Last update recency
  versionActivity: number; // Version update frequency

  // Commercial Signals (5% base weight)
  pricingAppeal: number; // Price attractiveness for user tier
  commercialViability: number; // Revenue potential
  competitivePosition: number; // Position vs similar templates

  // Personalization Signals (Dynamic weight)
  userAffinityScore: number; // User's historical preferences
  creatorFollowBonus: number; // User follows this creator
  categoryPreference: number; // User's category preferences
  styleAlignment: number; // User's style preferences
  diversityPenalty: number; // Penalty for over-similar results
}

@Injectable()
export class MultiSignalRankingService {
  async rankSearchResults(
    searchResults: (TagSearchResult | VectorSearchResult)[],
    searchCriteria: SearchCriteriaDto,
    userContext?: UserContext,
    searchContext?: SearchContext
  ): Promise<RankedSearchResult[]> {
    // 1. Collect all ranking signals for each template
    const signalPromises = searchResults.map(async result => {
      const signals = await this.collectRankingSignals(
        result,
        searchCriteria,
        userContext
      );
      return { result, signals };
    });

    const resultsWithSignals = await Promise.all(signalPromises);

    // 2. Calculate final ranking scores
    const rankedResults = resultsWithSignals.map(({ result, signals }) => {
      const rankingScore = this.calculateFinalScore(
        signals,
        userContext,
        searchContext
      );
      const explanation = this.generateRankingExplanation(
        signals,
        rankingScore
      );

      return {
        ...result,
        rankingScore,
        signals,
        explanation,
        searchContext: searchContext?.type || 'unknown',
      };
    });

    // 3. Apply final sorting and diversity optimization
    const sortedResults = this.applyFinalSorting(rankedResults, userContext);

    // 4. Apply diversity optimization
    const diversifiedResults = this.applyDiversityOptimization(
      sortedResults,
      userContext
    );

    return diversifiedResults.map((result, index) => ({
      ...result,
      rank: index + 1,
      isPersonalized: !!userContext,
    }));
  }

  private async collectRankingSignals(
    result: TagSearchResult | VectorSearchResult,
    criteria: SearchCriteriaDto,
    userContext?: UserContext
  ): Promise<RankingSignals> {
    const [
      relevanceSignals,
      qualitySignals,
      popularitySignals,
      freshnessSignals,
      commercialSignals,
      personalizationSignals,
    ] = await Promise.all([
      this.calculateRelevanceSignals(result, criteria),
      this.calculateQualitySignals(result),
      this.calculatePopularitySignals(result),
      this.calculateFreshnessSignals(result),
      this.calculateCommercialSignals(result, userContext),
      this.calculatePersonalizationSignals(result, userContext),
    ]);

    return {
      ...relevanceSignals,
      ...qualitySignals,
      ...popularitySignals,
      ...freshnessSignals,
      ...commercialSignals,
      ...personalizationSignals,
    };
  }

  private async calculateRelevanceSignals(
    result: TagSearchResult | VectorSearchResult,
    criteria: SearchCriteriaDto
  ): Promise<Partial<RankingSignals>> {
    const signals: Partial<RankingSignals> = {};

    // Tag match score (primary relevance signal)
    if ('tagMatchScore' in result) {
      signals.tagMatchScore = result.tagMatchScore;
    } else {
      // For vector search results, estimate tag match
      signals.tagMatchScore = await this.estimateTagMatchFromVector(
        result,
        criteria
      );
    }

    // Text relevance scores
    if (criteria.query) {
      signals.titleMatchScore = this.calculateTextMatch(
        result.title,
        criteria.query
      );
      signals.descriptionMatchScore = this.calculateTextMatch(
        result.description || '',
        criteria.query
      );
      signals.promptMatchScore = this.calculateTextMatch(
        result.promptText,
        criteria.query
      );
    } else {
      signals.titleMatchScore = 0.5; // Neutral score when no text query
      signals.descriptionMatchScore = 0.5;
      signals.promptMatchScore = 0.5;
    }

    // Semantic similarity score
    if ('similarityScore' in result) {
      signals.semanticSimilarity = result.similarityScore;
    } else {
      signals.semanticSimilarity = 0.7; // Estimated for tag-based results
    }

    return signals;
  }

  private async calculateQualitySignals(
    result: TagSearchResult | VectorSearchResult
  ): Promise<Partial<RankingSignals>> {
    // Template rating with reliability adjustment
    const templateRating = this.normalizeRating(result.rating);
    const ratingReliability = this.calculateRatingReliability(result);

    // Moderation quality score
    const moderationQuality = result.metadata?.qualityScore || 0.7;

    // Creator reputation
    const creatorReputation = await this.getCreatorReputation(result.creatorId);

    // Content completeness
    const contentCompleteness = this.assessContentCompleteness(result);

    return {
      templateRating,
      ratingReliability,
      moderationQuality,
      creatorReputation,
      contentCompleteness,
    };
  }

  private async calculatePopularitySignals(
    result: TagSearchResult | VectorSearchResult
  ): Promise<Partial<RankingSignals>> {
    // Normalize usage count (log scale)
    const usageCount =
      Math.log10(Math.max(result.usageCount, 1)) / Math.log10(10000); // Normalize to 10k max

    // Recent usage velocity
    const recentUsageVelocity = await this.calculateUsageVelocity(
      result.templateId
    );

    // Purchase conversion rate (for paid templates)
    const purchaseConversionRate = result.priceUSD
      ? await this.calculatePurchaseConversion(result.templateId)
      : 1.0; // Free templates get full score

    // User return rate
    const userReturnRate = await this.calculateUserReturnRate(
      result.templateId
    );

    // Trending score based on velocity
    const trendingScore = this.calculateTrendingScore(
      recentUsageVelocity,
      result.createdAt
    );

    return {
      usageCount: Math.min(usageCount, 1.0),
      recentUsageVelocity,
      purchaseConversionRate,
      userReturnRate,
      trendingScore,
    };
  }

  private calculateFinalScore(
    signals: RankingSignals,
    userContext?: UserContext,
    searchContext?: SearchContext
  ): number {
    // Dynamic weight adjustment based on context
    const weights = this.getContextualWeights(userContext, searchContext);

    // Calculate component scores
    const relevanceScore =
      signals.tagMatchScore * 0.35 +
      signals.titleMatchScore * 0.25 +
      signals.descriptionMatchScore * 0.15 +
      signals.promptMatchScore * 0.15 +
      signals.semanticSimilarity * 0.1;

    const qualityScore =
      signals.templateRating * 0.35 +
      signals.moderationQuality * 0.25 +
      signals.creatorReputation * 0.2 +
      signals.ratingReliability * 0.1 +
      signals.contentCompleteness * 0.1;

    const popularityScore =
      signals.usageCount * 0.25 +
      signals.recentUsageVelocity * 0.25 +
      signals.trendingScore * 0.2 +
      signals.purchaseConversionRate * 0.15 +
      signals.userReturnRate * 0.15;

    const freshnessScore =
      signals.recencyScore * 0.5 +
      signals.updateRecency * 0.3 +
      signals.versionActivity * 0.2;

    const commercialScore =
      signals.pricingAppeal * 0.5 +
      signals.commercialViability * 0.3 +
      signals.competitivePosition * 0.2;

    // Personalization boost
    let personalizationMultiplier = 1.0;
    if (userContext && signals.userAffinityScore > 0) {
      personalizationMultiplier =
        1.0 +
        (signals.userAffinityScore * 0.15 +
          signals.creatorFollowBonus * 0.1 +
          signals.categoryPreference * 0.08 +
          signals.styleAlignment * 0.07);
    }

    // Diversity penalty
    const diversityAdjustment = 1.0 - (signals.diversityPenalty || 0);

    // Final weighted score
    const baseScore =
      relevanceScore * weights.relevance +
      qualityScore * weights.quality +
      popularityScore * weights.popularity +
      freshnessScore * weights.freshness +
      commercialScore * weights.commercial;

    const finalScore =
      baseScore * personalizationMultiplier * diversityAdjustment;

    return Math.min(Math.max(finalScore, 0), 1.0);
  }

  private getContextualWeights(
    userContext?: UserContext,
    searchContext?: SearchContext
  ): WeightConfiguration {
    // Default weights
    let weights = {
      relevance: 0.4,
      quality: 0.25,
      popularity: 0.2,
      freshness: 0.1,
      commercial: 0.05,
    };

    // Adjust based on user tier
    if (userContext?.membershipTier) {
      switch (userContext.membershipTier) {
        case 'FREE':
          // Free users prefer popular, high-quality content
          weights = {
            relevance: 0.35,
            quality: 0.3,
            popularity: 0.25,
            freshness: 0.05,
            commercial: 0.05,
          };
          break;
        case 'PROFESSIONAL':
        case 'BUSINESS':
        case 'ENTERPRISE':
          // Professional users prefer relevance and quality over popularity
          weights = {
            relevance: 0.45,
            quality: 0.3,
            popularity: 0.15,
            freshness: 0.05,
            commercial: 0.05,
          };
          break;
      }
    }

    // Adjust based on search context
    if (searchContext?.type === 'vector') {
      // Vector search emphasizes semantic relevance
      weights.relevance += 0.05;
      weights.popularity -= 0.05;
    }

    // Apply A/B testing variations
    const experiment = this.getActiveExperiment(userContext?.userId);
    if (experiment) {
      weights = { ...weights, ...experiment.weights };
    }

    return weights;
  }
}
```

## Current Implementation Analysis

### Strengths of Current Implementation

1. **✅ Solid Foundation**
   - JSONB-based tag filtering is correctly implemented
   - Basic relevance scoring with popularity boost
   - Proper TypeScript typing and validation
   - Clean separation of concerns

2. **✅ Performance Optimizations**
   - Efficient JSONB queries using PostgreSQL operators
   - Proper database indexing strategy
   - Batch processing considerations

3. **✅ Extensible Architecture**
   - Service-based design allows for easy enhancement
   - Clear interfaces for different search types
   - Configurable weight parameters

### Critical Gaps and Required Improvements

1. **❌ Missing Vector Search Integration**

   ```typescript
   // CURRENT: No vector search fallback
   // NEEDED: Full OpenAI embedding integration with fallback
   ```

2. **❌ Oversimplified Ranking Algorithm**

   ```typescript
   // CURRENT: Basic tag matching + popularity boost
   const popularityBoost =
     (template.usageCount / 1000) * (weights.popularityBoost || 0.1);
   totalScore += Math.min(popularityBoost, 0.2);

   // NEEDED: Multi-signal ranking with business intelligence
   ```

3. **❌ Limited Semantic Understanding**

   ```typescript
   // CURRENT: Hardcoded semantic groups
   const semanticGroups = {
     cyberpunk: ['futuristic', 'neon', 'dystopian', 'tech', 'digital'],
     // ... limited mappings
   };

   // NEEDED: Comprehensive semantic knowledge base with hierarchies
   ```

4. **❌ No Business Logic Integration**
   - Missing creator reputation calculations
   - No pricing appeal algorithms
   - No commercial viability assessments
   - No personalization based on user behavior

5. **❌ Insufficient Quality Signals**
   - Only basic rating consideration
   - Missing moderation quality scores
   - No content completeness assessment
   - No trending detection algorithms

6. **❌ No Permission-Aware Search**

   ```typescript
   // CURRENT: Basic public/private filtering
   if (criteria.isPublic !== undefined) {
     queryBuilder.andWhere('template.isPublic = :isPublic', {
       isPublic: criteria.isPublic,
     });
   }

   // NEEDED: Complex permission matrix with membership tiers
   ```

### Implementation Priority Recommendations

#### Phase 1: Critical Business Requirements (Weeks 1-2)

1. **Implement Multi-Signal Ranking**
   - Creator reputation system
   - Usage velocity tracking
   - Quality signal collection
   - Business value calculations

2. **Add Permission-Aware Search**
   - Membership tier filtering
   - Role-based access control
   - Commercial template logic

#### Phase 2: Advanced Search Capabilities (Weeks 3-4)

1. **Vector Search Integration**
   - OpenAI embedding generation
   - Similarity search with pgvector
   - Fallback mechanisms
   - Cost optimization

2. **Enhanced Semantic Understanding**
   - Comprehensive knowledge base
   - Hierarchical tag relationships
   - Domain-specific expansions

#### Phase 3: Personalization and Optimization (Weeks 5-6)

1. **User Personalization**
   - Behavioral preference tracking
   - Creator following system
   - Search result diversity
   - A/B testing framework

2. **Performance and Monitoring**
   - Search analytics
   - Performance optimization
   - Cost monitoring
   - Quality metrics

### Recommended Next Actions

1. **Immediate (This Sprint)**
   - Implement multi-signal ranking service
   - Add creator reputation calculations
   - Enhance permission filtering

2. **Next Sprint**
   - Integrate OpenAI embeddings
   - Build semantic knowledge base
   - Add usage velocity tracking

3. **Following Sprint**
   - Implement personalization layer
   - Add A/B testing framework
   - Optimize performance and caching

The current implementation provides a solid foundation but needs significant
enhancement to meet business requirements for a competitive AI prompt
marketplace. The proposed improvements will transform it from a basic search
into a sophisticated discovery engine that drives user engagement and creator
revenue.
