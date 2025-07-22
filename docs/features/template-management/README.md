# Template Management System

**Comprehensive prompt template creation, management, and discovery system with advanced search capabilities and intelligent categorization.**

## Overview

The Template Management System enables users to create, manage, and discover high-quality prompt templates for AI image generation. It features a sophisticated 7-dimensional tagging system, OpenAI-powered semantic search, role-based access control, and automated quality assurance through combined AI and human moderation.

## Core Features

### Template Creation & Management
- **Rich Template Creation** with title, description, prompt text, and metadata
- **7-Dimensional Tagging System** for precise categorization and discovery
- **Version History Tracking** with changelog and rollback capabilities
- **Individual Ownership Model** - users can only create and edit their own templates
- **Template Validation** with automated quality checks and content filtering

### Advanced Search & Discovery
- **OpenAI-Powered Semantic Search** using text-embedding-ada-002 for similarity matching
- **Multi-Dimensional Filtering** across all tag dimensions and metadata
- **Intelligent Relevance Scoring** combining exact, partial, and semantic matches
- **Popularity-Based Ranking** with usage statistics and rating integration
- **Real-Time Search Suggestions** with auto-complete and tag recommendations

### Access Control & Permissions
- **Advanced Permission System** with role-based visibility controls
- **Membership Tier Integration** for premium template access
- **Flexible Visibility Options** from private to marketplace distribution
- **Usage Tracking & Analytics** for template performance monitoring

### Quality Assurance & Moderation
- **Human + AI Moderation Workflow** ensuring content quality and safety
- **Automated Content Filtering** for inappropriate content detection
- **Community Reporting System** with reviewer assignment and escalation
- **Quality Scoring Algorithm** based on usage patterns and user feedback

## Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│  Template API   │    │   Search Engine │    │  Moderation     │
│                 │    │                 │    │                 │
│ ┌─────────────┐ │    │ ┌─────────────┐ │    │ ┌─────────────┐ │
│ │ CRUD Ops    │ │    │ │ OpenAI      │ │    │ │ AI Filter   │ │
│ │ Validation  │ │◄──►│ │ Embeddings  │ │◄──►│ │ Human Review│ │
│ │ Versioning  │ │    │ │ Similarity  │ │    │ │ Workflow    │ │
│ └─────────────┘ │    │ └─────────────┘ │    │ └─────────────┘ │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │   Database      │
                    │                 │
                    │ ┌─────────────┐ │
                    │ │ Templates   │ │
                    │ │ Categories  │ │
                    │ │ Embeddings  │ │
                    │ │ Versions    │ │
                    │ └─────────────┘ │
                    └─────────────────┘
```

## Documentation Structure

### Core Documentation
- **[Requirements](./requirements.md)** - Business requirements and feature specifications
- **[Architecture](./architecture.md)** - Technical architecture and design patterns
- **[Data Models](./data-models.md)** - Complete entity definitions and relationships
- **[API Specification](./api-specification.md)** - REST API documentation with examples

### Implementation Guides
- **[Implementation Guide](./implementation-guide.md)** - Step-by-step development guide
- **[Search Integration](./search-integration.md)** - OpenAI embeddings and similarity search
- **[Moderation Workflow](./moderation-workflow.md)** - Content review and quality control
- **[Testing Strategy](./testing-strategy.md)** - Comprehensive testing approach

## Quick Start

### Prerequisites
- Node.js 22.17.0+
- PostgreSQL 17 with JSONB support
- OpenAI API key for embeddings
- Redis 8 for caching

### Basic Setup
```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.template-service

# Start development server
npm run dev:template-service
```

### Key Environment Variables
```env
# Database
DB_HOST=localhost
DB_PORT=5442
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=imagine_creator

# OpenAI Integration
OPENAI_API_KEY=sk-...
OPENAI_EMBEDDING_MODEL=text-embedding-ada-002
EMBEDDING_DIMENSIONS=1536

# Search Configuration
SIMILARITY_THRESHOLD=0.8
MAX_SEARCH_RESULTS=50
CACHE_EMBEDDINGS=true

# Moderation
AUTO_APPROVE_THRESHOLD=0.95
HUMAN_REVIEW_REQUIRED=true
CONTENT_FILTER_ENABLED=true
```

## Core Concepts

### 7-Dimensional Tagging System

The template system uses seven distinct dimensions for comprehensive categorization:

```typescript
interface TagDimensionsMetadata {
  industryDomain: string[];     // Target industries
  applicationScenario: string[]; // Use cases and applications
  subjectContent: string[];     // Content types and subjects
  artisticStyle: string[];      // Visual and artistic styles
  technicalParameters: string[]; // Technical specifications
  emotionalAtmosphere: string[]; // Mood and emotional tone
  generationModel: string[];    // Compatible AI models
}
```

**Validation System**:
```typescript
const VALID_TAG_VALUES = {
  industryDomain: [
    'gaming', 'marketing', 'education', 'entertainment', 'e-commerce',
    'healthcare', 'technology', 'finance', 'real-estate', 'fashion'
  ],
  artisticStyle: [
    'cyberpunk', 'realistic', 'minimalist', 'fantasy', 'abstract',
    'vintage', 'modern', 'impressionist', 'surreal', 'photorealistic'
  ],
  // ... expandable arrays for all dimensions
} as const;
```

### Template Visibility & Permissions

```typescript
enum TemplateVisibility {
  Private = 'PRIVATE',           // Only creator can access
  TeamOnly = 'TEAM_ONLY',        // Organization members only
  Organization = 'ORGANIZATION',  // Full organization access
  Premium = 'PREMIUM',           // Paid tier members only
  Public = 'PUBLIC',             // All authenticated users
  Marketplace = 'MARKETPLACE'    // Available for purchase
}

interface TemplatePermissions {
  canView: UserRole[];           // Who can view the template
  canEdit: UserRole[];           // Who can edit (creator only)
  canPurchase: boolean;          // Available for purchase
  requiresSubscription: MembershipTier[]; // Required membership
  priceUSD?: number;            // Price in USD if paid
}
```

### OpenAI Embedding Integration

```typescript
interface EmbeddingConfig {
  model: 'text-embedding-ada-002';
  dimensions: 1536;
  maxTokens: 8191;
  similarityThreshold: 0.8;
  batchSize: 100;
  cacheEmbeddings: true;
  fallbackToKeyword: true;
}

interface SimilaritySearch {
  query: string;
  embeddings: number[];
  threshold: number;
  limit: number;
  includeMetadata: boolean;
}
```

### Moderation Workflow

```typescript
enum ModerationStatus {
  Pending = 'PENDING',
  AutoApproved = 'AUTO_APPROVED',
  ManualReview = 'MANUAL_REVIEW',
  Approved = 'APPROVED',
  Rejected = 'REJECTED',
  Flagged = 'FLAGGED'
}

interface ModerationResult {
  status: ModerationStatus;
  aiConfidenceScore: number;    // 0-1 confidence from AI
  flaggedContent: string[];     // Specific issues found
  reviewerNotes?: string;       // Human reviewer comments
  autoApprove: boolean;         // Can bypass human review
}
```

## API Overview

### Template Management Endpoints
- `POST /api/templates` - Create new template with validation and moderation
- `GET /api/templates` - List templates with filtering and pagination
- `GET /api/templates/:id` - Get template details with version history
- `PUT /api/templates/:id` - Update template (owner only)
- `DELETE /api/templates/:id` - Delete template (owner only)
- `POST /api/templates/:id/version` - Create new template version

### Search & Discovery Endpoints
- `POST /api/templates/search` - Advanced search with semantic similarity
- `GET /api/templates/search/suggestions` - Auto-complete and suggestions
- `POST /api/templates/similar` - Find similar templates using embeddings
- `GET /api/templates/trending` - Popular and trending templates
- `GET /api/templates/categories` - Available categories and tag options

### Analytics & Usage Endpoints
- `POST /api/templates/:id/usage` - Track template usage
- `POST /api/templates/:id/rating` - Rate template quality
- `GET /api/templates/:id/analytics` - Usage statistics (owner only)
- `GET /api/templates/my-analytics` - User's template performance

### Moderation Endpoints
- `GET /api/moderation/queue` - Pending moderation items (moderators only)
- `POST /api/moderation/:id/review` - Submit moderation decision
- `POST /api/templates/:id/report` - Report inappropriate content
- `GET /api/moderation/history` - Moderation history and decisions

## Integration Points

### OpenAI Services
- **Embedding Generation** for semantic search capabilities
- **Content Analysis** for automated quality assessment
- **Text Classification** for automatic tagging suggestions
- **Batch Processing** for efficient embedding generation

### User Management Integration
- **Authentication & Authorization** with JWT token validation
- **Role-Based Access Control** integrated with user roles
- **Membership Tier Validation** for premium template access
- **Usage Tracking** aligned with subscription limits

### Analytics Integration
- **Template Performance Metrics** tracked in real-time
- **Search Analytics** for improving discovery algorithms
- **User Behavior Tracking** for personalization features
- **Quality Metrics** for moderation effectiveness

## Security Features

### Content Security
- **Automated Content Filtering** using AI-based detection
- **Human Moderation Queue** for quality assurance
- **Copyright Detection** to prevent intellectual property violations
- **Spam and Abuse Prevention** with rate limiting and reporting

### Access Control
- **Template Ownership Validation** ensuring users can only edit their content
- **Permission-Based Visibility** with role and membership checks
- **API Rate Limiting** to prevent abuse and ensure fair usage
- **Audit Logging** for all template operations and access

### Data Protection
- **Input Sanitization** for all user-generated content
- **XSS Prevention** in template descriptions and metadata
- **SQL Injection Protection** through parameterized queries
- **Embedding Data Security** with encrypted storage for sensitive content

## Performance Optimization

### Search Performance
- **Embedding Caching** using Redis for frequently accessed templates
- **Database Indexing** optimized for JSONB queries and full-text search
- **Search Result Caching** with intelligent invalidation
- **Batch Embedding Generation** for efficient OpenAI API usage

### Scalability Features
- **Horizontal Scaling** support for multiple service instances
- **Database Read Replicas** for improved search performance
- **CDN Integration** for template assets and images
- **Async Processing** for embedding generation and moderation

### Monitoring & Analytics
- **Performance Metrics** for search response times and accuracy
- **Usage Analytics** for template discovery and engagement
- **Quality Metrics** tracking moderation effectiveness
- **Cost Optimization** for OpenAI API usage and embedding storage

## Quality Assurance

### Automated Quality Checks
- **Prompt Text Validation** ensuring proper format and structure
- **Metadata Completeness** verification for better discoverability
- **Tag Validation** against predefined acceptable values
- **Content Appropriateness** using AI-based filtering

### Human Review Process
- **Moderation Queue Management** with priority-based assignment
- **Reviewer Training Materials** for consistent quality standards
- **Appeal Process** for rejected templates with resubmission workflow
- **Quality Metrics Tracking** to improve moderation accuracy

### Community Features
- **User Rating System** for template quality feedback
- **Usage Statistics** showing template popularity and effectiveness
- **Reporting Mechanism** for inappropriate or low-quality content
- **Quality Badges** for high-performing templates and creators

---

**Next Steps**: Review the detailed documentation sections for complete implementation guidance and API specifications.