# AI Agent System - API Specification

> **📖 AG-UI Protocol Reference**: This API integrates with our custom AG-UI protocol for real-time AI agent interactions. See [AG-UI Developer Guide](../../specialized/ag-ui-guide/README.md) for complete understanding of the event system, types, and WebSocket implementation patterns.

## Overview

This document provides comprehensive API specification for the AI Agent System, including REST endpoints, WebSocket events, and AG-UI protocol integration. All APIs follow OpenAPI 3.0 specification and NestJS best practices.

## Base Configuration

```yaml
openapi: 3.0.3
info:
  title: ImagineCreator AI Agent System API
  version: 1.0.0
  description: Intelligent AI agent orchestration for automated image creation workflows
  contact:
    name: Development Team
    url: https://github.com/imaginecreator/ai-agent-system
servers:
  - url: http://localhost:8092
    description: Development server
  - url: https://api.imaginecreator.com/ai-agents
    description: Production server
security:
  - bearerAuth: []
```

## Authentication

```yaml
components:
  securitySchemes:
    bearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
      description: JWT token obtained from User Management System
```

All API endpoints require valid JWT authentication. WebSocket connections authenticate during the handshake process.

## REST API Endpoints

### 1. Agent Management Endpoints

#### Get Agent Status
```yaml
/agents/{agentType}/status:
  get:
    summary: Get current status of specific agent
    parameters:
      - name: agentType
        in: path
        required: true
        schema:
          $ref: '#/components/schemas/AgentType'
    responses:
      200:
        description: Agent status retrieved successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/AgentStatusResponse'
    tags: [Agent Management]
```

#### Get Agent Capabilities
```yaml
/agents/{agentType}/capabilities:
  get:
    summary: Get agent capabilities and supported operations
    parameters:
      - name: agentType
        in: path
        required: true
        schema:
          $ref: '#/components/schemas/AgentType'
    responses:
      200:
        description: Agent capabilities retrieved successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/AgentCapabilitiesResponse'
    tags: [Agent Management]
```

#### Get Agent Health
```yaml
/agents/health:
  get:
    summary: Get health status of all agents
    responses:
      200:
        description: Health status retrieved successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/SystemHealthResponse'
    tags: [Agent Management]
```

### 2. Template Agent Endpoints

#### Discover Templates
```yaml
/template-agent/discover:
  post:
    summary: Discover and recommend templates based on natural language description
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/TemplateDiscoveryRequest'
          examples:
            basic_search:
              summary: Basic template search
              value:
                description: "Create a professional logo for a tech startup"
                maxResults: 10
                filters:
                  minRating: 4.0
                  visibility: "public"
            advanced_search:
              summary: Advanced search with specific requirements
              value:
                description: "Generate an artistic portrait with vintage style"
                keywords: ["portrait", "vintage", "artistic"]
                categories: ["art", "photography"]
                complexity: "moderate"
                maxResults: 15
    responses:
      200:
        description: Templates discovered successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/TemplateDiscoveryResponse'
      400:
        $ref: '#/components/responses/BadRequest'
      401:
        $ref: '#/components/responses/Unauthorized'
      429:
        $ref: '#/components/responses/RateLimited'
    tags: [Template Agent]
```

#### Optimize Template
```yaml
/template-agent/optimize:
  post:
    summary: Get optimization suggestions for a specific template
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/TemplateOptimizationRequest'
    responses:
      200:
        description: Template optimization suggestions generated
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/TemplateOptimizationResponse'
    tags: [Template Agent]
```

#### Analyze Template Quality
```yaml
/template-agent/analyze-quality:
  post:
    summary: Analyze template quality and provide improvement recommendations
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/TemplateQualityAnalysisRequest'
    responses:
      200:
        description: Template quality analysis completed
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/TemplateQualityAnalysisResponse'
    tags: [Template Agent]
```

### 3. Generation Agent Endpoints

#### Generate Image
```yaml
/generation-agent/generate:
  post:
    summary: Generate image using AI models with intelligent optimization
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/GenerationRequest'
          examples:
            basic_generation:
              summary: Basic image generation
              value:
                prompt: "A futuristic city skyline at sunset"
                model: "dall-e-3"
                size: "1024x1024"
                quality: "hd"
            template_based:
              summary: Template-based generation
              value:
                prompt: "A professional headshot"
                templateId: "template-123"
                model: "dall-e-3"
                size: "1024x1792"
                style: "natural"
                qualityRequirements:
                  minimumScore: 0.8
                  requiredElements: ["professional", "clean background"]
    responses:
      200:
        description: Image generated successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/GenerationResponse'
      202:
        description: Generation request accepted, processing asynchronously
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/AsyncGenerationResponse'
      400:
        $ref: '#/components/responses/BadRequest'
      402:
        $ref: '#/components/responses/PaymentRequired'
      429:
        $ref: '#/components/responses/RateLimited'
    tags: [Generation Agent]
```

#### Get Generation Status
```yaml
/generation-agent/status/{generationId}:
  get:
    summary: Get status of ongoing image generation
    parameters:
      - name: generationId
        in: path
        required: true
        schema:
          type: string
          format: uuid
    responses:
      200:
        description: Generation status retrieved successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/GenerationStatusResponse'
    tags: [Generation Agent]
```

#### Batch Generate
```yaml
/generation-agent/batch-generate:
  post:
    summary: Generate multiple images with different parameters
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/BatchGenerationRequest'
    responses:
      202:
        description: Batch generation request accepted
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/BatchGenerationResponse'
    tags: [Generation Agent]
```

### 4. Workflow Agent Endpoints

#### Execute Workflow
```yaml
/workflow-agent/execute:
  post:
    summary: Execute a predefined workflow with multiple steps
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/WorkflowExecutionRequest'
          examples:
            logo_creation:
              summary: Logo creation workflow
              value:
                workflowDefinitionId: "logo-creation-v1"
                context:
                  variables:
                    businessName: "TechCorp"
                    industry: "technology"
                    style: "modern"
                  userInput:
                    colors: ["blue", "white"]
                    requirements: "Clean and professional"
                priority: "high"
    responses:
      200:
        description: Workflow execution completed
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/WorkflowExecutionResponse'
      202:
        description: Workflow execution started asynchronously
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/AsyncWorkflowResponse'
    tags: [Workflow Agent]
```

#### Get Workflow Status
```yaml
/workflow-agent/status/{executionId}:
  get:
    summary: Get status of workflow execution
    parameters:
      - name: executionId
        in: path
        required: true
        schema:
          type: string
          format: uuid
    responses:
      200:
        description: Workflow status retrieved successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/WorkflowStatusResponse'
    tags: [Workflow Agent]
```

#### List Workflow Definitions
```yaml
/workflow-agent/definitions:
  get:
    summary: Get available workflow definitions
    parameters:
      - name: category
        in: query
        schema:
          type: string
      - name: complexity
        in: query
        schema:
          $ref: '#/components/schemas/ComplexityLevel'
    responses:
      200:
        description: Workflow definitions retrieved successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/WorkflowDefinitionsResponse'
    tags: [Workflow Agent]
```

#### Pause/Resume Workflow
```yaml
/workflow-agent/{executionId}/pause:
  post:
    summary: Pause workflow execution
    parameters:
      - name: executionId
        in: path
        required: true
        schema:
          type: string
          format: uuid
    responses:
      200:
        description: Workflow paused successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/WorkflowControlResponse'
    tags: [Workflow Agent]

/workflow-agent/{executionId}/resume:
  post:
    summary: Resume paused workflow execution
    parameters:
      - name: executionId
        in: path
        required: true
        schema:
          type: string
          format: uuid
    responses:
      200:
        description: Workflow resumed successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/WorkflowControlResponse'
    tags: [Workflow Agent]
```

### 5. Collaboration Agent Endpoints ⚠️ **Phase 2 Enhancement**

#### Create Collaborative Session
```yaml
/collaboration-agent/sessions:
  post:
    summary: Create a new collaborative session for multi-user workflows
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/CreateCollaborationSessionRequest'
    responses:
      201:
        description: Collaborative session created successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CollaborationSessionResponse'
    tags: [Collaboration Agent]
```

#### Join Collaborative Session
```yaml
/collaboration-agent/sessions/{sessionId}/join:
  post:
    summary: Join an existing collaborative session
    parameters:
      - name: sessionId
        in: path
        required: true
        schema:
          type: string
          format: uuid
    responses:
      200:
        description: Successfully joined collaborative session
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/JoinSessionResponse'
    tags: [Collaboration Agent]
```

#### Get Session Participants
```yaml
/collaboration-agent/sessions/{sessionId}/participants:
  get:
    summary: Get list of session participants
    parameters:
      - name: sessionId
        in: path
        required: true
        schema:
          type: string
          format: uuid
    responses:
      200:
        description: Participants retrieved successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/SessionParticipantsResponse'
    tags: [Collaboration Agent]
```

#### Update Session Permissions
```yaml
/collaboration-agent/sessions/{sessionId}/permissions:
  put:
    summary: Update session permissions and participant roles
    parameters:
      - name: sessionId
        in: path
        required: true
        schema:
          type: string
          format: uuid
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/UpdateSessionPermissionsRequest'
    responses:
      200:
        description: Permissions updated successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/SessionPermissionsResponse'
    tags: [Collaboration Agent]
```

### 6. Analytics Agent Endpoints ⚠️ **Phase 2 Enhancement**

#### Get Performance Analytics
```yaml
/analytics-agent/performance:
  post:
    summary: Get performance analytics for agents and workflows
    requestBody:
      required: true
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/AnalyticsRequest'
    responses:
      200:
        description: Analytics data retrieved successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/AnalyticsResponse'
    tags: [Analytics Agent]
```

#### Get Usage Insights
```yaml
/analytics-agent/insights:
  get:
    summary: Get AI-generated insights about system usage
    parameters:
      - name: timeRange
        in: query
        required: true
        schema:
          type: string
          enum: [1h, 24h, 7d, 30d, 90d]
      - name: agentType
        in: query
        schema:
          $ref: '#/components/schemas/AgentType'
    responses:
      200:
        description: Usage insights generated successfully
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/UsageInsightsResponse'
    tags: [Analytics Agent]
```

## WebSocket API Specification

### Connection Endpoint
```
ws://localhost:8092/ai-agents
```

### Authentication
WebSocket connections must include JWT token in the connection headers:
```javascript
const socket = io('ws://localhost:8092/ai-agents', {
  auth: {
    token: 'your-jwt-token'
  }
});
```

### Event Types

#### 1. Agent Request Events

##### agent_request
```typescript
// Client -> Server
interface AgentRequestEvent {
  event: 'agent_request';
  data: {
    requestId: string;
    agentType: AgentType;
    operation: string;
    payload: any;
    priority?: RequestPriority;
    timeout?: number;
  };
}

// Example: Template Discovery Request
{
  "event": "agent_request",
  "data": {
    "requestId": "req-123",
    "agentType": "template",
    "operation": "discover_templates",
    "payload": {
      "description": "Create a professional business card",
      "maxResults": 10
    },
    "priority": "normal"
  }
}
```

##### agent_response
```typescript
// Server -> Client
interface AgentResponseEvent {
  event: 'agent_response';
  data: {
    requestId: string;
    agentType: AgentType;
    operation: string;
    result: any;
    success: boolean;
    processingTime: number;
    metadata?: any;
  };
}
```

##### agent_error
```typescript
// Server -> Client
interface AgentErrorEvent {
  event: 'agent_error';
  data: {
    requestId: string;
    agentType: AgentType;
    operation: string;
    error: {
      code: string;
      message: string;
      details?: any;
      retryable: boolean;
    };
  };
}
```

#### 2. Progress Events

##### agent_progress
```typescript
// Server -> Client
interface AgentProgressEvent {
  event: 'agent_progress';
  data: {
    requestId: string;
    agentType: AgentType;
    operation: string;
    progress: number; // 0-100
    stage: string;
    estimatedTimeRemaining?: number;
    message?: string;
  };
}

// Example: Image Generation Progress
{
  "event": "agent_progress",
  "data": {
    "requestId": "req-456",
    "agentType": "generation",
    "operation": "generate_image",
    "progress": 45,
    "stage": "processing",
    "estimatedTimeRemaining": 15,
    "message": "Optimizing generation parameters..."
  }
}
```

#### 3. Custom AG-UI Events

##### template_discovered
```typescript
// Server -> Client
interface TemplateDiscoveredEvent {
  event: 'template_discovered';
  data: {
    requestId: string;
    templates: DiscoveredTemplate[];
    optimizations: TemplateOptimization[];
    searchMetrics: SearchMetrics;
    timestamp: string;
  };
}
```

##### generation_started
```typescript
// Server -> Client
interface GenerationStartedEvent {
  event: 'generation_started';
  data: {
    generationId: string;
    requestId: string;
    model: string;
    parameters: GenerationParameters;
    estimatedTime: number;
    queuePosition?: number;
  };
}
```

##### generation_progress
```typescript
// Server -> Client
interface GenerationProgressEvent {
  event: 'generation_progress';
  data: {
    generationId: string;
    requestId: string;
    progress: number;
    stage: 'queued' | 'processing' | 'post_processing' | 'quality_check';
    message?: string;
    estimatedTimeRemaining?: number;
  };
}
```

##### generation_completed
```typescript
// Server -> Client
interface GenerationCompletedEvent {
  event: 'generation_completed';
  data: {
    generationId: string;
    requestId: string;
    images: GeneratedImage[];
    qualityAssessment: QualityAssessment;
    processingTime: number;
    optimizationSuggestions?: OptimizationSuggestion[];
  };
}
```

#### 4. Workflow Events

##### workflow_execute
```typescript
// Client -> Server
interface WorkflowExecuteEvent {
  event: 'workflow_execute';
  data: {
    requestId: string;
    workflowDefinitionId: string;
    context: WorkflowContext;
    priority?: RequestPriority;
  };
}
```

##### workflow_step_completed
```typescript
// Server -> Client
interface WorkflowStepCompletedEvent {
  event: 'workflow_step_completed';
  data: {
    workflowId: string;
    executionId: string;
    stepId: string;
    stepName: string;
    result: any;
    progress: number;
    nextStep?: string;
    timestamp: string;
  };
}
```

##### workflow_completed
```typescript
// Server -> Client
interface WorkflowCompletedEvent {
  event: 'workflow_completed';
  data: {
    workflowId: string;
    executionId: string;
    status: 'completed' | 'failed';
    result?: any;
    error?: WorkflowError;
    metrics: ExecutionMetrics;
    totalTime: number;
  };
}
```

#### 5. Collaboration Events

##### collaboration_join
```typescript
// Client -> Server
interface CollaborationJoinEvent {
  event: 'collaboration_join';
  data: {
    sessionId: string;
    role?: ParticipantRole;
  };
}
```

##### collaboration_update
```typescript
// Server -> Client (broadcast to all participants) ⚠️ **Phase 2**
interface CollaborationUpdateEvent {
  event: 'collaboration_update';
  data: {
    sessionId: string;
    updateType: UpdateType;
    userId: string;
    operation: UpdateOperation;
    data: any;
    timestamp: string;
    version: number;
  };
}
```

##### collaboration_cursor
```typescript
// Client -> Server & Server -> Client (broadcast) ⚠️ **Phase 2**
interface CollaborationCursorEvent {
  event: 'collaboration_cursor';
  data: {
    sessionId: string;
    userId: string;
    cursor: {
      x: number;
      y: number;
      element?: string;
    };
    timestamp: string;
  };
}
```

##### collaboration_participant_joined
```typescript
// Server -> Client (broadcast) ⚠️ **Phase 2**
interface ParticipantJoinedEvent {
  event: 'collaboration_participant_joined';
  data: {
    sessionId: string;
    participant: SessionParticipant;
    totalParticipants: number;
  };
}
```

##### collaboration_participant_left
```typescript
// Server -> Client (broadcast) ⚠️ **Phase 2**
interface ParticipantLeftEvent {
  event: 'collaboration_participant_left';
  data: {
    sessionId: string;
    userId: string;
    totalParticipants: number;
  };
}
```

#### 6. System Events

##### system_status
```typescript
// Server -> Client
interface SystemStatusEvent {
  event: 'system_status';
  data: {
    agents: Record<AgentType, AgentStatus>;
    load: number;
    queueSize: number;
    timestamp: string;
  };
}
```

##### rate_limit_warning
```typescript
// Server -> Client
interface RateLimitWarningEvent {
  event: 'rate_limit_warning';
  data: {
    operation: string;
    remaining: number;
    resetTime: string;
    suggestion?: string;
  };
}
```

## Schema Definitions

### 1. Core Schemas

```yaml
components:
  schemas:
    AgentType:
      type: string
      enum: [template, generation, workflow, collaboration, analytics]
      description: Type of AI agent

    AgentStatus:
      type: string
      enum: [initializing, ready, busy, error, maintenance, offline]
      description: Current status of an agent

    RequestPriority:
      type: string
      enum: [low, normal, high, critical]
      description: Priority level for agent requests

    AgentStatusResponse:
      type: object
      properties:
        agentType:
          $ref: '#/components/schemas/AgentType'
        status:
          $ref: '#/components/schemas/AgentStatus'
        uptime:
          type: integer
          description: Agent uptime in seconds
        version:
          type: string
        load:
          type: number
          minimum: 0
          maximum: 1
        queueSize:
          type: integer
          minimum: 0
        lastHealthCheck:
          type: string
          format: date-time
        capabilities:
          type: array
          items:
            type: string
```

### 2. Template Agent Schemas

```yaml
    TemplateDiscoveryRequest:
      type: object
      required: [description]
      properties:
        description:
          type: string
          minLength: 10
          maxLength: 1000
          description: Natural language description of desired template
          example: "Create a professional logo for a tech startup"
        keywords:
          type: array
          items:
            type: string
          maxItems: 10
          example: ["logo", "tech", "startup", "professional"]
        categories:
          type: array
          items:
            type: string
          maxItems: 5
          example: ["business", "technology"]
        complexity:
          $ref: '#/components/schemas/ComplexityLevel'
        maxResults:
          type: integer
          minimum: 1
          maximum: 50
          default: 10
        filters:
          $ref: '#/components/schemas/TemplateFilters'

    TemplateFilters:
      type: object
      properties:
        authorId:
          type: string
          format: uuid
        minRating:
          type: number
          minimum: 0
          maximum: 5
        maxPrice:
          type: number
          minimum: 0
        visibility:
          type: string
          enum: [public, private, premium]
        dateRange:
          $ref: '#/components/schemas/DateRange'

    TemplateDiscoveryResponse:
      type: object
      properties:
        templates:
          type: array
          items:
            $ref: '#/components/schemas/DiscoveredTemplate'
        optimizations:
          type: array
          items:
            $ref: '#/components/schemas/TemplateOptimization'
        searchMetrics:
          $ref: '#/components/schemas/SearchMetrics'
        recommendations:
          type: array
          items:
            $ref: '#/components/schemas/Recommendation'
        processingTime:
          type: number
          description: Processing time in milliseconds

    DiscoveredTemplate:
      type: object
      properties:
        id:
          type: string
          format: uuid
        title:
          type: string
        description:
          type: string
        prompt:
          type: string
        author:
          $ref: '#/components/schemas/AuthorInfo'
        tags:
          type: array
          items:
            $ref: '#/components/schemas/TagInfo'
        rating:
          type: number
          minimum: 0
          maximum: 5
        usageCount:
          type: integer
          minimum: 0
        relevanceScore:
          type: number
          minimum: 0
          maximum: 1
          description: How relevant this template is to the search query
        qualityScore:
          type: number
          minimum: 0
          maximum: 1
          description: Overall quality assessment of the template
        optimizations:
          type: array
          items:
            type: string
          description: Suggested optimizations for this template
        examples:
          type: array
          items:
            $ref: '#/components/schemas/GenerationExample'
        createdAt:
          type: string
          format: date-time
        updatedAt:
          type: string
          format: date-time
```

### 3. Generation Agent Schemas

```yaml
    GenerationRequest:
      type: object
      required: [prompt, model, size]
      properties:
        prompt:
          type: string
          minLength: 10
          maxLength: 4000
          description: Text prompt for image generation
        templateId:
          type: string
          format: uuid
          description: Optional template to base generation on
        model:
          $ref: '#/components/schemas/AIModel'
        size:
          $ref: '#/components/schemas/ImageSize'
        quality:
          $ref: '#/components/schemas/QualityLevel'
        style:
          $ref: '#/components/schemas/ImageStyle'
        seed:
          type: integer
          minimum: 0
          maximum: 2147483647
          description: Random seed for reproducible results
        negativePrompt:
          type: string
          maxLength: 1000
          description: Elements to avoid in the generation
        qualityRequirements:
          $ref: '#/components/schemas/QualityRequirements'

    AIModel:
      type: string
      enum: [gpt-image-1, recraft, imagen-4]
      description: AI model to use for generation

    ImageSize:
      type: string
      enum: [1024x1024, 1024x1792, 1792x1024, 512x512, 512x768, 768x512]
      description: Generated image dimensions

    QualityLevel:
      type: string
      enum: [standard, hd, ultra_hd]
      description: Quality level for generation

    ImageStyle:
      type: string
      enum: [vivid, natural, artistic, photographic, illustration]
      description: Visual style for the generated image

    GenerationResponse:
      type: object
      properties:
        images:
          type: array
          items:
            $ref: '#/components/schemas/GeneratedImage'
        revisedPrompt:
          type: string
          description: AI-optimized version of the original prompt
        qualityAssessment:
          $ref: '#/components/schemas/QualityAssessment'
        optimizationSuggestions:
          type: array
          items:
            $ref: '#/components/schemas/OptimizationSuggestion'
        usage:
          $ref: '#/components/schemas/UsageMetrics'
        processingTime:
          type: number
          description: Total processing time in milliseconds

    GeneratedImage:
      type: object
      properties:
        id:
          type: string
          format: uuid
        url:
          type: string
          format: uri
          description: URL to access the generated image
        thumbnailUrl:
          type: string
          format: uri
          description: URL to access thumbnail version
        parameters:
          $ref: '#/components/schemas/GenerationParameters'
        qualityScore:
          type: number
          minimum: 0
          maximum: 1
          description: AI-assessed quality score
        fileSize:
          type: integer
          minimum: 0
          description: File size in bytes
        dimensions:
          $ref: '#/components/schemas/ImageDimensions'
        format:
          type: string
          enum: [png, jpg, webp]
        generatedAt:
          type: string
          format: date-time
```

### 4. Workflow Agent Schemas

```yaml
    WorkflowExecutionRequest:
      type: object
      required: [workflowDefinitionId]
      properties:
        workflowDefinitionId:
          type: string
          format: uuid
          description: ID of the workflow definition to execute
        context:
          $ref: '#/components/schemas/WorkflowContext'
        priority:
          $ref: '#/components/schemas/RequestPriority'
        timeout:
          type: integer
          minimum: 1000
          maximum: 3600000
          default: 300000
          description: Maximum execution time in milliseconds

    WorkflowContext:
      type: object
      properties:
        variables:
          type: object
          additionalProperties: true
          description: Variables to pass to workflow steps
        userInput:
          type: object
          additionalProperties: true
          description: User-provided input data
        permissions:
          $ref: '#/components/schemas/WorkflowPermissions'

    WorkflowExecutionResponse:
      type: object
      properties:
        id:
          type: string
          format: uuid
          description: Unique execution ID
        workflowId:
          type: string
          format: uuid
        status:
          $ref: '#/components/schemas/WorkflowStatus'
        stepResults:
          type: object
          additionalProperties:
            $ref: '#/components/schemas/StepResult'
        metrics:
          $ref: '#/components/schemas/ExecutionMetrics'
        error:
          $ref: '#/components/schemas/WorkflowError'
        startedAt:
          type: string
          format: date-time
        completedAt:
          type: string
          format: date-time

    WorkflowStatus:
      type: string
      enum: [pending, running, paused, completed, failed, cancelled]
      description: Current status of workflow execution

    WorkflowDefinitionsResponse:
      type: object
      properties:
        definitions:
          type: array
          items:
            $ref: '#/components/schemas/WorkflowDefinitionSummary'
        total:
          type: integer
        categories:
          type: array
          items:
            type: string

    WorkflowDefinitionSummary:
      type: object
      properties:
        id:
          type: string
          format: uuid
        name:
          type: string
        description:
          type: string
        version:
          type: string
        category:
          type: string
        complexity:
          $ref: '#/components/schemas/ComplexityLevel'
        estimatedTime:
          type: integer
          description: Estimated execution time in seconds
        stepCount:
          type: integer
        tags:
          type: array
          items:
            type: string
        createdAt:
          type: string
          format: date-time
```

### 5. Collaboration Agent Schemas

```yaml
    CreateCollaborationSessionRequest:
      type: object
      required: [workflowId, name]
      properties:
        workflowId:
          type: string
          format: uuid
        name:
          type: string
          minLength: 3
          maxLength: 100
        description:
          type: string
          maxLength: 500
        permissions:
          $ref: '#/components/schemas/CollaborationPermissions'
        initialParticipants:
          type: array
          items:
            $ref: '#/components/schemas/InviteParticipant'
          maxItems: 50

    CollaborationSessionResponse:
      type: object
      properties:
        id:
          type: string
          format: uuid
        workflowId:
          type: string
          format: uuid
        ownerId:
          type: string
          format: uuid
        name:
          type: string
        description:
          type: string
        participants:
          type: array
          items:
            $ref: '#/components/schemas/SessionParticipant'
        permissions:
          $ref: '#/components/schemas/CollaborationPermissions'
        status:
          $ref: '#/components/schemas/SessionStatus'
        websocketUrl:
          type: string
          format: uri
          description: WebSocket URL for real-time communication
        createdAt:
          type: string
          format: date-time
        expiresAt:
          type: string
          format: date-time

    SessionParticipant:
      type: object
      properties:
        userId:
          type: string
          format: uuid
        role:
          $ref: '#/components/schemas/ParticipantRole'
        permissions:
          $ref: '#/components/schemas/ParticipantPermissions'
        status:
          $ref: '#/components/schemas/ParticipantStatus'
        joinedAt:
          type: string
          format: date-time
        lastActiveAt:
          type: string
          format: date-time

    ParticipantRole:
      type: string
      enum: [owner, editor, viewer, commenter]
      description: Role of participant in collaborative session

    SessionStatus:
      type: string
      enum: [active, paused, completed, archived]
      description: Current status of collaborative session
```

### 6. Analytics Agent Schemas

```yaml
    AnalyticsRequest:
      type: object
      required: [query, timeRange]
      properties:
        query:
          $ref: '#/components/schemas/AnalyticsQuery'
        timeRange:
          $ref: '#/components/schemas/TimeRange'
        aggregation:
          $ref: '#/components/schemas/AggregationOptions'
        filters:
          $ref: '#/components/schemas/AnalyticsFilters'

    AnalyticsQuery:
      type: object
      required: [metrics]
      properties:
        metrics:
          type: array
          items:
            $ref: '#/components/schemas/MetricType'
          minItems: 1
        dimensions:
          type: array
          items:
            $ref: '#/components/schemas/DimensionType'
        segments:
          type: array
          items:
            $ref: '#/components/schemas/SegmentDefinition'

    MetricType:
      type: string
      enum: [
        agent_requests,
        response_time,
        success_rate,
        error_rate,
        user_satisfaction,
        quality_score,
        usage_frequency,
        conversion_rate,
        collaboration_activity
      ]
      description: Type of metric to analyze

    AnalyticsResponse:
      type: object
      properties:
        data:
          type: array
          items:
            $ref: '#/components/schemas/AnalyticsDataPoint'
        insights:
          type: array
          items:
            $ref: '#/components/schemas/AnalyticsInsight'
        trends:
          type: array
          items:
            $ref: '#/components/schemas/TrendAnalysis'
        recommendations:
          type: array
          items:
            $ref: '#/components/schemas/AnalyticsRecommendation'
        metadata:
          $ref: '#/components/schemas/AnalyticsMetadata'

    UsageInsightsResponse:
      type: object
      properties:
        summary:
          $ref: '#/components/schemas/UsageSummary'
        patterns:
          type: array
          items:
            $ref: '#/components/schemas/UsagePattern'
        anomalies:
          type: array
          items:
            $ref: '#/components/schemas/UsageAnomaly'
        forecasts:
          type: array
          items:
            $ref: '#/components/schemas/UsageForecast'
        recommendations:
          type: array
          items:
            type: string
        generatedAt:
          type: string
          format: date-time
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
          examples:
            validation_error:
              summary: Validation error
              value:
                error:
                  code: "VALIDATION_ERROR"
                  message: "Request validation failed"
                  details:
                    - field: "prompt"
                      message: "Prompt must be at least 10 characters long"
                timestamp: "2024-01-15T10:30:00Z"
                requestId: "req-123"

    Unauthorized:
      description: Authentication required
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorResponse'
          example:
            error:
              code: "UNAUTHORIZED"
              message: "Valid JWT token required"
            timestamp: "2024-01-15T10:30:00Z"
            requestId: "req-123"

    Forbidden:
      description: Insufficient permissions
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorResponse'
          example:
            error:
              code: "FORBIDDEN"
              message: "Insufficient permissions for this operation"
              details:
                required: "premium_subscription"
                current: "basic_subscription"
            timestamp: "2024-01-15T10:30:00Z"
            requestId: "req-123"

    PaymentRequired:
      description: Payment or subscription upgrade required
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorResponse'
          example:
            error:
              code: "PAYMENT_REQUIRED"
              message: "This operation requires a premium subscription"
              details:
                upgradeUrl: "https://imaginecreator.com/upgrade"
                currentTier: "basic"
                requiredTier: "professional"
            timestamp: "2024-01-15T10:30:00Z"
            requestId: "req-123"

    RateLimited:
      description: Rate limit exceeded
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorResponse'
          example:
            error:
              code: "RATE_LIMIT_EXCEEDED"
              message: "Rate limit exceeded for this operation"
              details:
                limit: 100
                remaining: 0
                resetTime: "2024-01-15T11:00:00Z"
                retryAfter: 1800
            timestamp: "2024-01-15T10:30:00Z"
            requestId: "req-123"

    InternalServerError:
      description: Internal server error
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/ErrorResponse'
          example:
            error:
              code: "INTERNAL_SERVER_ERROR"
              message: "An unexpected error occurred"
            timestamp: "2024-01-15T10:30:00Z"
            requestId: "req-123"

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
```

## Rate Limiting

All API endpoints implement tiered rate limiting based on user membership levels:

| Membership Tier | Requests/Min | Requests/Hour | Requests/Day |
|------------------|--------------|---------------|--------------|
| Free             | 60           | 1,000         | 10,000       |
| Basic            | 120          | 2,000         | 20,000       |
| Professional     | 300          | 5,000         | 50,000       |
| Business         | 600          | 10,000        | 100,000      |
| Enterprise       | 3,000        | 50,000        | 500,000      |

Rate limit headers are included in all responses:
- `X-RateLimit-Limit`: Request limit per time window
- `X-RateLimit-Remaining`: Remaining requests in current window
- `X-RateLimit-Reset`: Time when rate limit resets (Unix timestamp)

## Code Examples

### JavaScript/TypeScript Client

```typescript
import io from 'socket.io-client';

// WebSocket connection with authentication
const socket = io('ws://localhost:8092/ai-agents', {
  auth: {
    token: localStorage.getItem('jwt_token')
  }
});

// Template discovery example
async function discoverTemplates(description: string) {
  const requestId = generateUUID();
  
  // Send request via WebSocket
  socket.emit('agent_request', {
    requestId,
    agentType: 'template',
    operation: 'discover_templates',
    payload: { description, maxResults: 10 }
  });

  // Listen for response
  return new Promise((resolve, reject) => {
    socket.on('agent_response', (data) => {
      if (data.requestId === requestId) {
        resolve(data.result);
      }
    });

    socket.on('agent_error', (data) => {
      if (data.requestId === requestId) {
        reject(new Error(data.error.message));
      }
    });

    // Listen for progress updates
    socket.on('agent_progress', (data) => {
      if (data.requestId === requestId) {
        console.log(`Progress: ${data.progress}%`);
      }
    });
  });
}

// Image generation with progress tracking
async function generateImage(prompt: string, options: GenerationOptions) {
  const response = await fetch('/generation-agent/generate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${localStorage.getItem('jwt_token')}`
    },
    body: JSON.stringify({
      prompt,
      ...options
    })
  });

  if (!response.ok) {
    throw new Error(`Generation failed: ${response.statusText}`);
  }

  return response.json();
}

// Collaborative session management
class CollaborationManager {
  private socket: Socket;
  private sessionId: string;

  constructor(sessionId: string) {
    this.sessionId = sessionId;
    this.socket = io('ws://localhost:8092/ai-agents');
  }

  async joinSession() {
    this.socket.emit('collaboration_join', {
      sessionId: this.sessionId
    });

    this.socket.on('collaboration_update', (data) => {
      this.handleCollaborativeUpdate(data);
    });

    this.socket.on('collaboration_participant_joined', (data) => {
      this.handleParticipantJoined(data);
    });
  }

  sendUpdate(updateType: string, data: any) {
    this.socket.emit('collaboration_update', {
      sessionId: this.sessionId,
      updateType,
      operation: {
        type: 'replace',
        path: '/workflow/steps/0/parameters',
        value: data
      },
      data
    });
  }

  private handleCollaborativeUpdate(data: any) {
    // Apply operational transform and update UI
    console.log('Collaborative update received:', data);
  }

  private handleParticipantJoined(data: any) {
    console.log('Participant joined:', data.participant);
  }
}
```

### Python Client Example

```python
import asyncio
import aiohttp
import socketio
from typing import Dict, Any, Optional

class ImagineCreatorAIClient:
    def __init__(self, base_url: str, jwt_token: str):
        self.base_url = base_url
        self.jwt_token = jwt_token
        self.sio = socketio.AsyncClient()
        self.session = aiohttp.ClientSession(
            headers={'Authorization': f'Bearer {jwt_token}'}
        )
    
    async def connect_websocket(self):
        """Connect to WebSocket for real-time communication"""
        await self.sio.connect(f'{self.base_url}/ai-agents', 
                             auth={'token': self.jwt_token})
    
    async def discover_templates(self, description: str, 
                               max_results: int = 10) -> Dict[str, Any]:
        """Discover templates using natural language description"""
        async with self.session.post(
            f'{self.base_url}/template-agent/discover',
            json={
                'description': description,
                'maxResults': max_results
            }
        ) as response:
            if response.status == 200:
                return await response.json()
            else:
                raise Exception(f'Template discovery failed: {response.status}')
    
    async def generate_image(self, prompt: str, model: str = 'dall-e-3',
                           size: str = '1024x1024') -> Dict[str, Any]:
        """Generate image with progress tracking via WebSocket"""
        generation_id = None
        
        # Set up WebSocket listeners
        @self.sio.on('generation_started')
        async def on_generation_started(data):
            nonlocal generation_id
            generation_id = data['generationId']
            print(f"Generation started: {generation_id}")
        
        @self.sio.on('generation_progress')
        async def on_generation_progress(data):
            if data['generationId'] == generation_id:
                print(f"Progress: {data['progress']}% - {data.get('message', '')}")
        
        @self.sio.on('generation_completed')
        async def on_generation_completed(data):
            if data['generationId'] == generation_id:
                print(f"Generation completed: {len(data['images'])} images")
                return data
        
        # Start generation
        async with self.session.post(
            f'{self.base_url}/generation-agent/generate',
            json={
                'prompt': prompt,
                'model': model,
                'size': size
            }
        ) as response:
            if response.status in [200, 202]:
                return await response.json()
            else:
                raise Exception(f'Generation failed: {response.status}')
    
    async def execute_workflow(self, workflow_definition_id: str,
                             context: Optional[Dict[str, Any]] = None) -> str:
        """Execute a workflow and return execution ID"""
        async with self.session.post(
            f'{self.base_url}/workflow-agent/execute',
            json={
                'workflowDefinitionId': workflow_definition_id,
                'context': context or {}
            }
        ) as response:
            if response.status in [200, 202]:
                result = await response.json()
                return result['id']
            else:
                raise Exception(f'Workflow execution failed: {response.status}')
    
    async def create_collaboration_session(self, workflow_id: str,
                                         name: str) -> str:
        """Create a collaborative session"""
        async with self.session.post(
            f'{self.base_url}/collaboration-agent/sessions',
            json={
                'workflowId': workflow_id,
                'name': name
            }
        ) as response:
            if response.status == 201:
                result = await response.json()
                return result['id']
            else:
                raise Exception(f'Session creation failed: {response.status}')
    
    async def close(self):
        """Clean up connections"""
        await self.sio.disconnect()
        await self.session.close()

# Usage example
async def main():
    client = ImagineCreatorAIClient(
        base_url='http://localhost:8092',
        jwt_token='your-jwt-token'
    )
    
    try:
        await client.connect_websocket()
        
        # Discover templates
        templates = await client.discover_templates(
            "Create a modern business card design"
        )
        print(f"Found {len(templates['templates'])} templates")
        
        # Generate image
        generation = await client.generate_image(
            "A professional business card with modern design"
        )
        print(f"Generation started: {generation}")
        
        # Execute workflow
        execution_id = await client.execute_workflow(
            'business-card-workflow-v1',
            context={'businessName': 'TechCorp', 'industry': 'technology'}
        )
        print(f"Workflow execution: {execution_id}")
        
    finally:
        await client.close()

if __name__ == '__main__':
    asyncio.run(main())
```

This comprehensive API specification provides complete documentation for both REST and WebSocket APIs, enabling developers to integrate with the AI Agent System effectively while following OpenAPI 3.0 standards and NestJS best practices.