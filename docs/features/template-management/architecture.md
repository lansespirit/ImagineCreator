# Template Management System - Architecture

## System Architecture Overview

The Template Management System is designed as a microservice within the
ImagineCreator platform, following domain-driven design principles with clear
separation of concerns, event-driven communication, and scalable data management
patterns.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                        Template Management Service                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                              API Layer                                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │
│  │ Template    │  │ Search      │  │ Moderation  │  │ Analytics   │      │
│  │ Controller  │  │ Controller  │  │ Controller  │  │ Controller  │      │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘      │
├─────────────────────────────────────────────────────────────────────────────┤
│                           Business Logic Layer                             │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │
│  │ Template    │  │ Search      │  │ Moderation  │  │ Embedding   │      │
│  │ Service     │  │ Service     │  │ Service     │  │ Service     │      │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘      │
├─────────────────────────────────────────────────────────────────────────────┤
│                            Data Access Layer                               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │
│  │ Template    │  │ Embedding   │  │ Moderation  │  │ Analytics   │      │
│  │ Repository  │  │ Repository  │  │ Repository  │  │ Repository  │      │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘      │
├─────────────────────────────────────────────────────────────────────────────┤
│                              Data Layer                                    │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐      │
│  │ PostgreSQL  │  │ Redis       │  │ OpenAI      │  │ Kafka       │      │
│  │ Database    │  │ Cache       │  │ Embeddings  │  │ Events      │      │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘      │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Core Components

### 1. API Controllers

#### TemplateController

**Responsibilities**:

- Handle HTTP requests for template CRUD operations
- Input validation and sanitization
- Authentication and authorization checks
- Response formatting and error handling

**Key Endpoints**:

```typescript
@Controller('api/templates')
export class TemplateController {
  @Post()
  @UseGuards(JwtAuthGuard)
  async createTemplate(@Body() createTemplateDto: CreateTemplateDto)

  @Get(':id')
  @UseGuards(OptionalAuthGuard)
  async getTemplate(@Param('id') id: string, @User() user: UserDto)

  @Put(':id')
  @UseGuards(JwtAuthGuard, OwnershipGuard)
  async updateTemplate(@Param('id') id: string, @Body() updateDto: UpdateTemplateDto)

  @Delete(':id')
  @UseGuards(JwtAuthGuard, OwnershipGuard)
  async deleteTemplate(@Param('id') id: string)
}
```

#### SearchController

**Responsibilities**:

- Advanced search with semantic similarity
- Tag-based filtering and discovery
- Search suggestions and auto-completion
- Performance metrics collection

**Key Features**:

```typescript
@Controller('api/templates/search')
export class SearchController {
  @Post()
  async advancedSearch(@Body() searchDto: TemplateSearchDto)

  @Post('similar')
  async findSimilarTemplates(@Body() similarDto: SimilarTemplatesDto)

  @Get('suggestions')
  async getSearchSuggestions(@Query('query') query: string)

  @Get('trending')
  async getTrendingTemplates(@Query() paginationDto: PaginationDto)
}
```

#### ModerationController

**Responsibilities**:

- Content moderation workflow management
- AI-powered content analysis
- Human review queue operations
- Community reporting system

### 2. Business Logic Services

#### TemplateService

**Core Business Logic**:

```typescript
@Injectable()
export class TemplateService {
  async createTemplate(
    userId: string,
    createDto: CreateTemplateDto
  ): Promise<PromptTemplate> {
    // 1. Validate input data
    // 2. Apply business rules
    // 3. Generate initial embedding
    // 4. Submit for moderation
    // 5. Save to database
    // 6. Emit creation event
  }

  async updateTemplate(
    id: string,
    userId: string,
    updateDto: UpdateTemplateDto
  ): Promise<PromptTemplate> {
    // 1. Verify ownership
    // 2. Create new version
    // 3. Update embeddings if content changed
    // 4. Re-submit for moderation if needed
    // 5. Update database
    // 6. Emit update event
  }

  async getTemplateWithPermissions(
    id: string,
    user?: UserDto
  ): Promise<TemplateResponseDto> {
    // 1. Fetch template from database
    // 2. Check access permissions
    // 3. Track usage analytics
    // 4. Format response with user context
  }
}
```

#### IntelligentSearchService

**Search Architecture**:

```typescript
@Injectable()
export class IntelligentSearchService {
  async semanticSearch(
    query: string,
    options: SearchOptions
  ): Promise<SearchResult[]> {
    // 1. Generate query embedding
    // 2. Perform vector similarity search
    // 3. Apply filters and permissions
    // 4. Rank by relevance and popularity
    // 5. Cache results for performance
  }

  async multiDimensionalFilter(
    criteria: SearchCriteriaDto
  ): Promise<SearchResult[]> {
    // 1. Build JSONB queries for tag dimensions
    // 2. Combine with other filters
    // 3. Execute optimized database query
    // 4. Calculate relevance scores
    // 5. Sort and paginate results
  }
}
```

#### EmbeddingService

**Embedding Management**:

```typescript
@Injectable()
export class EmbeddingService {
  async generateEmbeddings(
    template: PromptTemplate
  ): Promise<TemplateEmbedding[]> {
    // 1. Extract text content (title, description, prompt)
    // 2. Call OpenAI embedding API
    // 3. Store embeddings with metadata
    // 4. Cache for performance
    // 5. Update search indices
  }

  async calculateSimilarity(
    embedding1: number[],
    embedding2: number[]
  ): Promise<number> {
    // Cosine similarity calculation optimized for performance
  }

  async batchProcessEmbeddings(templates: PromptTemplate[]): Promise<void> {
    // Batch processing for efficiency and cost optimization
  }
}
```

#### ModerationService

**Content Quality Assurance**:

```typescript
@Injectable()
export class ModerationService {
  async moderateTemplate(template: PromptTemplate): Promise<ModerationReview> {
    // 1. AI content analysis
    // 2. Quality scoring
    // 3. Appropriateness checking
    // 4. Auto-approval or human queue
    // 5. Decision tracking
  }

  async processHumanReview(
    reviewId: string,
    decision: ModerationDecision
  ): Promise<void> {
    // 1. Update template status
    // 2. Record reviewer decision
    // 3. Notify template creator
    // 4. Update quality metrics
  }
}
```

### 3. Data Layer Architecture

#### Database Schema Design

**Primary Tables**:

```sql
-- Core template table with JSONB for flexible metadata
CREATE TABLE prompt_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    prompt_text TEXT NOT NULL,
    creator_id UUID NOT NULL,
    category_id UUID,
    visibility template_visibility_enum DEFAULT 'PRIVATE',
    moderation_status moderation_status_enum DEFAULT 'PENDING',
    is_public BOOLEAN DEFAULT true,
    price_usd DECIMAL(10,2),
    model_compatibility JSONB DEFAULT '[]',
    parameters JSONB DEFAULT '{}',
    metadata JSONB DEFAULT '{}',
    rating DECIMAL(3,2) DEFAULT 0,
    rating_count INTEGER DEFAULT 0,
    usage_count INTEGER DEFAULT 0,
    purchase_count INTEGER DEFAULT 0,
    current_version VARCHAR(50) DEFAULT '1.0.0',
    change_log TEXT,
    is_active BOOLEAN DEFAULT true,
    last_used_at TIMESTAMP,
    moderated_at TIMESTAMP,
    moderated_by UUID,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Embedding storage optimized for vector operations
CREATE TABLE template_embeddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID NOT NULL REFERENCES prompt_templates(id) ON DELETE CASCADE,
    embedding_type embedding_type_enum DEFAULT 'TITLE',
    original_text TEXT NOT NULL,
    embedding VECTOR(1536) NOT NULL,  -- OpenAI ada-002 dimensions
    model_version VARCHAR(50) DEFAULT 'text-embedding-ada-002',
    token_count INTEGER NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Version history for template evolution
CREATE TABLE template_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    template_id UUID NOT NULL REFERENCES prompt_templates(id) ON DELETE CASCADE,
    version VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    prompt_text TEXT NOT NULL,
    metadata JSONB DEFAULT '{}',
    change_log TEXT,
    change_type version_change_type_enum NOT NULL,
    previous_version_id UUID,
    is_active BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Performance Indexes**:

```sql
-- Core template queries
CREATE INDEX idx_templates_creator_id ON prompt_templates(creator_id);
CREATE INDEX idx_templates_category_id ON prompt_templates(category_id);
CREATE INDEX idx_templates_visibility ON prompt_templates(visibility);
CREATE INDEX idx_templates_moderation_status ON prompt_templates(moderation_status);
CREATE INDEX idx_templates_public ON prompt_templates(is_public);
CREATE INDEX idx_templates_rating ON prompt_templates(rating);
CREATE INDEX idx_templates_usage_count ON prompt_templates(usage_count);
CREATE INDEX idx_templates_created_at ON prompt_templates(created_at);

-- JSONB tag queries (GIN indexes for efficient JSONB operations)
CREATE INDEX idx_templates_metadata_tags ON prompt_templates USING GIN ((metadata->'tags'));
CREATE INDEX idx_templates_model_compatibility ON prompt_templates USING GIN (model_compatibility);

-- Embedding similarity search (using pgvector extension)
CREATE INDEX idx_embeddings_template_id ON template_embeddings(template_id);
CREATE INDEX idx_embeddings_type ON template_embeddings(embedding_type);
CREATE INDEX idx_embeddings_vector ON template_embeddings USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);

-- Version history queries
CREATE INDEX idx_versions_template_version ON template_versions(template_id, version);
CREATE INDEX idx_versions_created_at ON template_versions(created_at);
```

#### Caching Strategy

**Redis Cache Architecture**:

```typescript
interface CacheStrategy {
  // Template caching for frequently accessed content
  templateCache: {
    key: `template:${templateId}`;
    ttl: 3600; // 1 hour
    invalidation: 'on_update';
  };

  // Embedding cache for search performance
  embeddingCache: {
    key: `embedding:${templateId}:${type}`;
    ttl: 86400; // 24 hours
    invalidation: 'on_content_change';
  };

  // Search result caching
  searchCache: {
    key: `search:${hashOfCriteria}`;
    ttl: 1800; // 30 minutes
    invalidation: 'time_based';
  };

  // User permission cache
  permissionCache: {
    key: `permissions:${userId}:${templateId}`;
    ttl: 900; // 15 minutes
    invalidation: 'on_role_change';
  };
}
```

### 4. External Integrations

#### OpenAI Integration Architecture

```typescript
@Injectable()
export class OpenAIIntegrationService {
  private readonly client: OpenAI;
  private readonly rateLimiter: RateLimiter;
  private readonly costTracker: CostTracker;

  async generateEmbedding(text: string): Promise<number[]> {
    // 1. Rate limit check
    // 2. Token count validation
    // 3. API call with retry logic
    // 4. Cost tracking
    // 5. Result validation
  }

  async batchGenerateEmbeddings(texts: string[]): Promise<number[][]> {
    // Batch processing for cost efficiency
  }

  async analyzeContent(content: string): Promise<ContentAnalysis> {
    // Content quality and appropriateness analysis
  }
}
```

#### Event-Driven Architecture

```typescript
// Kafka event patterns
interface TemplateEvents {
  'template.created': {
    templateId: string;
    creatorId: string;
    metadata: TemplateMetadata;
  };

  'template.updated': {
    templateId: string;
    changes: FieldChange[];
    newVersion: string;
  };

  'template.moderated': {
    templateId: string;
    status: ModerationStatus;
    reviewerId?: string;
  };

  'template.purchased': {
    templateId: string;
    buyerId: string;
    amount: number;
  };
}

@EventPattern('template.created')
async handleTemplateCreated(data: TemplateEvents['template.created']) {
  // 1. Generate embeddings
  // 2. Submit for moderation
  // 3. Update analytics
  // 4. Notify relevant services
}
```

## Data Flow Patterns

### 1. Template Creation Flow

```mermaid
sequenceDiagram
    User->>+TemplateController: POST /api/templates
    TemplateController->>+TemplateService: createTemplate()
    TemplateService->>+ValidationService: validateInput()
    TemplateService->>+TemplateRepository: save()
    TemplateService->>+EmbeddingService: generateEmbeddings()
    EmbeddingService->>+OpenAI: createEmbedding()
    OpenAI-->>-EmbeddingService: embedding[]
    EmbeddingService->>+EmbeddingRepository: save()
    TemplateService->>+ModerationService: submitForReview()
    TemplateService->>+EventBus: emit('template.created')
    TemplateService-->>-TemplateController: PromptTemplate
    TemplateController-->>-User: 201 Created
```

### 2. Semantic Search Flow

```mermaid
sequenceDiagram
    User->>+SearchController: POST /api/templates/search
    SearchController->>+SearchService: semanticSearch()
    SearchService->>+EmbeddingService: generateQueryEmbedding()
    EmbeddingService->>+OpenAI: createEmbedding()
    OpenAI-->>-EmbeddingService: embedding[]
    SearchService->>+Cache: checkSearchCache()
    alt Cache Hit
        Cache-->>SearchService: cached results
    else Cache Miss
        SearchService->>+SearchRepository: vectorSimilarityQuery()
        SearchRepository-->>-SearchService: raw results
        SearchService->>+PermissionService: filterByPermissions()
        SearchService->>+RankingService: calculateRelevanceScores()
        SearchService->>+Cache: storeResults()
    end
    SearchService-->>-SearchController: SearchResult[]
    SearchController-->>-User: 200 OK
```

### 3. Moderation Workflow

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> AIAnalysis : Auto Process
    AIAnalysis --> AutoApproved : Confidence >= 0.95
    AIAnalysis --> ManualReview : Confidence < 0.95
    AIAnalysis --> Flagged : Content Issues
    ManualReview --> Approved : Human Approval
    ManualReview --> Rejected : Human Rejection
    Flagged --> UnderReview : Escalation
    UnderReview --> Approved : Resolution
    UnderReview --> Rejected : Final Decision
    Rejected --> Appeal : Creator Appeal
    Appeal --> ManualReview : Re-review
    AutoApproved --> [*]
    Approved --> [*]
    Rejected --> [*]
```

## Scalability Architecture

### 1. Horizontal Scaling Strategy

```typescript
interface ScalabilityConfig {
  // Service instances
  templateService: {
    minInstances: 2;
    maxInstances: 10;
    autoScaling: {
      cpuThreshold: 70;
      memoryThreshold: 80;
      requestRate: 1000; // per minute
    };
  };

  // Database scaling
  database: {
    readReplicas: 3;
    shardingStrategy: 'by_creator_id';
    connectionPooling: {
      min: 10;
      max: 100;
      acquireTimeout: 30000;
    };
  };

  // Cache scaling
  cache: {
    redisCluster: true;
    nodes: 6;
    replicationFactor: 2;
    maxMemory: '4gb';
  };
}
```

### 2. Performance Optimization

**Query Optimization**:

```sql
-- Optimized search query with proper indexing
EXPLAIN (ANALYZE, BUFFERS)
SELECT t.*, e.embedding
FROM prompt_templates t
LEFT JOIN template_embeddings e ON t.id = e.template_id
WHERE t.is_public = true
  AND t.moderation_status IN ('APPROVED', 'AUTO_APPROVED')
  AND t.metadata->'tags'->>'industryDomain' @> '["gaming"]'
  AND e.embedding <-> $1 < 0.2  -- Cosine distance threshold
ORDER BY (e.embedding <-> $1), t.rating DESC, t.usage_count DESC
LIMIT 20;
```

**Connection Pooling**:

```typescript
// TypeORM configuration for high performance
const dataSourceConfig: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  extra: {
    connectionLimit: 100,
    acquireTimeoutMillis: 30000,
    idleTimeoutMillis: 180000,
    reapIntervalMillis: 10000,
    createRetryIntervalMillis: 200,
    createTimeoutMillis: 30000,
  },
  synchronize: false,
  logging: ['error', 'warn'],
  logger: new PostgresQueryLogger(),
};
```

## Security Architecture

### 1. Authentication & Authorization

```typescript
// JWT-based authentication with role-based access control
@Injectable()
export class AuthGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    // 1. Extract JWT token
    // 2. Validate token signature
    // 3. Check token expiration
    // 4. Load user context
    // 5. Validate permissions
  }
}

@Injectable()
export class OwnershipGuard implements CanActivate {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    // 1. Extract resource ID
    // 2. Verify user ownership
    // 3. Check admin override
    // 4. Log access attempt
  }
}
```

### 2. Data Protection

```typescript
// Input sanitization and validation
export class SecurityService {
  sanitizeInput(input: string): string {
    // XSS prevention
    return sanitizeHtml(input, {
      allowedTags: [],
      allowedAttributes: {},
    });
  }

  validateContentSafety(content: string): Promise<SafetyCheck> {
    // Content analysis for inappropriate material
  }

  encryptSensitiveData(data: any): string {
    // AES-256 encryption for sensitive template data
  }
}
```

### 3. Rate Limiting

```typescript
// Multi-tier rate limiting strategy
const rateLimitConfig = {
  global: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000, // requests per window
  },
  perUser: {
    windowMs: 60 * 1000, // 1 minute
    max: 100, // requests per minute per user
  },
  perTemplate: {
    windowMs: 60 * 1000, // 1 minute
    max: 10, // template operations per minute
  },
  search: {
    windowMs: 60 * 1000, // 1 minute
    max: 50, // searches per minute per user
  },
};
```

## Monitoring and Observability

### 1. Metrics Collection

```typescript
// Prometheus metrics for system monitoring
export class MetricsService {
  private readonly templateCreatedCounter = new Counter({
    name: 'templates_created_total',
    help: 'Total number of templates created',
    labelNames: ['creator_tier', 'category'],
  });

  private readonly searchLatencyHistogram = new Histogram({
    name: 'search_duration_seconds',
    help: 'Template search duration',
    buckets: [0.1, 0.5, 1.0, 2.0, 5.0],
  });

  private readonly embeddingCostGauge = new Gauge({
    name: 'embedding_cost_usd',
    help: 'Total cost of OpenAI embeddings',
  });
}
```

### 2. Health Checks

```typescript
@Injectable()
export class HealthService {
  @Get('health')
  async checkHealth(): Promise<HealthCheckResult> {
    return {
      status: 'ok',
      checks: {
        database: await this.checkDatabase(),
        redis: await this.checkRedis(),
        openai: await this.checkOpenAI(),
        kafka: await this.checkKafka(),
      },
      timestamp: new Date().toISOString(),
    };
  }
}
```

---

**Architecture Status**: Production Ready **Scalability Target**: 10,000
concurrent users **Performance Target**: 99.9% availability, <500ms response
time **Security Level**: Enterprise grade with comprehensive audit logging
