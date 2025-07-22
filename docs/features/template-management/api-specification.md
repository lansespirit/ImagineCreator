# Template Management System - API Specification

## API Overview

The Template Management API provides comprehensive RESTful endpoints for template creation, management, search, and moderation. All endpoints follow NestJS best practices with OpenAPI 3.0 documentation, comprehensive validation, and standardized error handling.

**Base URL**: `http://localhost:8093/api`
**API Version**: `v1`
**Authentication**: JWT Bearer Token
**Content Type**: `application/json`

## Authentication

All endpoints except public read operations require JWT authentication:

```http
Authorization: Bearer <jwt_token>
```

**Roles and Permissions**:
- `USER`: Can create and manage own templates
- `MODERATOR`: Can review and moderate templates
- `ADMIN`: Full system access

## Template Management Endpoints

### Create Template

**Endpoint**: `POST /api/templates`
**Authentication**: Required
**Description**: Create a new prompt template with automatic moderation submission

```typescript
// Request
interface CreateTemplateRequest {
  title: string;                    // 5-200 characters
  description: string;              // 20-1000 characters  
  promptText: string;               // 10-5000 characters
  categoryId?: string;              // UUID
  visibility?: TemplateVisibility;  // Default: PRIVATE
  priceUSD?: number;               // 0-999.99, precision 2
  modelCompatibility?: string[];    // Max 10 items
  parameters?: Record<string, any>; // Generation parameters
  metadata?: TemplateMetadataDto;   // Tags and additional data
}

interface TemplateMetadataDto {
  tags?: TagDimensionsDto;          // 7-dimensional tag system
  permissions?: TemplatePermissionsDto;
  qualityScore?: number;            // 0-1
  contentFlags?: string[];          // Content warnings
  searchKeywords?: string[];        // Max 20 items
  creatorNotes?: string;           // 0-1000 characters
  usageInstructions?: string;      // 0-500 characters
  exampleOutputs?: string[];       // Max 5 URLs
}

interface TagDimensionsDto {
  industryDomain?: string[];        // Max 5 items
  applicationScenario?: string[];   // Max 5 items
  subjectContent?: string[];        // Max 5 items
  artisticStyle?: string[];         // Max 5 items
  technicalParameters?: string[];   // Max 5 items
  emotionalAtmosphere?: string[];   // Max 5 items
  generationModel?: string[];       // Max 5 items
}
```

**Example Request**:
```json
{
  "title": "Cyberpunk Character Portrait",
  "description": "Creates stunning cyberpunk character portraits with neon lighting and futuristic elements. Perfect for game characters, digital art, and sci-fi projects.",
  "promptText": "A highly detailed portrait of a [character] in cyberpunk style, neon lighting, futuristic cityscape background, dramatic shadows, 4k resolution, hyperrealistic",
  "categoryId": "123e4567-e89b-12d3-a456-426614174000",
  "visibility": "PUBLIC",
  "priceUSD": 9.99,
  "modelCompatibility": ["midjourney", "dall-e-3", "stable-diffusion"],
  "metadata": {
    "tags": {
      "industryDomain": ["gaming", "entertainment"],
      "applicationScenario": ["character-design", "concept-art"],
      "subjectContent": ["person", "fantasy-creature"],
      "artisticStyle": ["cyberpunk", "realistic"],
      "technicalParameters": ["4k", "dramatic-lighting"],
      "emotionalAtmosphere": ["dramatic", "futuristic"],
      "generationModel": ["midjourney", "dall-e-3"]
    },
    "usageInstructions": "Works best with strength 0.8-1.0, CFG scale 7-12. Replace [character] with specific character description.",
    "exampleOutputs": ["https://example.com/cyberpunk1.jpg"]
  }
}
```

**Response**: `201 Created`
```json
{
  "id": "456e7890-e89b-12d3-a456-426614174001",
  "title": "Cyberpunk Character Portrait",
  "description": "Creates stunning cyberpunk character portraits...",
  "promptText": "A highly detailed portrait of a [character]...",
  "creatorId": "789e0123-e89b-12d3-a456-426614174002",
  "categoryId": "123e4567-e89b-12d3-a456-426614174000",
  "visibility": "PUBLIC",
  "moderationStatus": "PENDING",
  "isPublic": true,
  "priceUSD": 9.99,
  "modelCompatibility": ["midjourney", "dall-e-3", "stable-diffusion"],
  "metadata": { /* metadata object */ },
  "rating": 0,
  "ratingCount": 0,
  "usageCount": 0,
  "purchaseCount": 0,
  "currentVersion": "1.0.0",
  "isActive": true,
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

### Get Template

**Endpoint**: `GET /api/templates/:id`
**Authentication**: Optional (affects visibility)
**Description**: Retrieve template details with permission-based access

**Parameters**:
- `id` (path): Template UUID

**Query Parameters**:
- `includeVersions` (boolean): Include version history (owner only)
- `includeAnalytics` (boolean): Include usage analytics (owner only)

**Response**: `200 OK`
```json
{
  "id": "456e7890-e89b-12d3-a456-426614174001",
  "title": "Cyberpunk Character Portrait",
  "description": "Creates stunning cyberpunk character portraits...",
  "promptText": "A highly detailed portrait of a [character]...",
  "creatorId": "789e0123-e89b-12d3-a456-426614174002",
  "visibility": "PUBLIC",
  "moderationStatus": "APPROVED",
  "rating": 4.5,
  "ratingCount": 42,
  "usageCount": 150,
  "currentVersion": "1.2.0",
  "metadata": {
    "tags": {
      "industryDomain": ["gaming", "entertainment"],
      "artisticStyle": ["cyberpunk", "realistic"]
    },
    "usageInstructions": "Works best with strength 0.8-1.0..."
  },
  "creator": {
    "id": "789e0123-e89b-12d3-a456-426614174002",
    "firstName": "John",
    "lastName": "Doe",
    "avatar": "https://example.com/avatars/johndoe.jpg"
  },
  "category": {
    "id": "123e4567-e89b-12d3-a456-426614174000",
    "name": "Character Design",
    "icon": "👤"
  },
  "createdAt": "2024-01-15T10:30:00Z",
  "updatedAt": "2024-01-20T14:20:00Z"
}
```

### Update Template

**Endpoint**: `PUT /api/templates/:id`
**Authentication**: Required (Owner or Admin)
**Description**: Update template creating new version if content changes

**Request Body**: Same as CreateTemplateRequest (all fields optional)

**Response**: `200 OK` (Same format as Create Template response)

### Delete Template

**Endpoint**: `DELETE /api/templates/:id`
**Authentication**: Required (Owner or Admin)
**Description**: Soft delete template (30-day retention)

**Response**: `204 No Content`

### List Templates

**Endpoint**: `GET /api/templates`
**Authentication**: Optional
**Description**: List templates with filtering and pagination

**Query Parameters**:
```typescript
interface TemplateListQuery {
  // Pagination
  limit?: number;          // 1-100, default 20
  offset?: number;         // Default 0
  
  // Filtering
  categoryId?: string;     // UUID
  creatorId?: string;      // UUID
  visibility?: TemplateVisibility;
  isPublic?: boolean;
  minRating?: number;      // 1-5
  maxPrice?: number;
  
  // Sorting
  sortBy?: 'createdAt' | 'updatedAt' | 'rating' | 'usageCount' | 'price';
  sortOrder?: 'ASC' | 'DESC';
  
  // Search
  query?: string;          // Text search in title/description
}
```

**Response**: `200 OK`
```json
{
  "templates": [
    {
      "id": "456e7890-e89b-12d3-a456-426614174001",
      "title": "Cyberpunk Character Portrait",
      "description": "Creates stunning cyberpunk character portraits...",
      "rating": 4.5,
      "usageCount": 150,
      "priceUSD": 9.99,
      "creator": {
        "id": "789e0123-e89b-12d3-a456-426614174002",
        "firstName": "John",
        "lastName": "Doe"
      },
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "total": 150,
  "limit": 20,
  "offset": 0
}
```

## Search and Discovery Endpoints

### Advanced Search

**Endpoint**: `POST /api/templates/search`
**Authentication**: Optional
**Description**: Advanced search with semantic similarity and multi-dimensional filtering

```typescript
interface TemplateSearchRequest {
  // Text query for semantic search
  query?: string;                    // 1-200 characters
  
  // Filters
  categoryId?: string;               // UUID
  tags?: TagDimensionsDto;           // Multi-dimensional tag filtering
  modelCompatibility?: string[];     // Compatible models
  minPrice?: number;                 // Minimum price
  maxPrice?: number;                 // Maximum price
  minRating?: number;                // 1-5 rating filter
  visibility?: TemplateVisibility;   // Visibility filter
  
  // Pagination and sorting
  limit?: number;                    // 1-100, default 20
  offset?: number;                   // Default 0
  sortBy?: 'relevance' | 'rating' | 'usage' | 'created_at' | 'updated_at' | 'price';
  sortOrder?: 'asc' | 'desc';        // Default 'desc'
  
  // Search options
  similarityThreshold?: number;      // 0-1, default 0.8
  useSemanticSearch?: boolean;       // Default true
}
```

**Example Request**:
```json
{
  "query": "cyberpunk character design",
  "tags": {
    "industryDomain": ["gaming"],
    "artisticStyle": ["cyberpunk", "realistic"]
  },
  "minRating": 4.0,
  "maxPrice": 15.00,
  "sortBy": "relevance",
  "limit": 20,
  "useSemanticSearch": true,
  "similarityThreshold": 0.8
}
```

**Response**: `200 OK`
```json
{
  "templates": [
    {
      "id": "456e7890-e89b-12d3-a456-426614174001",
      "title": "Cyberpunk Character Portrait",
      "description": "Creates stunning cyberpunk character portraits...",
      "promptText": "A highly detailed portrait of a [character]...",
      "rating": 4.5,
      "usageCount": 150,
      "priceUSD": 9.99,
      "metadata": {
        "tags": {
          "industryDomain": ["gaming", "entertainment"],
          "artisticStyle": ["cyberpunk", "realistic"]
        }
      },
      "relevanceScore": 0.92,
      "matchingTags": [
        {
          "dimension": "artisticStyle",
          "tags": ["cyberpunk", "realistic"],
          "matchType": "exact"
        }
      ],
      "creator": {
        "id": "789e0123-e89b-12d3-a456-426614174002",
        "firstName": "John",
        "lastName": "Doe"
      },
      "createdAt": "2024-01-15T10:30:00Z"
    }
  ],
  "total": 42,
  "limit": 20,
  "offset": 0,
  "searchMetrics": {
    "queryTime": 145,
    "embeddingTime": 89,
    "filterTime": 32,
    "totalTime": 266
  }
}
```

### Find Similar Templates

**Endpoint**: `POST /api/templates/similar`
**Authentication**: Optional
**Description**: Find templates similar to provided prompt text using embeddings

**Request**:
```json
{
  "promptText": "A detailed portrait of a cyberpunk character with neon lighting",
  "limit": 10,
  "threshold": 0.7,
  "includeTagSimilarity": true
}
```

**Response**: `200 OK`
```json
{
  "templates": [
    {
      "id": "456e7890-e89b-12d3-a456-426614174001",
      "title": "Cyberpunk Character Portrait",
      "similarityScore": 0.92,
      "matchDetails": {
        "embeddingSimilarity": 0.89,
        "tagSimilarity": 0.95,
        "textSimilarity": 0.87,
        "overallScore": 0.92
      },
      "creator": {
        "firstName": "John",
        "lastName": "Doe"
      }
    }
  ]
}
```

### Search Suggestions

**Endpoint**: `GET /api/templates/search/suggestions`
**Authentication**: Optional
**Description**: Auto-complete suggestions for search queries

**Query Parameters**:
- `query` (string): Partial search query
- `limit` (number): Max suggestions (default 10)

**Response**: `200 OK`
```json
{
  "suggestions": [
    {
      "text": "cyberpunk character",
      "type": "query",
      "weight": 0.95
    },
    {
      "text": "cyberpunk",
      "type": "tag",
      "dimension": "artisticStyle",
      "weight": 0.88
    }
  ]
}
```

### Trending Templates

**Endpoint**: `GET /api/templates/trending`
**Authentication**: Optional
**Description**: Get popular and trending templates

**Query Parameters**:
- `period` ('1d' | '7d' | '30d'): Time period (default '7d')
- `limit` (number): Max results (default 20)
- `categoryId` (string): Filter by category

**Response**: `200 OK` (Same format as template list)

## Template Versioning Endpoints

### Create New Version

**Endpoint**: `POST /api/templates/:id/version`
**Authentication**: Required (Owner)
**Description**: Create new template version with changes

**Request**:
```json
{
  "changeType": "MINOR",
  "changeLog": "Improved lighting descriptions and added new style variations",
  "title": "Enhanced Cyberpunk Character Portrait",
  "description": "Updated with better lighting control...",
  "promptText": "A highly detailed portrait of a [character] in cyberpunk style...",
  "metadata": {
    "tags": {
      "artisticStyle": ["cyberpunk", "realistic", "dramatic"]
    }
  }
}
```

**Response**: `201 Created`
```json
{
  "id": "version-uuid",
  "templateId": "456e7890-e89b-12d3-a456-426614174001",
  "version": "1.3.0",
  "changeType": "MINOR",
  "changeLog": "Improved lighting descriptions...",
  "isActive": true,
  "createdAt": "2024-01-25T09:15:00Z"
}
```

### Get Version History

**Endpoint**: `GET /api/templates/:id/versions`
**Authentication**: Required (Owner or Public if template is public)
**Description**: Get all versions of a template

**Response**: `200 OK`
```json
{
  "versions": [
    {
      "id": "version-uuid-3",
      "version": "1.3.0",
      "changeType": "MINOR",
      "changeLog": "Improved lighting descriptions...",
      "isActive": true,
      "createdAt": "2024-01-25T09:15:00Z"
    },
    {
      "id": "version-uuid-2",
      "version": "1.2.0",
      "changeType": "MINOR",
      "changeLog": "Added new tag dimensions...",
      "isActive": false,
      "createdAt": "2024-01-20T14:20:00Z"
    }
  ],
  "total": 3
}
```

## Analytics and Usage Endpoints

### Track Template Usage

**Endpoint**: `POST /api/templates/:id/usage`
**Authentication**: Required
**Description**: Record template usage for analytics

**Request**:
```json
{
  "usageType": "GENERATION",
  "parameters": {
    "model": "midjourney",
    "strength": 0.8,
    "cfg_scale": 7
  },
  "metadata": {
    "sessionId": "session-uuid",
    "userAgent": "Mozilla/5.0...",
    "deviceType": "desktop"
  }
}
```

**Response**: `201 Created`

### Rate Template

**Endpoint**: `POST /api/templates/:id/rating`
**Authentication**: Required
**Description**: Rate template quality (1-5 stars)

**Request**:
```json
{
  "rating": 4.5,
  "review": "Excellent template with great results. Easy to customize.",
  "criteria": {
    "quality": 5,
    "easeOfUse": 4,
    "versatility": 4,
    "value": 5,
    "originality": 4,
    "documentation": 5
  },
  "isVerifiedPurchase": true
}
```

**Response**: `201 Created`

### Get Template Analytics

**Endpoint**: `GET /api/templates/:id/analytics`
**Authentication**: Required (Owner only)
**Description**: Get detailed usage analytics for template

**Query Parameters**:
- `period` ('1d' | '7d' | '30d' | '90d'): Time period
- `groupBy` ('day' | 'week' | 'month'): Aggregation period

**Response**: `200 OK`
```json
{
  "summary": {
    "totalViews": 1500,
    "totalGenerations": 450,
    "totalPurchases": 25,
    "averageRating": 4.5,
    "revenue": 249.75
  },
  "timeline": [
    {
      "date": "2024-01-20",
      "views": 75,
      "generations": 22,
      "purchases": 2
    }
  ],
  "topCountries": [
    {"country": "US", "count": 400},
    {"country": "UK", "count": 200}
  ],
  "deviceTypes": {
    "desktop": 60,
    "mobile": 35,
    "tablet": 5
  }
}
```

## Moderation Endpoints

### Get Moderation Queue

**Endpoint**: `GET /api/moderation/queue`
**Authentication**: Required (Moderator, Admin)
**Description**: Get templates pending moderation

**Query Parameters**:
- `status` (ModerationStatus): Filter by status
- `priority` ('high' | 'medium' | 'low'): Priority filter
- `assignedTo` (string): Assigned moderator ID

**Response**: `200 OK`
```json
{
  "templates": [
    {
      "id": "template-uuid",
      "title": "Template Title",
      "createdAt": "2024-01-25T10:00:00Z",
      "moderationStatus": "PENDING",
      "aiAnalysis": {
        "contentQuality": 0.92,
        "appropriateness": 0.98,
        "flaggedTerms": [],
        "confidence": 0.94
      },
      "priority": "medium",
      "assignedTo": null
    }
  ],
  "total": 15,
  "summary": {
    "pending": 10,
    "manualReview": 5,
    "flagged": 0
  }
}
```

### Submit Moderation Review

**Endpoint**: `POST /api/moderation/:reviewId/review`
**Authentication**: Required (Moderator, Admin)
**Description**: Submit human moderation decision

**Request**:
```json
{
  "status": "APPROVED",
  "reviewerNotes": "High quality template with clear instructions and appropriate content.",
  "qualityScore": 4.5,
  "improvementSuggestions": []
}
```

**Response**: `200 OK`

### Report Template

**Endpoint**: `POST /api/templates/:id/report`
**Authentication**: Required
**Description**: Report inappropriate or problematic template

**Request**:
```json
{
  "reason": "inappropriate_content",
  "description": "Contains inappropriate imagery references",
  "category": "content_violation"
}
```

**Response**: `201 Created`

## Categories and Tags Endpoints

### Get Categories

**Endpoint**: `GET /api/categories`
**Authentication**: Optional
**Description**: Get all available template categories

**Response**: `200 OK`
```json
{
  "categories": [
    {
      "id": "cat-uuid-1",
      "name": "Character Design",
      "description": "Templates for creating character art and portraits",
      "icon": "👤",
      "color": "#FF6B6B",
      "templateCount": 150,
      "isActive": true
    }
  ]
}
```

### Get Tag Options

**Endpoint**: `GET /api/tags/options`
**Authentication**: Optional
**Description**: Get valid tag values for each dimension

**Response**: `200 OK`
```json
{
  "tagDimensions": {
    "industryDomain": [
      "gaming", "marketing", "education", "entertainment"
    ],
    "artisticStyle": [
      "realistic", "cyberpunk", "fantasy", "minimalist"
    ],
    "applicationScenario": [
      "character-design", "concept-art", "logo-design"
    ]
  }
}
```

## Error Responses

All endpoints use standardized error responses:

### Validation Error (400)
```json
{
  "statusCode": 400,
  "message": "Validation failed",
  "errors": [
    {
      "field": "title",
      "message": "Title must be between 5 and 200 characters",
      "value": "Hi"
    }
  ],
  "timestamp": "2024-01-25T10:30:00Z"
}
```

### Authentication Error (401)
```json
{
  "statusCode": 401,
  "message": "Unauthorized",
  "error": "Invalid or expired JWT token",
  "timestamp": "2024-01-25T10:30:00Z"
}
```

### Authorization Error (403)
```json
{
  "statusCode": 403,
  "message": "Forbidden",
  "error": "Insufficient permissions to access this resource",
  "timestamp": "2024-01-25T10:30:00Z"
}
```

### Not Found Error (404)
```json
{
  "statusCode": 404,
  "message": "Template not found",
  "error": "Template with ID 'invalid-uuid' does not exist",
  "timestamp": "2024-01-25T10:30:00Z"
}
```

### Rate Limit Error (429)
```json
{
  "statusCode": 429,
  "message": "Too many requests",
  "error": "Rate limit exceeded. Try again in 60 seconds",
  "retryAfter": 60,
  "timestamp": "2024-01-25T10:30:00Z"
}
```

### Server Error (500)
```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "error": "An unexpected error occurred",
  "requestId": "req-uuid",
  "timestamp": "2024-01-25T10:30:00Z"
}
```

## Rate Limiting

API endpoints have the following rate limits:

| Endpoint Type | Limit | Window | Notes |
|---------------|-------|--------|-------|
| Template CRUD | 100/min | Per user | Creation: 10/min |
| Search | 200/min | Per user | Semantic search: 50/min |
| Analytics | 50/min | Per user | Owner data only |
| Moderation | 500/min | Per moderator | High limit for workflow |
| Public Read | 1000/min | Per IP | Unauthenticated access |

Rate limit headers included in responses:
```http
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1640995200
```

## OpenAPI Specification

Complete OpenAPI 3.0 specification available at:
- **Development**: `http://localhost:8093/api/docs`
- **Swagger UI**: Interactive API documentation
- **JSON Schema**: `http://localhost:8093/api/docs-json`

---

**API Version**: 1.0.0
**Documentation Status**: Complete
**Last Updated**: Implementation Phase
**OpenAPI Compliance**: 3.0.3