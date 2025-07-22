# Image Generation Service - API Specification

## Overview

This document provides comprehensive API specification for the Image Generation Service, covering all endpoints for AI-powered image generation, progress tracking, quality assessment, and administrative functions. The API supports multiple AI models and provides enterprise-grade features for scalable image generation.

## Base Configuration

```yaml
openapi: 3.0.3
info:
  title: ImagineCreator Image Generation Service
  version: 1.0.0
  description: Enterprise AI-powered image generation service with multi-model support
  contact:
    name: Platform Team
    url: https://github.com/imaginecreator/image-generation-service
    email: platform@imaginecreator.com
  license:
    name: MIT
    url: https://opensource.org/licenses/MIT
servers:
  - url: http://localhost:8094
    description: Development server
  - url: https://api.imaginecreator.com
    description: Production server (via API Gateway)
security:
  - bearerAuth: []
  - apiKeyAuth: []
```

## Authentication

```yaml
components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
      description: JWT token for user authentication
    apiKeyAuth:
      type: apiKey
      in: header
      name: X-API-Key
      description: API key for service-to-service communication
    adminAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
      description: Admin JWT token for administrative endpoints
```

## Core Generation APIs

### 1. Single Image Generation

#### Generate Single Image
```yaml
/api/v1/generate/single:
  post:
    summary: Generate a single AI image
    description: Creates a single image using specified AI model and parameters
    operationId: generateSingleImage
    security:
      - bearerAuth: []
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/SingleGenerationRequest'
          example:
            prompt: "A futuristic cityscape at sunset with flying cars, cyberpunk style, highly detailed"
            model: "gpt-image-1"
            size: "1024x1024"
            quality: "hd"
            style: "vivid"
            negativePrompt: "blurry, low quality, distorted"
            seed: 42
            steps: 20
            cfgScale: 7.5
    responses:
      200:
        description: Generation request accepted successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/GenerationResponse'
            example:
              generationId: "gen-123e4567-e89b-12d3-a456-426614174000"
              status: "queued"
              estimatedTime: 25
              queuePosition: 3
              progressUrl: "/api/v1/generate/status/gen-123e4567-e89b-12d3-a456-426614174000"
              websocketUrl: "/ws/generation/gen-123e4567-e89b-12d3-a456-426614174000"
              cost:
                estimated: 0.04
                currency: "USD"
              modelUsed: "gpt-image-1"
        headers:
          X-Request-ID:
            description: Unique request identifier
            schema:
              type: string
          X-Generation-ID:
            description: Generation identifier for tracking
            schema:
              type: string
      400:
        $ref: '#/components/responses/BadRequest'
      401:
        $ref: '#/components/responses/Unauthorized'
      402:
        $ref: '#/components/responses/InsufficientQuota'
      429:
        $ref: '#/components/responses/RateLimited'
    tags: [Generation]
```

### 2. Batch Image Generation

#### Generate Batch Images
```yaml
/api/v1/generate/batch:
  post:
    summary: Generate multiple images in batch
    description: Creates multiple images using batch processing for efficiency
    operationId: generateBatchImages
    security:
      - bearerAuth: []
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/BatchGenerationRequest'
          example:
            items:
              - prompt: "Mountain landscape in spring"
                model: "gpt-image-1"
                size: "1024x1024"
              - prompt: "Ocean waves at sunset"
                model: "recraft"
                size: "1024x1024"
              - prompt: "Forest with morning mist"
                model: "imagen-4"
                size: "1024x1024"
            priority: "normal"
            webhook: "https://myapp.com/webhooks/generation-complete"
    responses:
      200:
        description: Batch generation request accepted
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/BatchGenerationResponse'
            example:
              batchId: "batch-123e4567-e89b-12d3-a456-426614174000"
              generationIds:
                - "gen-111e1111-e11b-11d1-a111-111111111111"
                - "gen-222e2222-e22b-22d2-a222-222222222222"
                - "gen-333e3333-e33b-33d3-a333-333333333333"
              totalItems: 3
              status: "processing"
              estimatedTime: 45
              progressUrl: "/api/v1/generate/batch/batch-123e4567-e89b-12d3-a456-426614174000"
              cost:
                estimated: 0.12
                currency: "USD"
      400:
        $ref: '#/components/responses/BadRequest'
      401:
        $ref: '#/components/responses/Unauthorized'
      402:
        $ref: '#/components/responses/InsufficientQuota'
    tags: [Generation]
```

### 3. Generation Status and Progress

#### Get Generation Status
```yaml
/api/v1/generate/status/{generationId}:
  get:
    summary: Get generation status and progress
    description: Returns current status and progress information for a generation request
    operationId: getGenerationStatus
    security:
      - bearerAuth: []
    parameters:
      - name: generationId
        in: path
        required: true
        schema:
          type: string
        description: Unique generation identifier
        example: "gen-123e4567-e89b-12d3-a456-426614174000"
    responses:
      200:
        description: Generation status information
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/GenerationStatusResponse'
            example:
              generationId: "gen-123e4567-e89b-12d3-a456-426614174000"
              status: "processing"
              stage: "enhancing"
              progress: 75
              estimatedTimeRemaining: 8
              queuePosition: null
              results:
                imageUrl: "https://cdn.imaginecreator.com/images/gen-123e4567.png"
                thumbnailUrl: "https://cdn.imaginecreator.com/thumbnails/gen-123e4567.jpg"
                qualityScore: 8.7
                metadata:
                  model: "gpt-image-1"
                  size: "1024x1024"
                  processingTime: 22.5
              cost:
                actual: 0.04
                currency: "USD"
              createdAt: "2024-01-15T10:30:00Z"
              completedAt: null
      404:
        description: Generation not found
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/ErrorResponse'
            example:
              error:
                code: "GENERATION_NOT_FOUND"
                message: "Generation not found or access denied"
      401:
        $ref: '#/components/responses/Unauthorized'
    tags: [Generation]
```

#### Cancel Generation
```yaml
  delete:
    summary: Cancel an ongoing generation
    description: Cancels a generation request if it hasn't completed yet
    operationId: cancelGeneration
    security:
      - bearerAuth: []
    parameters:
      - name: generationId
        in: path
        required: true
        schema:
          type: string
    responses:
      200:
        description: Generation cancelled successfully
        content:
          application/json:
            schema:
              type: object
              properties:
                success:
                  type: boolean
                  example: true
                message:
                  type: string
                  example: "Generation cancelled successfully"
                refund:
                  type: object
                  properties:
                    amount:
                      type: number
                      example: 0.02
                    currency:
                      type: string
                      example: "USD"
      400:
        description: Cannot cancel generation
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/ErrorResponse'
            example:
              error:
                code: "CANNOT_CANCEL"
                message: "Generation has already completed or cannot be cancelled"
    tags: [Generation]
```

### 4. Batch Status Management

#### Get Batch Status
```yaml
/api/v1/generate/batch/{batchId}:
  get:
    summary: Get batch generation status
    description: Returns status and progress for all generations in a batch
    operationId: getBatchStatus
    security:
      - bearerAuth: []
    parameters:
      - name: batchId
        in: path
        required: true
        schema:
          type: string
    responses:
      200:
        description: Batch status information
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/BatchStatusResponse'
            example:
              batchId: "batch-123e4567-e89b-12d3-a456-426614174000"
              status: "processing"
              totalItems: 3
              completedItems: 2
              failedItems: 0
              progress: 67
              estimatedTimeRemaining: 15
              generations:
                - generationId: "gen-111e1111-e11b-11d1-a111-111111111111"
                  status: "completed"
                  imageUrl: "https://cdn.imaginecreator.com/images/gen-111e1111.png"
                - generationId: "gen-222e2222-e22b-22d2-a222-222222222222"
                  status: "completed"
                  imageUrl: "https://cdn.imaginecreator.com/images/gen-222e2222.png"
                - generationId: "gen-333e3333-e33b-33d3-a333-333333333333"
                  status: "processing"
                  progress: 45
              cost:
                actual: 0.08
                estimated: 0.12
                currency: "USD"
      404:
        description: Batch not found
      401:
        $ref: '#/components/responses/Unauthorized'
    tags: [Generation]
```

## Model Management APIs

### 1. Available Models

#### Get Available Models
```yaml
/api/v1/models:
  get:
    summary: Get available AI models
    description: Returns list of available AI models with their capabilities and pricing
    operationId: getAvailableModels
    security:
      - bearerAuth: []
    responses:
      200:
        description: Available models information
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/ModelsResponse'
            example:
              models:
                - id: "gpt-image-1"
                  name: "GPT Image 1"
                  provider: "OpenAI"
                  status: "available"
                  capabilities:
                    sizes: ["256x256", "512x512", "1024x1024", "1792x1024", "1024x1792"]
                    styles: ["vivid", "natural"]
                    quality: ["standard", "hd"]
                  pricing:
                    standard: 0.04
                    hd: 0.08
                    currency: "USD"
                  limits:
                    maxConcurrent: 10
                    rateLimit: 50
                - id: "recraft"
                  name: "Recraft AI"
                  provider: "Recraft"
                  status: "available"
                  capabilities:
                    sizes: ["512x512", "1024x1024", "2048x2048"]
                    styles: ["photorealistic", "artistic", "vector"]
                  pricing:
                    standard: 0.03
                    currency: "USD"
                - id: "imagen-4"
                  name: "Imagen 4"
                  provider: "Google"
                  status: "available"
                  capabilities:
                    sizes: ["256x256", "512x512", "1024x1024"]
                    styles: ["natural", "artistic"]
                  pricing:
                    standard: 0.05
                    currency: "USD"
      401:
        $ref: '#/components/responses/Unauthorized'
    tags: [Models]
```

#### Get Model Health
```yaml
/api/v1/models/health:
  get:
    summary: Get model health status
    description: Returns health and availability status for all AI models
    operationId: getModelHealth
    security:
      - bearerAuth: []
    responses:
      200:
        description: Model health information
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/ModelHealthResponse'
            example:
              timestamp: "2024-01-15T10:30:00Z"
              models:
                gpt-image-1:
                  status: "healthy"
                  responseTime: 15.2
                  successRate: 0.98
                  queueLength: 5
                  lastError: null
                recraft:
                  status: "healthy"
                  responseTime: 12.8
                  successRate: 0.97
                  queueLength: 2
                  lastError: null
                imagen-4:
                  status: "degraded"
                  responseTime: 25.6
                  successRate: 0.89
                  queueLength: 15
                  lastError: "2024-01-15T10:25:00Z"
      401:
        $ref: '#/components/responses/Unauthorized'
    tags: [Models]
```

## Quality Assessment APIs

### 1. Quality Analysis

#### Analyze Image Quality
```yaml
/api/v1/quality/analyze:
  post:
    summary: Analyze image quality
    description: Performs comprehensive quality analysis on uploaded image
    operationId: analyzeImageQuality
    security:
      - bearerAuth: []
    requestBody:
      required: true
      content:
        multipart/form-data:
          schema:
            type: object
            properties:
              image:
                type: string
                format: binary
                description: Image file to analyze
              includeEnhancement:
                type: boolean
                description: Whether to include enhancement suggestions
                default: false
    responses:
      200:
        description: Quality analysis results
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/QualityAnalysisResponse'
            example:
              analysisId: "qa-123e4567-e89b-12d3-a456-426614174000"
              overallScore: 8.3
              scores:
                technical: 8.5
                aesthetic: 8.7
                composition: 7.8
                clarity: 9.1
                color: 8.0
              analysis:
                strengths:
                  - "Excellent sharpness and detail"
                  - "Good color balance"
                  - "Strong composition"
                weaknesses:
                  - "Slight noise in shadows"
                  - "Could benefit from contrast adjustment"
              enhancement:
                suggested: true
                improvements:
                  - type: "noise_reduction"
                    confidence: 0.8
                  - type: "contrast_enhancement"
                    confidence: 0.6
              processingTime: 2.3
      400:
        $ref: '#/components/responses/BadRequest'
      401:
        $ref: '#/components/responses/Unauthorized'
    tags: [Quality]
```

#### Enhance Image Quality
```yaml
/api/v1/quality/enhance:
  post:
    summary: Enhance image quality
    description: Applies AI-powered enhancements to improve image quality
    operationId: enhanceImageQuality
    security:
      - bearerAuth: []
    requestBody:
      required: true
      content:
        multipart/form-data:
          schema:
            type: object
            properties:
              image:
                type: string
                format: binary
              enhancements:
                type: array
                items:
                  type: string
                  enum: [noise_reduction, sharpening, color_correction, contrast_enhancement, upscaling]
              targetQuality:
                type: number
                minimum: 1
                maximum: 10
                default: 8
    responses:
      200:
        description: Enhanced image results
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/EnhancementResponse'
            example:
              enhancementId: "eh-123e4567-e89b-12d3-a456-426614174000"
              originalImageUrl: "https://cdn.imaginecreator.com/temp/original-123.png"
              enhancedImageUrl: "https://cdn.imaginecreator.com/enhanced/eh-123e4567.png"
              improvementScore: 1.4
              appliedEnhancements:
                - "noise_reduction"
                - "contrast_enhancement"
              qualityScores:
                before: 8.3
                after: 9.7
              processingTime: 8.5
      400:
        $ref: '#/components/responses/BadRequest'
      401:
        $ref: '#/components/responses/Unauthorized'
    tags: [Quality]
```

## User Management APIs

### 1. User Quotas and Usage

#### Get User Quotas
```yaml
/api/v1/user/quotas:
  get:
    summary: Get user generation quotas
    description: Returns current quota usage and limits for the authenticated user
    operationId: getUserQuotas
    security:
      - bearerAuth: []
    responses:
      200:
        description: User quota information
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/UserQuotasResponse'
            example:
              userId: "user-123"
              membershipTier: "professional"
              quotas:
                daily:
                  limit: 100
                  used: 25
                  remaining: 75
                  resetTime: "2024-01-16T00:00:00Z"
                monthly:
                  limit: 2000
                  used: 543
                  remaining: 1457
                  resetTime: "2024-02-01T00:00:00Z"
                concurrent:
                  limit: 5
                  active: 2
                  available: 3
              specialLimits:
                highQuality:
                  daily: { limit: 20, used: 5, remaining: 15 }
                batch:
                  daily: { limit: 5, used: 1, remaining: 4 }
              cost:
                monthlySpent: 21.72
                monthlyLimit: 100.00
                currency: "USD"
      401:
        $ref: '#/components/responses/Unauthorized'
    tags: [User]
```

#### Get Usage History
```yaml
/api/v1/user/usage:
  get:
    summary: Get user usage history
    description: Returns generation history and usage statistics for the authenticated user
    operationId: getUserUsage
    security:
      - bearerAuth: []
    parameters:
      - name: startDate
        in: query
        schema:
          type: string
          format: date
        description: Start date for usage history
      - name: endDate
        in: query
        schema:
          type: string
          format: date
        description: End date for usage history
      - name: limit
        in: query
        schema:
          type: integer
          minimum: 1
          maximum: 100
          default: 20
        description: Maximum number of records to return
      - name: offset
        in: query
        schema:
          type: integer
          minimum: 0
          default: 0
        description: Number of records to skip
    responses:
      200:
        description: Usage history
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/UsageHistoryResponse'
            example:
              userId: "user-123"
              period:
                start: "2024-01-01T00:00:00Z"
                end: "2024-01-15T23:59:59Z"
              summary:
                totalGenerations: 45
                successfulGenerations: 43
                failedGenerations: 2
                totalCost: 1.92
                averageQualityScore: 8.4
              generations:
                - generationId: "gen-111e1111"
                  prompt: "Mountain landscape in spring"
                  model: "gpt-image-1"
                  status: "completed"
                  qualityScore: 8.7
                  cost: 0.04
                  createdAt: "2024-01-15T10:30:00Z"
                  completedAt: "2024-01-15T10:30:28Z"
                - generationId: "gen-222e2222"
                  prompt: "Ocean waves at sunset"
                  model: "recraft"
                  status: "completed"
                  qualityScore: 9.1
                  cost: 0.03
                  createdAt: "2024-01-15T09:15:00Z"
                  completedAt: "2024-01-15T09:15:35Z"
              pagination:
                total: 45
                limit: 20
                offset: 0
                hasMore: true
      401:
        $ref: '#/components/responses/Unauthorized'
    tags: [User]
```

## Administrative APIs

### 1. Queue Management

#### Get Queue Status
```yaml
/api/v1/admin/queue/status:
  get:
    summary: Get system queue status
    description: Returns detailed information about all generation queues
    operationId: getQueueStatus
    security:
      - adminAuth: []
    responses:
      200:
        description: Queue status information
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/QueueStatusResponse'
            example:
              timestamp: "2024-01-15T10:30:00Z"
              queues:
                urgent:
                  active: 5
                  waiting: 2
                  completed: 1243
                  failed: 12
                  avgProcessingTime: 18.5
                high:
                  active: 8
                  waiting: 15
                  completed: 5621
                  failed: 67
                  avgProcessingTime: 22.3
                normal:
                  active: 10
                  waiting: 45
                  completed: 15432
                  failed: 234
                  avgProcessingTime: 25.7
                low:
                  active: 3
                  waiting: 23
                  completed: 8765
                  failed: 123
                  avgProcessingTime: 35.2
              totalActive: 26
              totalWaiting: 85
              systemLoad: 0.65
              estimatedWaitTime: 180
      401:
        $ref: '#/components/responses/Unauthorized'
      403:
        $ref: '#/components/responses/Forbidden'
    tags: [Admin]
```

#### Manage Queue Priority
```yaml
/api/v1/admin/queue/priority:
  post:
    summary: Adjust generation priority
    description: Changes the priority of a specific generation in the queue
    operationId: adjustGenerationPriority
    security:
      - adminAuth: []
    requestBody:
      required: true
      content:
        application/json:
          schema:
            type: object
            properties:
              generationId:
                type: string
              newPriority:
                type: string
                enum: [urgent, high, normal, low]
              reason:
                type: string
            required: [generationId, newPriority]
          example:
            generationId: "gen-123e4567-e89b-12d3-a456-426614174000"
            newPriority: "urgent"
            reason: "Customer escalation"
    responses:
      200:
        description: Priority updated successfully
        content:
          application/json:
            schema:
              type: object
              properties:
                success:
                  type: boolean
                  example: true
                generationId:
                  type: string
                  example: "gen-123e4567-e89b-12d3-a456-426614174000"
                oldPriority:
                  type: string
                  example: "normal"
                newPriority:
                  type: string
                  example: "urgent"
                newQueuePosition:
                  type: integer
                  example: 2
      400:
        $ref: '#/components/responses/BadRequest'
      401:
        $ref: '#/components/responses/Unauthorized'
      403:
        $ref: '#/components/responses/Forbidden'
    tags: [Admin]
```

### 2. System Metrics

#### Get System Metrics
```yaml
/api/v1/admin/metrics:
  get:
    summary: Get system performance metrics
    description: Returns comprehensive system metrics and performance data
    operationId: getSystemMetrics
    security:
      - adminAuth: []
    parameters:
      - name: timeRange
        in: query
        schema:
          type: string
          enum: [1h, 4h, 24h, 7d, 30d]
          default: 24h
        description: Time range for metrics
    responses:
      200:
        description: System metrics
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/SystemMetricsResponse'
            example:
              timestamp: "2024-01-15T10:30:00Z"
              timeRange: "24h"
              generation:
                totalRequests: 1256
                successful: 1198
                failed: 58
                successRate: 0.954
                avgProcessingTime: 24.3
                avgQualityScore: 8.2
              models:
                gpt-image-1:
                  requests: 632
                  successRate: 0.96
                  avgTime: 22.1
                  cost: 25.28
                recraft:
                  requests: 389
                  successRate: 0.94
                  avgTime: 26.8
                  cost: 11.67
                imagen-4:
                  requests: 235
                  successRate: 0.91
                  avgTime: 28.5
                  cost: 11.75
              system:
                cpuUsage: 0.68
                memoryUsage: 0.72
                diskUsage: 0.45
                activeConnections: 234
              costs:
                total: 48.70
                breakdown:
                  aiModels: 42.15
                  storage: 4.32
                  compute: 2.23
                currency: "USD"
      401:
        $ref: '#/components/responses/Unauthorized'
      403:
        $ref: '#/components/responses/Forbidden'
    tags: [Admin]
```

## WebSocket API Specification

### Generation Progress WebSocket

```typescript
// WebSocket connection for real-time progress updates
WebSocket: /ws/generation/{generationId}

// Connection example
const socket = new WebSocket('wss://api.imaginecreator.com/ws/generation/gen-123e4567');

// Message Types

// 1. Subscribe to progress updates
{
  "type": "subscribe",
  "generationId": "gen-123e4567-e89b-12d3-a456-426614174000"
}

// 2. Progress update (server -> client)
{
  "type": "progress",
  "generationId": "gen-123e4567-e89b-12d3-a456-426614174000",
  "data": {
    "stage": "processing",
    "percentage": 65,
    "message": "Enhancing image quality...",
    "estimatedTimeRemaining": 12,
    "timestamp": "2024-01-15T10:30:15Z"
  }
}

// 3. Generation complete (server -> client)
{
  "type": "complete",
  "generationId": "gen-123e4567-e89b-12d3-a456-426614174000",
  "data": {
    "status": "completed",
    "imageUrl": "https://cdn.imaginecreator.com/images/gen-123e4567.png",
    "thumbnailUrl": "https://cdn.imaginecreator.com/thumbnails/gen-123e4567.jpg",
    "qualityScore": 8.7,
    "processingTime": 28.5,
    "cost": 0.04
  }
}

// 4. Error notification (server -> client)
{
  "type": "error",
  "generationId": "gen-123e4567-e89b-12d3-a456-426614174000",
  "error": {
    "code": "MODEL_UNAVAILABLE",
    "message": "Selected AI model is temporarily unavailable",
    "retryable": true,
    "fallbackModel": "recraft"
  }
}

// 5. Unsubscribe from updates
{
  "type": "unsubscribe",
  "generationId": "gen-123e4567-e89b-12d3-a456-426614174000"
}
```

## Schema Definitions

### 1. Request Schemas

```yaml
components:
  schemas:
    SingleGenerationRequest:
      type: object
      required: [prompt]
      properties:
        prompt:
          type: string
          minLength: 1
          maxLength: 1000
          description: Text prompt for image generation
          example: "A futuristic cityscape at sunset"
        model:
          type: string
          enum: [gpt-image-1, recraft, imagen-4]
          default: "gpt-image-1"
          description: AI model to use for generation
        size:
          type: string
          enum: ["256x256", "512x512", "1024x1024", "1792x1024", "1024x1792", "2048x2048"]
          default: "1024x1024"
          description: Image dimensions
        quality:
          type: string
          enum: [standard, hd]
          default: "standard"
          description: Image quality level
        style:
          type: string
          enum: [vivid, natural, photorealistic, artistic, vector]
          description: Generation style (model-dependent)
        negativePrompt:
          type: string
          maxLength: 500
          description: What to avoid in the generated image
        seed:
          type: integer
          minimum: 0
          maximum: 4294967295
          description: Random seed for reproducible results
        steps:
          type: integer
          minimum: 1
          maximum: 50
          default: 20
          description: Number of generation steps
        cfgScale:
          type: number
          minimum: 1
          maximum: 20
          default: 7.5
          description: Classifier-free guidance scale
        webhook:
          type: string
          format: uri
          description: Webhook URL for completion notification

    BatchGenerationRequest:
      type: object
      required: [items]
      properties:
        items:
          type: array
          minItems: 1
          maxItems: 10
          items:
            $ref: '#/components/schemas/SingleGenerationRequest'
        priority:
          type: string
          enum: [urgent, high, normal, low]
          default: "normal"
          description: Batch processing priority
        webhook:
          type: string
          format: uri
          description: Webhook for batch completion notification
```

### 2. Response Schemas

```yaml
    GenerationResponse:
      type: object
      required: [generationId, status]
      properties:
        generationId:
          type: string
          format: uuid
          description: Unique generation identifier
        status:
          type: string
          enum: [queued, processing, completed, failed, cancelled]
        estimatedTime:
          type: integer
          description: Estimated completion time in seconds
        queuePosition:
          type: integer
          minimum: 1
          description: Position in processing queue
        progressUrl:
          type: string
          format: uri
          description: URL for progress polling
        websocketUrl:
          type: string
          description: WebSocket URL for real-time updates
        cost:
          type: object
          properties:
            estimated:
              type: number
              description: Estimated generation cost
            currency:
              type: string
              example: "USD"
        modelUsed:
          type: string
          description: Selected AI model for generation

    GenerationStatusResponse:
      type: object
      required: [generationId, status]
      properties:
        generationId:
          type: string
        status:
          type: string
          enum: [queued, processing, completed, failed, cancelled]
        stage:
          type: string
          enum: [queued, processing, enhancing, finalizing, completed, failed]
          description: Current processing stage
        progress:
          type: integer
          minimum: 0
          maximum: 100
          description: Completion percentage
        estimatedTimeRemaining:
          type: integer
          description: Remaining time in seconds
        queuePosition:
          type: integer
          nullable: true
          description: Current queue position if queued
        results:
          type: object
          nullable: true
          properties:
            imageUrl:
              type: string
              format: uri
            thumbnailUrl:
              type: string
              format: uri
            qualityScore:
              type: number
              minimum: 0
              maximum: 10
            metadata:
              type: object
              properties:
                model:
                  type: string
                size:
                  type: string
                processingTime:
                  type: number
                enhancementApplied:
                  type: boolean
        error:
          type: object
          nullable: true
          properties:
            code:
              type: string
            message:
              type: string
            retryable:
              type: boolean
        cost:
          type: object
          properties:
            actual:
              type: number
            currency:
              type: string
        createdAt:
          type: string
          format: date-time
        completedAt:
          type: string
          format: date-time
          nullable: true

    BatchGenerationResponse:
      type: object
      properties:
        batchId:
          type: string
          format: uuid
        generationIds:
          type: array
          items:
            type: string
            format: uuid
        totalItems:
          type: integer
        status:
          type: string
          enum: [processing, completed, partial_failure, failed]
        estimatedTime:
          type: integer
        progressUrl:
          type: string
          format: uri
        cost:
          type: object
          properties:
            estimated:
              type: number
            currency:
              type: string
```

### 3. Model and Quality Schemas

```yaml
    ModelsResponse:
      type: object
      properties:
        models:
          type: array
          items:
            type: object
            properties:
              id:
                type: string
              name:
                type: string
              provider:
                type: string
              status:
                type: string
                enum: [available, unavailable, degraded, maintenance]
              capabilities:
                type: object
                properties:
                  sizes:
                    type: array
                    items:
                      type: string
                  styles:
                    type: array
                    items:
                      type: string
                  quality:
                    type: array
                    items:
                      type: string
              pricing:
                type: object
                additionalProperties:
                  type: number
              limits:
                type: object
                properties:
                  maxConcurrent:
                    type: integer
                  rateLimit:
                    type: integer

    QualityAnalysisResponse:
      type: object
      properties:
        analysisId:
          type: string
        overallScore:
          type: number
          minimum: 0
          maximum: 10
        scores:
          type: object
          properties:
            technical:
              type: number
              minimum: 0
              maximum: 10
            aesthetic:
              type: number
              minimum: 0
              maximum: 10
            composition:
              type: number
              minimum: 0
              maximum: 10
            clarity:
              type: number
              minimum: 0
              maximum: 10
            color:
              type: number
              minimum: 0
              maximum: 10
        analysis:
          type: object
          properties:
            strengths:
              type: array
              items:
                type: string
            weaknesses:
              type: array
              items:
                type: string
        enhancement:
          type: object
          properties:
            suggested:
              type: boolean
            improvements:
              type: array
              items:
                type: object
                properties:
                  type:
                    type: string
                  confidence:
                    type: number
                    minimum: 0
                    maximum: 1
        processingTime:
          type: number
```

## Error Responses

```yaml
components:
  responses:
    BadRequest:
      description: Invalid request parameters
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorResponse'
          example:
            error:
              code: "INVALID_PARAMETERS"
              message: "Prompt is required and cannot be empty"
              details:
                field: "prompt"
                constraint: "minLength"
                value: ""

    Unauthorized:
      description: Authentication required
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorResponse'
          example:
            error:
              code: "UNAUTHORIZED"
              message: "Valid authentication token required"

    InsufficientQuota:
      description: User quota exceeded
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorResponse'
          example:
            error:
              code: "QUOTA_EXCEEDED"
              message: "Daily generation quota exceeded"
              details:
                quotaType: "daily"
                limit: 100
                used: 100
                resetTime: "2024-01-16T00:00:00Z"

    RateLimited:
      description: Rate limit exceeded
      headers:
        X-RateLimit-Limit:
          schema:
            type: integer
        X-RateLimit-Remaining:
          schema:
            type: integer
        X-RateLimit-Reset:
          schema:
            type: integer
        Retry-After:
          schema:
            type: integer
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorResponse'
          example:
            error:
              code: "RATE_LIMIT_EXCEEDED"
              message: "Generation rate limit exceeded"
              details:
                limit: 10
                window: 3600
                retryAfter: 1800

  schemas:
    ErrorResponse:
      type: object
      required: [error, timestamp, requestId]
      properties:
        error:
          type: object
          required: [code, message]
          properties:
            code:
              type: string
            message:
              type: string
            details:
              type: object
              additionalProperties: true
        timestamp:
          type: string
          format: date-time
        requestId:
          type: string
        path:
          type: string
```

## Client Integration Examples

### JavaScript/TypeScript SDK

```typescript
import axios, { AxiosInstance } from 'axios';
import EventSource from 'eventsource';

export class ImageGenerationClient {
  private client: AxiosInstance;
  private baseURL: string;

  constructor(baseURL: string, apiKey?: string) {
    this.baseURL = baseURL;
    this.client = axios.create({
      baseURL,
      timeout: 60000,
      headers: {
        'Content-Type': 'application/json',
        ...(apiKey && { 'X-API-Key': apiKey })
      }
    });

    // Add request interceptor for auth tokens
    this.client.interceptors.request.use((config) => {
      const token = this.getAuthToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });
  }

  // Generate single image
  async generateImage(request: {
    prompt: string;
    model?: string;
    size?: string;
    quality?: string;
    style?: string;
  }): Promise<GenerationResponse> {
    const response = await this.client.post('/api/v1/generate/single', request);
    return response.data;
  }

  // Generate batch of images
  async generateBatch(requests: GenerationRequest[]): Promise<BatchGenerationResponse> {
    const response = await this.client.post('/api/v1/generate/batch', {
      items: requests
    });
    return response.data;
  }

  // Get generation status
  async getStatus(generationId: string): Promise<GenerationStatus> {
    const response = await this.client.get(`/api/v1/generate/status/${generationId}`);
    return response.data;
  }

  // Cancel generation
  async cancelGeneration(generationId: string): Promise<void> {
    await this.client.delete(`/api/v1/generate/status/${generationId}`);
  }

  // Subscribe to progress updates via WebSocket
  subscribeToProgress(
    generationId: string,
    onProgress: (progress: ProgressUpdate) => void,
    onComplete: (result: GenerationResult) => void,
    onError: (error: GenerationError) => void
  ): WebSocket {
    const wsUrl = `${this.baseURL.replace('http', 'ws')}/ws/generation/${generationId}`;
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      socket.send(JSON.stringify({
        type: 'subscribe',
        generationId
      }));
    };

    socket.onmessage = (event) => {
      const message = JSON.parse(event.data);
      
      switch (message.type) {
        case 'progress':
          onProgress(message.data);
          break;
        case 'complete':
          onComplete(message.data);
          socket.close();
          break;
        case 'error':
          onError(message.error);
          socket.close();
          break;
      }
    };

    return socket;
  }

  // Poll for status updates (alternative to WebSocket)
  async pollStatus(
    generationId: string,
    onProgress: (status: GenerationStatus) => void,
    interval: number = 2000
  ): Promise<GenerationStatus> {
    return new Promise((resolve, reject) => {
      const poll = async () => {
        try {
          const status = await this.getStatus(generationId);
          onProgress(status);

          if (status.status === 'completed') {
            resolve(status);
          } else if (status.status === 'failed') {
            reject(new Error(status.error?.message || 'Generation failed'));
          } else {
            setTimeout(poll, interval);
          }
        } catch (error) {
          reject(error);
        }
      };

      poll();
    });
  }

  // Get available models
  async getModels(): Promise<Model[]> {
    const response = await this.client.get('/api/v1/models');
    return response.data.models;
  }

  // Analyze image quality
  async analyzeQuality(imageFile: File): Promise<QualityAnalysis> {
    const formData = new FormData();
    formData.append('image', imageFile);

    const response = await this.client.post('/api/v1/quality/analyze', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    return response.data;
  }

  // Get user quotas
  async getQuotas(): Promise<UserQuotas> {
    const response = await this.client.get('/api/v1/user/quotas');
    return response.data;
  }

  private getAuthToken(): string | null {
    // Implementation depends on your auth system
    return localStorage.getItem('access_token');
  }
}

// Usage example
const client = new ImageGenerationClient('https://api.imaginecreator.com');

// Generate image with progress tracking
async function generateWithProgress() {
  try {
    // Start generation
    const generation = await client.generateImage({
      prompt: 'A beautiful mountain landscape at sunset',
      model: 'gpt-image-1',
      size: '1024x1024',
      quality: 'hd'
    });

    console.log('Generation started:', generation.generationId);

    // Subscribe to progress updates
    const socket = client.subscribeToProgress(
      generation.generationId,
      (progress) => {
        console.log(`Progress: ${progress.percentage}% - ${progress.message}`);
      },
      (result) => {
        console.log('Generation complete!', result.imageUrl);
      },
      (error) => {
        console.error('Generation failed:', error.message);
      }
    );

  } catch (error) {
    console.error('Failed to start generation:', error);
  }
}
```

### Python SDK Example

```python
import requests
import websocket
import json
import threading
import time
from typing import Dict, Any, Optional, Callable

class ImageGenerationClient:
    def __init__(self, base_url: str, api_key: Optional[str] = None):
        self.base_url = base_url.rstrip('/')
        self.session = requests.Session()
        self.session.timeout = 60
        
        if api_key:
            self.session.headers.update({'X-API-Key': api_key})
            
        self.access_token = None

    def set_auth_token(self, token: str):
        """Set authentication token"""
        self.access_token = token
        self.session.headers.update({'Authorization': f'Bearer {token}'})

    def generate_image(self, **kwargs) -> Dict[str, Any]:
        """Generate a single image"""
        response = self.session.post(
            f'{self.base_url}/api/v1/generate/single',
            json=kwargs
        )
        response.raise_for_status()
        return response.json()

    def generate_batch(self, items: list, priority: str = 'normal') -> Dict[str, Any]:
        """Generate multiple images in batch"""
        response = self.session.post(
            f'{self.base_url}/api/v1/generate/batch',
            json={'items': items, 'priority': priority}
        )
        response.raise_for_status()
        return response.json()

    def get_status(self, generation_id: str) -> Dict[str, Any]:
        """Get generation status"""
        response = self.session.get(
            f'{self.base_url}/api/v1/generate/status/{generation_id}'
        )
        response.raise_for_status()
        return response.json()

    def cancel_generation(self, generation_id: str) -> Dict[str, Any]:
        """Cancel an ongoing generation"""
        response = self.session.delete(
            f'{self.base_url}/api/v1/generate/status/{generation_id}'
        )
        response.raise_for_status()
        return response.json()

    def poll_status(
        self, 
        generation_id: str, 
        on_progress: Optional[Callable] = None,
        interval: float = 2.0
    ) -> Dict[str, Any]:
        """Poll for status updates until completion"""
        while True:
            status = self.get_status(generation_id)
            
            if on_progress:
                on_progress(status)
                
            if status['status'] in ['completed', 'failed', 'cancelled']:
                return status
                
            time.sleep(interval)

    def subscribe_to_progress(
        self,
        generation_id: str,
        on_progress: Callable,
        on_complete: Callable,
        on_error: Callable
    ):
        """Subscribe to WebSocket progress updates"""
        ws_url = self.base_url.replace('http', 'ws')
        ws_url = f"{ws_url}/ws/generation/{generation_id}"
        
        def on_message(ws, message):
            data = json.loads(message)
            
            if data['type'] == 'progress':
                on_progress(data['data'])
            elif data['type'] == 'complete':
                on_complete(data['data'])
                ws.close()
            elif data['type'] == 'error':
                on_error(data['error'])
                ws.close()
        
        def on_open(ws):
            ws.send(json.dumps({
                'type': 'subscribe',
                'generationId': generation_id
            }))
        
        ws = websocket.WebSocketApp(
            ws_url,
            on_message=on_message,
            on_open=on_open,
            header={'Authorization': f'Bearer {self.access_token}'}
        )
        
        # Run in background thread
        thread = threading.Thread(target=ws.run_forever)
        thread.daemon = True
        thread.start()
        
        return ws

    def get_models(self) -> Dict[str, Any]:
        """Get available AI models"""
        response = self.session.get(f'{self.base_url}/api/v1/models')
        response.raise_for_status()
        return response.json()

    def analyze_quality(self, image_path: str) -> Dict[str, Any]:
        """Analyze image quality"""
        with open(image_path, 'rb') as f:
            files = {'image': f}
            response = self.session.post(
                f'{self.base_url}/api/v1/quality/analyze',
                files=files
            )
        response.raise_for_status()
        return response.json()

    def get_quotas(self) -> Dict[str, Any]:
        """Get user quotas and usage"""
        response = self.session.get(f'{self.base_url}/api/v1/user/quotas')
        response.raise_for_status()
        return response.json()

    def get_usage_history(self, **params) -> Dict[str, Any]:
        """Get usage history"""
        response = self.session.get(
            f'{self.base_url}/api/v1/user/usage',
            params=params
        )
        response.raise_for_status()
        return response.json()

# Usage example
client = ImageGenerationClient('https://api.imaginecreator.com')
client.set_auth_token('your-jwt-token')

# Generate image with WebSocket progress tracking
def generate_with_progress():
    # Start generation
    result = client.generate_image(
        prompt='A serene mountain lake at sunrise',
        model='gpt-image-1',
        size='1024x1024',
        quality='hd'
    )
    
    generation_id = result['generationId']
    print(f'Generation started: {generation_id}')
    
    # Subscribe to progress
    client.subscribe_to_progress(
        generation_id,
        on_progress=lambda p: print(f"Progress: {p['percentage']}% - {p['message']}"),
        on_complete=lambda r: print(f"Complete! Image URL: {r['imageUrl']}"),
        on_error=lambda e: print(f"Error: {e['message']}")
    )
    
    # Keep main thread alive
    input("Press Enter to exit...")

if __name__ == '__main__':
    generate_with_progress()
```

This comprehensive API specification provides complete documentation for the Image Generation Service, including all endpoints, real-time WebSocket integration, quality assessment, administrative functions, and practical client integration examples in both TypeScript and Python.