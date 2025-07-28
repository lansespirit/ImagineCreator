# AI Agent System - Implementation Guide

> **📖 AG-UI Protocol Reference**: This implementation integrates with our
> custom AG-UI protocol for real-time AI agent interactions. See
> [AG-UI Developer Guide](../../specialized/ag-ui-guide/README.md) for complete
> understanding of the event system, types, and WebSocket implementation
> patterns.

## Overview

This implementation guide provides step-by-step instructions for developing the
AI Agent System with AG-UI protocol integration. Follow these phases to build a
production-ready intelligent agent orchestration system for ImagineCreator.

## Prerequisites

### Technical Requirements

- Node.js 18+ with npm/yarn
- TypeScript 5.8.3 (strict mode)
- NestJS 11.1.3 framework knowledge
- PostgreSQL 17 database
- Redis 8 server
- Docker and Docker Compose
- OpenAI-compatible API access (gpt-image-1, recraft, imagen 4)
- Basic understanding of WebSocket programming
- Familiarity with AG-UI protocol

### Environment Variables

> **🔧 Complete Reference**: See
> [Technology Stack Guide](../../architecture/tech-stack.md) and
> [Environment Variables Best Practices](../../development/environment-variables-best-practices.md)
> for detailed configuration.

```env
# AI Model Configuration
OPENAI_API_KEY=your-openai-api-key-here
OPENAI_BASE_URL=https://api.openai.com/v1  # Default, configurable for compatible APIs
OPENAI_MODEL_IMAGE=gpt-image-1             # Primary image generation model
OPENAI_MODEL_FALLBACK=recraft              # Fallback model
OPENAI_MODEL_SECONDARY=imagen-4            # Secondary option

# AG-UI Configuration
AGUI_WEBSOCKET_PORT=8092
AGUI_EVENT_TIMEOUT=30000
AGUI_RETRY_ATTEMPTS=3
AGUI_MAX_CONNECTIONS=1000

# For complete environment setup, see guides referenced above
```

## Implementation Phases

### Phase 1: MVP Core Functionality (4-6 weeks)

#### Week 1: Core Infrastructure Setup

- Project structure and NestJS configuration
- AG-UI WebSocket gateway implementation
- Abstract agent base class
- Event system foundation
- Basic authentication integration

#### Week 2: OpenAI Integration

- OpenAI-compatible service setup (gpt-image-1, recraft, imagen 4)
- Multi-model API client implementation
- Retry logic with exponential backoff
- Error handling and fallback strategies

#### Week 3: Core Agents Implementation

- **Template Agent**: Natural language processing with GPT-4
- **Generation Agent**: Multi-model image generation
- **Workflow Agent**: Multi-step orchestration
- Agent coordination and handoff mechanisms

#### Week 4: Testing and Integration

- Unit tests for all agents
- Integration tests for WebSocket communication
- Load testing for concurrent connections
- API Gateway integration testing

### Phase 2: Advanced Features ⚠️ **Future Enhancement** (4-6 weeks)

#### Week 5-6: Collaboration Features

- **Collaboration Agent** implementation
- Real-time multi-user synchronization
- Operational transform for conflict resolution
- Role-based access control

#### Week 7-8: Analytics and Monitoring

- **Analytics Agent** with performance monitoring
- Usage pattern analysis
- AI-powered optimization recommendations
- Advanced caching and performance optimization

## Key Implementation Components

### 1. Multi-Model AI Integration

```typescript
// Multi-model AI service with fallback support
@Injectable()
export class MultiModelAIService {
  private readonly models = [
    { name: 'gpt-image-1', endpoint: process.env.OPENAI_BASE_URL },
    { name: 'recraft', endpoint: process.env.RECRAFT_API_URL },
    { name: 'imagen-4', endpoint: process.env.IMAGEN_API_URL },
  ];

  async generateImage(
    request: ImageGenerationRequest
  ): Promise<GenerationResult> {
    const primaryModel =
      this.models.find(m => m.name === request.preferredModel) ||
      this.models[0];

    try {
      return await this.callModel(primaryModel, request);
    } catch (error) {
      // Fallback to next available model
      for (const fallbackModel of this.models.filter(
        m => m.name !== primaryModel.name
      )) {
        try {
          console.warn(
            `Primary model ${primaryModel.name} failed, trying ${fallbackModel.name}`
          );
          return await this.callModel(fallbackModel, request);
        } catch (fallbackError) {
          continue;
        }
      }
      throw new Error('All AI models failed to generate image');
    }
  }

  private async callModel(
    model: any,
    request: ImageGenerationRequest
  ): Promise<GenerationResult> {
    // Model-specific API call implementation
    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: model.endpoint,
    });

    const response = await client.images.generate({
      model: model.name,
      prompt: request.prompt,
      size: request.size as any,
      quality: request.quality as any,
      n: 1,
    });

    return {
      images: response.data.map(img => ({
        url: img.url,
        model: model.name,
        generatedAt: new Date(),
      })),
      model: model.name,
      processingTime: Date.now() - request.startTime,
    };
  }
}
```

### 2. Enhanced Generation Agent

```typescript
@Injectable()
export class GenerationAgent extends AbstractAgent {
  private readonly MAX_RETRIES = 3;

  constructor(
    private readonly multiModelService: MultiModelAIService,
    protected readonly eventEmitter: EventEmitter2
  ) {
    super(
      AgentType.GENERATION,
      'Multi-Model Image Generation Agent',
      [
        AgentCapability.IMAGE_GENERATION,
        AgentCapability.QUALITY_ASSESSMENT,
        AgentCapability.PARAMETER_OPTIMIZATION,
      ],
      eventEmitter
    );
  }

  async execute(request: GenerationRequest): Promise<AgentResponse> {
    const generationId = this.generateRequestId();

    try {
      // Step 1: Select optimal model based on requirements
      const selectedModel = await this.selectOptimalModel(request.payload);

      // Step 2: Generate with multi-model support
      const result = await this.multiModelService.generateImage({
        ...request.payload,
        preferredModel: selectedModel,
        generationId,
        startTime: Date.now(),
      });

      // Step 3: Quality assessment
      const qualityScore = await this.assessImageQuality(result);

      // Emit AG-UI completion event
      this.eventEmitter.emit('generation_completed', {
        generationId,
        requestId: request.id,
        images: result.images,
        model: result.model,
        qualityScore,
        processingTime: result.processingTime,
      });

      return {
        id: this.generateRequestId(),
        requestId: request.id,
        agentType: this.type,
        operation: request.operation,
        result: {
          images: result.images,
          model: result.model,
          qualityScore,
          generationId,
        },
        success: true,
        processingTime: result.processingTime,
        completedAt: new Date(),
      };
    } catch (error) {
      this.logger.error(`Multi-model generation failed`, error);
      throw error;
    }
  }

  private async selectOptimalModel(payload: any): Promise<string> {
    // AI-powered model selection based on prompt characteristics
    const promptAnalysis = await this.analyzePrompt(payload.prompt);

    if (promptAnalysis.isPhotorealistic) {
      return 'gpt-image-1';
    } else if (promptAnalysis.isIllustrative) {
      return 'recraft';
    } else if (promptAnalysis.isComplex) {
      return 'imagen-4';
    }

    return 'gpt-image-1'; // Default
  }
}
```

### 3. Advanced WebSocket Gateway with Phase Markers

```typescript
@WebSocketGateway(8092, {
  namespace: '/ai-agents',
  cors: { origin: '*' },
  transport: ['websocket'],
})
export class AgentWebSocketGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @SubscribeMessage('collaboration_join')
  async handleCollaborationJoin(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { sessionId: string }
  ) {
    // ⚠️ Phase 2 Enhancement
    if (!this.isPhase2Enabled()) {
      client.emit('feature_unavailable', {
        feature: 'collaboration',
        message: 'Collaboration features available in Phase 2',
        phase: 2,
      });
      return;
    }

    // Phase 2 implementation would go here
    try {
      client.join(`collaboration:${data.sessionId}`);
      // ... collaboration logic
    } catch (error) {
      client.emit('collaboration_error', {
        sessionId: data.sessionId,
        error: error.message,
      });
    }
  }

  @OnEvent('analytics.report.requested')
  handleAnalyticsRequest(payload: any) {
    // ⚠️ Phase 2 Enhancement
    if (!this.isPhase2Enabled()) {
      return; // Silently skip analytics in Phase 1
    }

    // Phase 2 analytics implementation
  }

  private isPhase2Enabled(): boolean {
    return process.env.ENABLE_PHASE_2_FEATURES === 'true';
  }
}
```

## Testing Strategy

### Phase 1 Testing Focus

```typescript
// Core agent testing
describe('GenerationAgent - Multi-Model Support', () => {
  it('should fallback to secondary model when primary fails', async () => {
    // Mock primary model failure
    mockMultiModelService.generateImage
      .mockRejectedValueOnceWith(new Error('gpt-image-1 unavailable'))
      .mockResolvedValueOnce({
        images: [{ url: 'test-url', model: 'recraft' }],
        model: 'recraft',
        processingTime: 2000,
      });

    const result = await generationAgent.execute(mockRequest);

    expect(result.success).toBe(true);
    expect(result.result.model).toBe('recraft');
  });
});

// WebSocket integration testing
describe('WebSocket Phase Gating', () => {
  it('should reject collaboration requests in Phase 1', async () => {
    process.env.ENABLE_PHASE_2_FEATURES = 'false';

    const mockSocket = createMockSocket();
    await gateway.handleCollaborationJoin(mockSocket, { sessionId: 'test' });

    expect(mockSocket.emit).toHaveBeenCalledWith('feature_unavailable', {
      feature: 'collaboration',
      message: 'Collaboration features available in Phase 2',
      phase: 2,
    });
  });
});
```

## Deployment Configuration

### Phase 1 Docker Setup

```dockerfile
# Dockerfile optimized for Phase 1
FROM node:18-alpine AS base

# ... standard setup ...

# Phase 1 specific environment
ENV ENABLE_PHASE_2_FEATURES=false
ENV SUPPORTED_AI_MODELS=gpt-image-1,recraft,imagen-4
ENV PRIMARY_MODEL=gpt-image-1

EXPOSE 8092
CMD ["node", "dist/main.js"]
```

### Phase 2 Migration Strategy

```yaml
# k8s/phase2-migration.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ai-agent-service-phase2
spec:
  replicas: 3
  template:
    spec:
      containers:
        - name: ai-agent-service
          env:
            - name: ENABLE_PHASE_2_FEATURES
              value: 'true'
            - name: COLLABORATION_REDIS_URL
              valueFrom:
                secretKeyRef:
                  name: phase2-secrets
                  key: collaboration-redis-url
            - name: ANALYTICS_DATABASE_URL
              valueFrom:
                secretKeyRef:
                  name: phase2-secrets
                  key: analytics-db-url
```

## Monitoring and Observability

### Phase 1 Metrics

```typescript
// Core metrics for MVP
export class Phase1MetricsService {
  private readonly coreMetrics = {
    agentRequests: new Counter('agent_requests_total', ['agent_type', 'model']),
    responseTime: new Histogram('agent_response_duration', [
      'agent_type',
      'model',
    ]),
    modelFailures: new Counter('ai_model_failures_total', ['model', 'reason']),
    fallbackUsage: new Counter('model_fallback_usage_total', [
      'from_model',
      'to_model',
    ]),
  };

  recordModelUsage(model: string, success: boolean, responseTime: number) {
    this.coreMetrics.agentRequests.inc({ agent_type: 'generation', model });
    this.coreMetrics.responseTime.observe(
      { agent_type: 'generation', model },
      responseTime
    );

    if (!success) {
      this.coreMetrics.modelFailures.inc({ model, reason: 'api_error' });
    }
  }

  recordFallback(fromModel: string, toModel: string) {
    this.coreMetrics.fallbackUsage.inc({
      from_model: fromModel,
      to_model: toModel,
    });
  }
}
```

## Production Checklist

### Phase 1 MVP Readiness

- [ ] All 3 core agents (Template, Generation, Workflow) implemented
- [ ] Multi-model AI integration with fallback support
- [ ] AG-UI WebSocket communication working
- [ ] Authentication and authorization integrated
- [ ] Error handling and retry logic tested
- [ ] Load testing passed (100+ concurrent users)
- [ ] Security audit completed
- [ ] Performance monitoring active

### Phase 2 Enhancement Readiness

- [ ] Collaboration Agent architecture designed
- [ ] Analytics Agent requirements defined
- [ ] Real-time synchronization strategy planned
- [ ] Operational transform algorithms selected
- [ ] Advanced caching strategies implemented
- [ ] ML-powered optimization models prepared

This implementation guide provides a clear path for building the AI Agent System
in phases, ensuring MVP functionality while preparing for advanced features. The
multi-model AI integration and phase-gated architecture enable smooth evolution
from core functionality to advanced collaborative features.
