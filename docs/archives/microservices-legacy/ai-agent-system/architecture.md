# AI Agent System - Architecture

> **📖 AG-UI Protocol Reference**: This architecture integrates with our custom
> AG-UI protocol for real-time AI agent interactions. See
> [AG-UI Developer Guide](../../specialized/ag-ui-guide/README.md) for complete
> understanding of the event-driven architecture, types, and WebSocket
> implementation patterns.

## System Architecture Overview

The AI Agent System implements a sophisticated event-driven architecture that
integrates the AG-UI protocol with ImagineCreator's microservices ecosystem. The
system is designed around specialized AI agents that coordinate through
WebSocket-based real-time communication and custom state management.

## Core Architecture Patterns

### 1. Event-Driven Architecture with AG-UI Protocol

```typescript
// AG-UI Event Flow Architecture
┌─────────────────────────────────────────────────────────────────┐
│                    Frontend (Next.js + AG-UI)                  │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────┐  │
│  │   Chat UI       │    │   Workflow UI   │    │ Collab UI   │  │
│  │ (AG-UI Client)  │    │ (AG-UI Client)  │    │(AG-UI Client│  │
│  └─────────────────┘    └─────────────────┘    └─────────────┘  │
└─────────────────────┬───────────────────┬───────────────────┬───┘
                      │                   │                   │
                  WebSocket           WebSocket           WebSocket
                 AG-UI Events        AG-UI Events       AG-UI Events
                      │                   │                   │
┌─────────────────────┴───────────────────┴───────────────────┴───┐
│                AI Agent Service (NestJS)                       │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────┐  │
│  │  Event Router   │    │  State Manager  │    │Agent Manager│  │
│  │                 │    │                 │    │             │  │
│  └─────────────────┘    └─────────────────┘    └─────────────┘  │
│                              │                                  │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────┐  │
│  │Template Agent   │    │Generation Agent │    │Workflow Agent│ │
│  └─────────────────┘    └─────────────────┘    └─────────────┘  │
│  ┌─────────────────┐    ┌─────────────────┐                     │
│  │Collaboration Ag.│    │Analytics Agent  │     ⚠️ **Phase 2** │
│  │  ⚠️ **Phase 2** │    │  ⚠️ **Phase 2** │                     │
│  └─────────────────┘    └─────────────────┘                     │
└─────────────────────────────────────────────────────────────────┘
```

### 2. Extended AG-UI Event System

**Standard AG-UI Events (Utilized)**:

```typescript
// Core AG-UI Events for Basic Operations
interface StandardEvents {
  request: AgentRequestEvent; // Agent task initiation
  response: AgentResponseEvent; // Agent task completion
  error: AgentErrorEvent; // Error handling and recovery
  tool_call: ToolCallEvent; // Service integration calls
  tool_result: ToolResultEvent; // Service response handling
  progress: ProgressEvent; // Real-time progress updates
  stream_start: StreamStartEvent; // Streaming operations begin
  stream_end: StreamEndEvent; // Streaming operations complete
  context_update: ContextUpdateEvent; // State synchronization
}
```

**Custom Event Extensions**:

```typescript
// ImagineCreator-Specific Events
interface CustomEvents {
  template_discovered: TemplateDiscoveredEvent;
  generation_started: GenerationStartedEvent;
  generation_progress: GenerationProgressEvent;
  generation_completed: GenerationCompletedEvent;
  workflow_step_completed: WorkflowStepEvent;
  collaboration_update: CollaborationEvent; // ⚠️ **Phase 2**
  optimization_suggestion: OptimizationEvent;
}

// Event Type Definitions
interface TemplateDiscoveredEvent extends BaseEvent {
  type: 'template_discovered';
  data: {
    templateId: string;
    relevanceScore: number;
    optimizationSuggestions: string[];
    metadata: TemplateMetadata;
  };
}

interface GenerationProgressEvent extends BaseEvent {
  type: 'generation_progress';
  data: {
    generationId: string;
    stage: 'queued' | 'processing' | 'post_processing' | 'quality_check';
    progress: number; // 0-100
    estimatedTimeRemaining: number; // seconds
  };
}
```

### 3. Multi-Layer State Management

```typescript
// State Architecture with AG-UI Integration
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend State                          │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────┐  │
│  │  AG-UI State    │    │  React State    │    │  Local State│  │
│  │ (Synchronized)  │    │ (Component)     │    │ (Session)   │  │
│  └─────────────────┘    └─────────────────┘    └─────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │ WebSocket Sync
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Backend State Management                  │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────┐  │
│  │   Agent State   │    │ Workflow State  │    │Session State│  │
│  │   (Memory)      │    │ (Persistent)    │    │ (Cached)    │  │
│  └─────────────────┘    └─────────────────┘    └─────────────┘  │
│                              │                                  │
│  ┌─────────────────┐    ┌─────────────────┐                     │
│  │ Collaboration   │    │  Performance    │                     │
│  │     State       │    │     State       │                     │
│  └─────────────────┘    └─────────────────┘                     │
└─────────────────────────────────────────────────────────────────┘
                              │ Persistence
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      Storage Layer                             │
│  ┌─────────────────┐    ┌─────────────────┐                     │
│  │      Redis      │    │   PostgreSQL    │                     │
│  │ (Cache/Session) │    │  (Persistent)   │                     │
│  └─────────────────┘    └─────────────────┘                     │
└─────────────────────────────────────────────────────────────────┘
```

## Specialized Agent Architecture

### 1. Template Agent

```typescript
@Injectable()
export class TemplateAgent extends AbstractAgent {
  constructor(
    private readonly templateService: TemplateService,
    private readonly openaiService: OpenAIService,
    private readonly stateManager: StateManager,
    private readonly eventRouter: EventRouter
  ) {
    super('template-agent');
  }

  async discoverTemplates(query: TemplateQueryDto): Promise<TemplateDiscovery> {
    // 1. Natural language processing with OpenAI
    const processedQuery = await this.processNaturalLanguageQuery(
      query.description
    );

    // 2. Multi-dimensional template search
    const searchResults = await this.executeIntelligentSearch(processedQuery);

    // 3. Relevance scoring and ranking
    const rankedTemplates = await this.rankTemplatesByRelevance(
      searchResults,
      query.userPreferences
    );

    // 4. Optimization suggestions
    const optimizations = await this.generateOptimizations(rankedTemplates);

    // 5. Emit discovery event
    this.eventRouter.emit('template_discovered', {
      templates: rankedTemplates,
      optimizations,
      confidence: this.calculateConfidence(rankedTemplates),
    });

    return {
      templates: rankedTemplates,
      optimizations,
      processingTime: this.getProcessingTime(),
    };
  }

  private async processNaturalLanguageQuery(
    description: string
  ): Promise<ProcessedQuery> {
    const response = await this.openaiService.chat({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content:
            'Extract template search criteria from natural language description.',
        },
        {
          role: 'user',
          content: description,
        },
      ],
      functions: [
        {
          name: 'extract_template_criteria',
          description: 'Extract structured template search criteria',
          parameters: {
            type: 'object',
            properties: {
              categories: { type: 'array', items: { type: 'string' } },
              styles: { type: 'array', items: { type: 'string' } },
              complexity: {
                type: 'string',
                enum: ['simple', 'moderate', 'complex'],
              },
              keywords: { type: 'array', items: { type: 'string' } },
              intent: { type: 'string' },
            },
          },
        },
      ],
    });

    return JSON.parse(response.choices[0].message.function_call.arguments);
  }
}
```

### 2. Generation Agent

```typescript
@Injectable()
export class GenerationAgent extends AbstractAgent {
  private readonly MAX_RETRIES = 3;

  constructor(
    private readonly openaiService: OpenAIService,
    private readonly generationService: GenerationService,
    private readonly qualityService: QualityAssessmentService,
    private readonly stateManager: StateManager,
    private readonly eventRouter: EventRouter
  ) {
    super('generation-agent');
  }

  async generateImage(
    request: GenerationRequestDto
  ): Promise<GenerationResult> {
    const generationId = this.generateId();

    try {
      // 1. Initialize generation tracking
      await this.initializeGeneration(generationId, request);

      // 2. Parameter optimization
      const optimizedParams = await this.optimizeParameters(request);

      // 3. Multi-model generation with retry logic
      const result = await this.executeGenerationWithRetry(
        generationId,
        optimizedParams
      );

      // 4. Quality assessment
      const qualityScore = await this.assessQuality(result);

      // 5. Result processing and storage
      const processedResult = await this.processResult(result, qualityScore);

      // 6. Emit completion event
      this.eventRouter.emit('generation_completed', {
        generationId,
        result: processedResult,
        qualityScore,
        processingTime: this.getProcessingTime(),
      });

      return processedResult;
    } catch (error) {
      await this.handleGenerationError(generationId, error);
      throw error;
    }
  }

  private async executeGenerationWithRetry(
    generationId: string,
    params: OptimizedGenerationParams,
    attempt: number = 1
  ): Promise<GenerationResult> {
    try {
      // Emit progress event
      this.eventRouter.emit('generation_progress', {
        generationId,
        stage: 'processing',
        progress: 20 + (attempt - 1) * 20,
        attempt,
      });

      // Primary generation via OpenAI-compatible API (gpt-image-1, recraft, imagen 4)
      const result = await this.openaiService.images.generate({
        model: 'gpt-image-1', // Primary model, with fallback to recraft and imagen 4
        prompt: params.optimizedPrompt,
        size: params.size,
        quality: params.quality,
        style: params.style,
      });

      return {
        imageUrl: result.data[0].url,
        revisedPrompt: result.data[0].revised_prompt,
        parameters: params,
        attempt,
        success: true,
      };
    } catch (error) {
      if (attempt < this.MAX_RETRIES) {
        // Apply parameter optimization for retry
        const retryParams = await this.optimizeForRetry(params, error, attempt);

        // Exponential backoff: 1s, 2s, 4s
        await this.delay(Math.pow(2, attempt - 1) * 1000);

        return this.executeGenerationWithRetry(
          generationId,
          retryParams,
          attempt + 1
        );
      }

      throw new GenerationFailedException(
        `Failed after ${this.MAX_RETRIES} attempts`,
        error
      );
    }
  }

  private async optimizeForRetry(
    params: OptimizedGenerationParams,
    error: any,
    attempt: number
  ): Promise<OptimizedGenerationParams> {
    // Use OpenAI to analyze the error and suggest parameter improvements
    const optimization = await this.openaiService.chat({
      model: 'gpt-4-turbo-preview',
      messages: [
        {
          role: 'system',
          content:
            'Analyze generation failure and suggest parameter optimizations.',
        },
        {
          role: 'user',
          content: `Generation failed with error: ${error.message}. Current parameters: ${JSON.stringify(params)}. Attempt: ${attempt}. Suggest optimizations.`,
        },
      ],
    });

    return this.parseOptimizationSuggestions(
      optimization.choices[0].message.content,
      params
    );
  }
}
```

### 3. Workflow Agent

```typescript
@Injectable()
export class WorkflowAgent extends AbstractAgent {
  constructor(
    private readonly templateAgent: TemplateAgent,
    private readonly generationAgent: GenerationAgent,
    private readonly stateManager: StateManager,
    private readonly eventRouter: EventRouter
  ) {
    super('workflow-agent');
  }

  async executeWorkflow(
    definition: WorkflowDefinition
  ): Promise<WorkflowResult> {
    const workflowId = this.generateId();
    const execution = new WorkflowExecution(workflowId, definition);

    try {
      // 1. Initialize workflow state
      await this.stateManager.initializeWorkflow(workflowId, definition);

      // 2. Execute steps sequentially with coordination
      for (const step of definition.steps) {
        const stepResult = await this.executeWorkflowStep(workflowId, step);

        // 3. Update workflow state
        await this.stateManager.updateWorkflowStep(
          workflowId,
          step.id,
          stepResult
        );

        // 4. Emit progress event
        this.eventRouter.emit('workflow_step_completed', {
          workflowId,
          stepId: step.id,
          result: stepResult,
          progress: execution.calculateProgress(),
        });

        // 5. Handle step dependencies and handoffs
        await this.handleStepTransition(workflowId, step, stepResult);
      }

      // 6. Finalize workflow
      const finalResult = await this.finalizeWorkflow(workflowId, execution);

      return finalResult;
    } catch (error) {
      await this.handleWorkflowError(workflowId, error);
      throw error;
    }
  }

  private async executeWorkflowStep(
    workflowId: string,
    step: WorkflowStep
  ): Promise<StepResult> {
    switch (step.type) {
      case WorkflowStepType.TEMPLATE_DISCOVERY:
        return this.templateAgent.discoverTemplates(step.parameters);

      case WorkflowStepType.GENERATION:
        return this.generationAgent.generateImage(step.parameters);

      case WorkflowStepType.QUALITY_ASSESSMENT:
        return this.assessStepQuality(step.parameters);

      case WorkflowStepType.OPTIMIZATION:
        return this.optimizeStepResults(step.parameters);

      case WorkflowStepType.COLLABORATION:
        return this.handleCollaborationStep(workflowId, step);

      default:
        throw new UnsupportedStepTypeException(step.type);
    }
  }

  private async handleStepTransition(
    workflowId: string,
    completedStep: WorkflowStep,
    stepResult: StepResult
  ): Promise<void> {
    // 1. Update workflow context with step results
    await this.stateManager.updateWorkflowContext(workflowId, {
      stepResults: { [completedStep.id]: stepResult },
      lastCompletedStep: completedStep.id,
      updatedAt: new Date(),
    });

    // 2. Prepare context for next step
    const nextStep = this.findNextStep(completedStep);
    if (nextStep) {
      await this.prepareNextStepContext(workflowId, nextStep, stepResult);
    }

    // 3. Handle agent handoffs if required
    if (this.requiresAgentHandoff(completedStep, nextStep)) {
      await this.executeAgentHandoff(workflowId, completedStep, nextStep);
    }
  }
}
```

## WebSocket Communication Architecture

### 1. Connection Management

```typescript
// WebSocket Gateway with AG-UI Integration
@WebSocketGateway(8092, {
  cors: { origin: '*' },
  namespace: '/ai-agents',
  transport: ['websocket'],
})
export class AgentWebSocketGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  constructor(
    private readonly eventRouter: EventRouter,
    private readonly stateManager: StateManager,
    private readonly authService: AuthService
  ) {}

  @SubscribeMessage('agent_request')
  async handleAgentRequest(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: AgentRequestEvent
  ): Promise<void> {
    try {
      // 1. Validate authentication
      const user = await this.authService.validateSocketConnection(client);

      // 2. Route to appropriate agent
      const agent = this.getAgentForRequest(data.agentType);

      // 3. Execute request with streaming updates
      const resultStream = await agent.executeWithStreaming(data.payload);

      // 4. Stream results to client
      resultStream.subscribe({
        next: update => {
          client.emit('agent_progress', {
            requestId: data.requestId,
            ...update,
          });
        },
        complete: result => {
          client.emit('agent_response', {
            requestId: data.requestId,
            result,
            success: true,
          });
        },
        error: error => {
          client.emit('agent_error', {
            requestId: data.requestId,
            error: this.formatError(error),
            success: false,
          });
        },
      });
    } catch (error) {
      client.emit('agent_error', {
        requestId: data.requestId,
        error: this.formatError(error),
        success: false,
      });
    }
  }

  @SubscribeMessage('workflow_execute')
  async handleWorkflowExecution(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: WorkflowExecutionRequest
  ): Promise<void> {
    const workflowAgent = this.getAgent('workflow') as WorkflowAgent;

    // Subscribe to workflow events for this client
    const subscription = this.eventRouter.subscribe(
      [
        'workflow_step_completed',
        'generation_progress',
        'template_discovered',
        'collaboration_update', // ⚠️ **Phase 2**
      ],
      event => {
        if (event.workflowId === data.workflowId) {
          client.emit('workflow_event', event);
        }
      }
    );

    try {
      const result = await workflowAgent.executeWorkflow(data.definition);

      client.emit('workflow_completed', {
        workflowId: data.workflowId,
        result,
        success: true,
      });
    } catch (error) {
      client.emit('workflow_error', {
        workflowId: data.workflowId,
        error: this.formatError(error),
        success: false,
      });
    } finally {
      subscription.unsubscribe();
    }
  }
}
```

### 2. Real-Time Collaboration Architecture

```typescript
// Collaboration Agent with Real-Time Synchronization
@Injectable()
export class CollaborationAgent extends AbstractAgent {
  constructor(
    private readonly stateManager: StateManager,
    private readonly eventRouter: EventRouter,
    private readonly permissionService: PermissionService
  ) {
    super('collaboration-agent');
  }

  async createCollaborativeSession(
    ownerId: string,
    workflowId: string,
    permissions: CollaborationPermissions
  ): Promise<CollaborativeSession> {
    const sessionId = this.generateId();

    // 1. Create session state
    const session = new CollaborativeSession({
      id: sessionId,
      workflowId,
      ownerId,
      permissions,
      participants: [{ userId: ownerId, role: 'owner', joinedAt: new Date() }],
      createdAt: new Date(),
    });

    // 2. Initialize shared state
    await this.stateManager.initializeCollaborativeSession(sessionId, session);

    // 3. Set up event broadcasting
    this.eventRouter.createCollaborationChannel(sessionId);

    return session;
  }

  async handleCollaborativeUpdate(
    sessionId: string,
    userId: string,
    update: CollaborativeUpdate
  ): Promise<void> {
    // 1. Validate permissions
    await this.validateUpdatePermissions(sessionId, userId, update);

    // 2. Apply operational transform for conflict resolution
    const transformedUpdate = await this.applyOperationalTransform(
      sessionId,
      update
    );

    // 3. Update shared state
    await this.stateManager.applyCollaborativeUpdate(
      sessionId,
      transformedUpdate
    );

    // 4. Broadcast to all participants
    this.eventRouter.broadcastToSession(sessionId, 'collaboration_update', {
      sessionId,
      update: transformedUpdate,
      userId,
      timestamp: new Date(),
    });
  }

  private async applyOperationalTransform(
    sessionId: string,
    update: CollaborativeUpdate
  ): Promise<CollaborativeUpdate> {
    // Implement operational transform algorithm for conflict resolution
    const currentState =
      await this.stateManager.getCollaborativeSessionState(sessionId);
    const pendingOperations =
      await this.stateManager.getPendingOperations(sessionId);

    return this.operationalTransform.transform(
      update,
      currentState,
      pendingOperations
    );
  }
}
```

## API Gateway Integration

### 1. Service Communication Pattern

```typescript
// API Gateway Integration with Circuit Breaker
@Injectable()
export class ApiGatewayService {
  private readonly circuitBreakers = new Map<string, CircuitBreaker>();

  constructor(
    private readonly httpService: HttpService,
    private readonly authService: AuthService
  ) {
    this.initializeCircuitBreakers();
  }

  async callService<T>(
    serviceName: string,
    endpoint: string,
    data?: any,
    options?: RequestOptions
  ): Promise<T> {
    const circuitBreaker = this.circuitBreakers.get(serviceName);

    return circuitBreaker.execute(async () => {
      const token = await this.authService.getServiceToken();

      const response = await this.httpService
        .post(
          `${process.env.API_GATEWAY_URL}/${serviceName}${endpoint}`,
          data,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
              'X-Service-Name': 'ai-agent-service',
            },
            timeout: options?.timeout || 30000,
          }
        )
        .toPromise();

      return response.data;
    });
  }

  private initializeCircuitBreakers(): void {
    const services = [
      'user-service',
      'template-service',
      'generation-service',
      'analytics-service',
    ];

    services.forEach(service => {
      this.circuitBreakers.set(
        service,
        new CircuitBreaker({
          timeout: 30000,
          errorThreshold: 50, // 50% error rate
          resetTimeout: 30000, // 30 second reset
          monitoringPeriod: 60000, // 1 minute monitoring window
          expectedErrors: [HttpException, TimeoutException],
        })
      );
    });
  }
}
```

### 2. Authentication and Authorization

```typescript
// JWT-based Authentication for Agent Operations
@Injectable()
export class AgentAuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly userService: UserService,
    private readonly permissionService: PermissionService
  ) {}

  async validateAgentRequest(
    token: string,
    operation: string
  ): Promise<AuthenticatedUser> {
    try {
      // 1. Validate JWT token
      const payload = await this.jwtService.verifyAsync(token);

      // 2. Get user details and permissions
      const user = await this.userService.findById(payload.sub);
      if (!user || !user.isActive) {
        throw new UnauthorizedException('Invalid user');
      }

      // 3. Check operation permissions
      const hasPermission =
        await this.permissionService.canExecuteAgentOperation(
          user.id,
          operation,
          user.membershipTier
        );

      if (!hasPermission) {
        throw new ForbiddenException(
          `Insufficient permissions for operation: ${operation}`
        );
      }

      // 4. Check subscription limits
      await this.validateSubscriptionLimits(user, operation);

      return {
        id: user.id,
        email: user.email,
        roles: user.roles,
        membershipTier: user.membershipTier,
        permissions: await this.permissionService.getUserPermissions(user.id),
      };
    } catch (error) {
      if (error instanceof JsonWebTokenError) {
        throw new UnauthorizedException('Invalid token');
      }
      throw error;
    }
  }

  private async validateSubscriptionLimits(
    user: AuthenticatedUser,
    operation: string
  ): Promise<void> {
    const limits = this.getSubscriptionLimits(user.membershipTier);
    const currentUsage = await this.getCurrentUsage(user.id, operation);

    if (currentUsage >= limits[operation]) {
      throw new ForbiddenException(
        `Operation limit exceeded for ${user.membershipTier} tier: ${currentUsage}/${limits[operation]}`
      );
    }
  }
}
```

## Performance and Scalability

### 1. Horizontal Scaling Architecture

```yaml
# Kubernetes Deployment for AI Agent Service
apiVersion: apps/v1
kind: Deployment
metadata:
  name: ai-agent-service
spec:
  replicas: 3 # Horizontal scaling
  selector:
    matchLabels:
      app: ai-agent-service
  template:
    metadata:
      labels:
        app: ai-agent-service
    spec:
      containers:
        - name: ai-agent-service
          image: imagine-creator/ai-agent-service:latest
          ports:
            - containerPort: 8092
          env:
            - name: REDIS_CLUSTER_URL
              value: 'redis://redis-cluster:6379'
            - name: POSTGRES_URL
              valueFrom:
                secretKeyRef:
                  name: database-secret
                  key: postgres-url
            - name: OPENAI_API_KEY
              valueFrom:
                secretKeyRef:
                  name: ai-secret
                  key: openai-api-key
          resources:
            requests:
              memory: '512Mi'
              cpu: '500m'
            limits:
              memory: '1Gi'
              cpu: '1000m'
          livenessProbe:
            httpGet:
              path: /health
              port: 8092
            initialDelaySeconds: 30
            periodSeconds: 10
          readinessProbe:
            httpGet:
              path: /ready
              port: 8092
            initialDelaySeconds: 5
            periodSeconds: 5
```

### 2. Caching and Performance Optimization

```typescript
// Multi-Layer Caching Strategy
@Injectable()
export class CacheManager {
  constructor(
    private readonly redisService: RedisService,
    private readonly memoryCacheService: MemoryCacheService
  ) {}

  async get<T>(key: string, fallback?: () => Promise<T>): Promise<T> {
    // 1. Check memory cache first (fastest)
    let result = await this.memoryCacheService.get<T>(key);
    if (result) {
      return result;
    }

    // 2. Check Redis cache (fast)
    result = await this.redisService.get<T>(key);
    if (result) {
      // Store in memory cache for next request
      await this.memoryCacheService.set(key, result, { ttl: 300 }); // 5 min
      return result;
    }

    // 3. Execute fallback if no cache hit
    if (fallback) {
      result = await fallback();
      if (result) {
        // Store in both caches
        await Promise.all([
          this.memoryCacheService.set(key, result, { ttl: 300 }),
          this.redisService.set(key, result, { ttl: 3600 }), // 1 hour
        ]);
      }
      return result;
    }

    return null;
  }

  // Intelligent cache invalidation
  async invalidatePattern(pattern: string): Promise<void> {
    await Promise.all([
      this.memoryCacheService.deleteByPattern(pattern),
      this.redisService.deleteByPattern(pattern),
    ]);
  }

  // Preemptive cache warming for critical data
  async warmCache(userId: string): Promise<void> {
    const tasks = [
      this.warmUserPreferences(userId),
      this.warmFrequentTemplates(userId),
      this.warmWorkflowHistory(userId),
    ];

    await Promise.allSettled(tasks);
  }
}
```

## Monitoring and Observability

### 1. Distributed Tracing

```typescript
// OpenTelemetry Integration for Agent Operations
@Injectable()
export class TracingService {
  private tracer: Tracer;

  constructor() {
    this.tracer = trace.getTracer('ai-agent-service');
  }

  async traceAgentOperation<T>(
    operationName: string,
    agentType: string,
    operation: () => Promise<T>
  ): Promise<T> {
    return this.tracer.startActiveSpan(operationName, async span => {
      span.setAttributes({
        'agent.type': agentType,
        'operation.name': operationName,
        'service.name': 'ai-agent-service',
      });

      try {
        const result = await operation();
        span.setStatus({ code: SpanStatusCode.OK });
        return result;
      } catch (error) {
        span.recordException(error);
        span.setStatus({
          code: SpanStatusCode.ERROR,
          message: error.message,
        });
        throw error;
      } finally {
        span.end();
      }
    });
  }

  createWorkflowSpan(workflowId: string, stepName: string): Span {
    return this.tracer.startSpan(`workflow.step.${stepName}`, {
      attributes: {
        'workflow.id': workflowId,
        'workflow.step': stepName,
      },
    });
  }
}
```

### 2. Metrics Collection

```typescript
// Prometheus Metrics for AI Agent Performance
@Injectable()
export class MetricsService {
  private readonly agentRequestCounter: Counter<string>;
  private readonly agentResponseTime: Histogram<string>;
  private readonly activeWorkflows: Gauge<string>;
  private readonly errorRate: Counter<string>;

  constructor() {
    const register = client.register;

    this.agentRequestCounter = new client.Counter({
      name: 'agent_requests_total',
      help: 'Total number of agent requests',
      labelNames: ['agent_type', 'operation', 'status'],
      registers: [register],
    });

    this.agentResponseTime = new client.Histogram({
      name: 'agent_response_duration_seconds',
      help: 'Agent response time in seconds',
      labelNames: ['agent_type', 'operation'],
      buckets: [0.1, 0.5, 1, 2, 5, 10, 30],
      registers: [register],
    });

    this.activeWorkflows = new client.Gauge({
      name: 'active_workflows_count',
      help: 'Number of active workflows',
      registers: [register],
    });

    this.errorRate = new client.Counter({
      name: 'agent_errors_total',
      help: 'Total number of agent errors',
      labelNames: ['agent_type', 'error_type'],
      registers: [register],
    });
  }

  recordAgentRequest(
    agentType: string,
    operation: string,
    status: 'success' | 'error'
  ): void {
    this.agentRequestCounter.inc({ agent_type: agentType, operation, status });
  }

  recordAgentResponseTime(
    agentType: string,
    operation: string,
    duration: number
  ): void {
    this.agentResponseTime.observe(
      { agent_type: agentType, operation },
      duration
    );
  }

  setActiveWorkflows(count: number): void {
    this.activeWorkflows.set(count);
  }

  recordError(agentType: string, errorType: string): void {
    this.errorRate.inc({ agent_type: agentType, error_type: errorType });
  }
}
```

## Security Architecture

### 1. Data Encryption and Privacy

```typescript
// End-to-End Encryption for Sensitive Agent Data
@Injectable()
export class EncryptionService {
  private readonly algorithm = 'aes-256-gcm';
  private readonly keyDerivation = 'pbkdf2';

  constructor() {
    this.validateEncryptionKeys();
  }

  async encryptAgentState(data: any, userId: string): Promise<EncryptedData> {
    const key = await this.deriveUserKey(userId);
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipher(this.algorithm, key, iv);

    let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag();

    return {
      encryptedData: encrypted,
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex'),
      algorithm: this.algorithm,
    };
  }

  async decryptAgentState(
    encryptedData: EncryptedData,
    userId: string
  ): Promise<any> {
    const key = await this.deriveUserKey(userId);
    const decipher = crypto.createDecipher(
      encryptedData.algorithm,
      key,
      Buffer.from(encryptedData.iv, 'hex')
    );

    decipher.setAuthTag(Buffer.from(encryptedData.authTag, 'hex'));

    let decrypted = decipher.update(encryptedData.encryptedData, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return JSON.parse(decrypted);
  }

  private async deriveUserKey(userId: string): Promise<Buffer> {
    const salt = process.env.ENCRYPTION_SALT;
    const iterations = 100000;
    const keyLength = 32;

    return crypto.pbkdf2Sync(userId, salt, iterations, keyLength, 'sha256');
  }
}
```

### 2. Rate Limiting and Abuse Prevention

```typescript
// Multi-Tier Rate Limiting for Agent Operations
@Injectable()
export class RateLimitService {
  private readonly limiters = new Map<string, RateLimit>();

  constructor(private readonly redisService: RedisService) {
    this.initializeLimiters();
  }

  async checkRateLimit(
    userId: string,
    operation: string,
    membershipTier: MembershipTier
  ): Promise<RateLimitResult> {
    const limits = this.getOperationLimits(operation, membershipTier);
    const key = `rate_limit:${userId}:${operation}`;

    // Check multiple time windows
    const results = await Promise.all([
      this.checkTimeWindow(key, limits.perMinute, 60),
      this.checkTimeWindow(key, limits.perHour, 3600),
      this.checkTimeWindow(key, limits.perDay, 86400),
    ]);

    const blocked = results.some(result => !result.allowed);

    if (blocked) {
      const nextReset = Math.min(...results.map(r => r.resetTime));
      return {
        allowed: false,
        remaining: 0,
        resetTime: nextReset,
        retryAfter: nextReset - Date.now(),
      };
    }

    // Update counters
    await this.updateCounters(key, limits);

    return {
      allowed: true,
      remaining: Math.min(...results.map(r => r.remaining)),
      resetTime: Math.max(...results.map(r => r.resetTime)),
    };
  }

  private getOperationLimits(
    operation: string,
    tier: MembershipTier
  ): OperationLimits {
    const baseLimits = {
      template_discovery: { perMinute: 10, perHour: 100, perDay: 500 },
      image_generation: { perMinute: 5, perHour: 50, perDay: 200 },
      workflow_execution: { perMinute: 3, perHour: 30, perDay: 100 },
    };

    const multipliers = {
      [MembershipTier.FREE]: 1,
      [MembershipTier.BASIC]: 2,
      [MembershipTier.PROFESSIONAL]: 5,
      [MembershipTier.BUSINESS]: 10,
      [MembershipTier.ENTERPRISE]: 50,
    };

    const limits = baseLimits[operation];
    const multiplier = multipliers[tier];

    return {
      perMinute: limits.perMinute * multiplier,
      perHour: limits.perHour * multiplier,
      perDay: limits.perDay * multiplier,
    };
  }
}
```

This architecture provides a robust, scalable foundation for the AI Agent System
with comprehensive integration of AG-UI protocol, specialized agents, real-time
collaboration, and enterprise-grade security and monitoring capabilities.
