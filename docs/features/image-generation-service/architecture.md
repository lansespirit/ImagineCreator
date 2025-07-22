# Image Generation Service - Architecture

## System Architecture Overview

The Image Generation Service implements a sophisticated microservice architecture designed for high-performance AI image generation at enterprise scale. The system coordinates multiple AI model providers, manages complex generation workflows, and provides real-time progress tracking while ensuring content safety and cost optimization.

## Core Architecture Pattern

### 1. Layered Service Architecture

```typescript
┌─────────────────────────────────────────────────────────────────┐
│                        Client Applications                     │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │     Web App     │  │   AI Agents     │  │     Mobile      │ │
│  │   (Next.js)     │  │   Service       │  │   Applications  │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │ HTTPS/WSS
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    API Gateway Layer                          │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │        Authentication, Rate Limiting, Routing              │ │
│  └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │ Internal HTTP
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                Image Generation Service (Port 8094)           │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │ Generation API  │  │  Progress WS    │  │ Admin/Health    │ │
│  │   Controller    │  │   Controller    │  │   Endpoints     │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
│                              │                                  │
│  ┌─────────────────────────────────────────────────────────────┐ │
│  │                  Core Processing Layer                     │ │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │ │
│  │  │   Queue     │ │ AI Model    │ │  Progress   │           │ │
│  │  │  Manager    │ │Orchestrator │ │  Tracker    │           │ │
│  │  └─────────────┘ └─────────────┘ └─────────────┘           │ │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐           │ │
│  │  │  Quality    │ │   Cache     │ │   Storage   │           │ │
│  │  │ Controller  │ │  Manager    │ │  Manager    │           │ │
│  │  └─────────────┘ └─────────────┘ └─────────────┘           │ │
│  └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │ External API Calls
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    AI Model Providers                          │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │  OpenAI API     │  │  Recraft AI     │  │  Google Cloud   │ │
│  │ (gpt-image-1)   │  │     API         │  │  (imagen-4)     │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### 2. Request Processing Pipeline

```typescript
// Complete generation request flow
┌─────────────────────────────────────────────────────────────────┐
│                   Generation Request Pipeline                  │
│                                                                 │
│  Generation Request                                             │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     1. Request Processing                 │
│  │  Request        │ ──► ● Validate generation parameters      │
│  │  Validator      │     ● Extract user context               │
│  └─────────────────┘     ● Apply business rules               │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     2. Content Safety Check              │
│  │  Content Safety │ ──► ● Analyze prompt for violations       │
│  │  Filter         │     ● Apply custom content policies      │
│  └─────────────────┘     ● Log moderation decisions           │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     3. Model Selection & Optimization    │
│  │  AI Model       │ ──► ● Analyze prompt complexity           │
│  │  Router         │     ● Select optimal AI model            │
│  └─────────────────┘     ● Optimize parameters for model      │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     4. Queue Management                   │
│  │  Priority Queue │ ──► ● Assign priority based on user tier │
│  │  Manager        │     ● Estimate processing time           │
│  └─────────────────┘     ● Queue for available resources      │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     5. Generation Processing              │
│  │  Generation     │ ──► ● Execute AI model API call          │
│  │  Engine         │     ● Track progress and status          │
│  └─────────────────┘     ● Handle retries and failures        │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     6. Quality Assessment                 │
│  │  Quality        │ ──► ● Analyze technical quality           │
│  │  Analyzer       │     ● Score aesthetic properties         │
│  └─────────────────┘     ● Apply enhancement if needed        │
│       │                                                         │
│       ▼                                                         │
│  ┌─────────────────┐     7. Storage & Caching                  │
│  │  Storage        │ ──► ● Store original and enhanced images  │
│  │  Manager        │     ● Update content-based cache         │
│  └─────────────────┘     ● Generate CDN-optimized versions    │
│       │                                                         │
│       ▼                                                         │
│   Generation Response                                          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Core Components Architecture

### 1. Generation Controller

```typescript
@Controller('/api/v1/generate')
export class GenerationController {
  constructor(
    private readonly queueManager: QueueManager,
    private readonly progressTracker: ProgressTracker,
    private readonly validationService: ValidationService,
    private readonly contentSafetyService: ContentSafetyService,
    private readonly metricsCollector: MetricsCollector
  ) {}

  @Post('/single')
  async generateSingle(
    @Body() request: SingleGenerationRequest,
    @User() user: UserContext
  ): Promise<GenerationResponse> {
    const startTime = Date.now();
    
    try {
      // 1. Request validation
      await this.validationService.validateGenerationRequest(request);
      
      // 2. Content safety check
      await this.contentSafetyService.validatePrompt(request.prompt, user);
      
      // 3. User quota validation
      await this.validateUserQuota(user, request);
      
      // 4. Generate unique request ID
      const generationId = this.generateRequestId();
      
      // 5. Submit to queue
      const queueResult = await this.queueManager.enqueue({
        id: generationId,
        userId: user.id,
        prompt: request.prompt,
        parameters: request.parameters,
        priority: this.calculatePriority(user),
        timestamp: new Date()
      });
      
      // 6. Initialize progress tracking
      await this.progressTracker.initializeGeneration(generationId, {
        estimatedDuration: queueResult.estimatedTime,
        queuePosition: queueResult.position
      });
      
      // 7. Record metrics
      this.metricsCollector.recordGenerationRequest(
        user.membershipTier,
        request.parameters.model,
        Date.now() - startTime
      );
      
      return {
        generationId,
        status: 'queued',
        estimatedTime: queueResult.estimatedTime,
        queuePosition: queueResult.position,
        progressUrl: `/progress/${generationId}`,
        websocketUrl: `/ws/generation/${generationId}`
      };
      
    } catch (error) {
      this.metricsCollector.recordGenerationError(error);
      throw error;
    }
  }

  @Post('/batch')
  async generateBatch(
    @Body() request: BatchGenerationRequest,
    @User() user: UserContext
  ): Promise<BatchGenerationResponse> {
    const batchId = this.generateRequestId();
    const generationIds = [];
    
    for (const item of request.items) {
      // Process each item with shared batch context
      const generationId = await this.processBatchItem(item, user, batchId);
      generationIds.push(generationId);
    }
    
    return {
      batchId,
      generationIds,
      totalItems: request.items.length,
      status: 'processing',
      progressUrl: `/progress/batch/${batchId}`
    };
  }

  @Get('/status/:generationId')
  async getGenerationStatus(
    @Param('generationId') generationId: string,
    @User() user: UserContext
  ): Promise<GenerationStatusResponse> {
    // Validate user access to this generation
    await this.validateGenerationAccess(generationId, user);
    
    const status = await this.progressTracker.getGenerationStatus(generationId);
    const queueInfo = await this.queueManager.getQueueStatus(generationId);
    
    return {
      generationId,
      status: status.currentStage,
      progress: status.progressPercentage,
      estimatedTimeRemaining: status.estimatedTimeRemaining,
      queuePosition: queueInfo?.position,
      results: status.results,
      error: status.error
    };
  }

  private calculatePriority(user: UserContext): GenerationPriority {
    switch (user.membershipTier) {
      case MembershipTier.ENTERPRISE:
        return GenerationPriority.URGENT;
      case MembershipTier.BUSINESS:
      case MembershipTier.PROFESSIONAL:
        return GenerationPriority.HIGH;
      case MembershipTier.BASIC:
        return GenerationPriority.NORMAL;
      default:
        return GenerationPriority.LOW;
    }
  }
}
```

### 2. AI Model Orchestrator

```typescript
@Injectable()
export class AIModelOrchestrator {
  private modelAdapters: Map<AIModel, ModelAdapter> = new Map();
  private modelHealthTracker: ModelHealthTracker;
  
  constructor(
    private readonly openaiAdapter: OpenAIAdapter,
    private readonly recraftAdapter: RecraftAdapter,
    private readonly imagenAdapter: ImagenAdapter,
    private readonly costOptimizer: CostOptimizer,
    private readonly circuitBreakerService: CircuitBreakerService,
    private readonly metricsCollector: MetricsCollector
  ) {
    this.initializeModelAdapters();
  }

  async generateImage(request: GenerationRequest): Promise<GenerationResult> {
    const startTime = Date.now();
    
    try {
      // 1. Select optimal model based on request analysis
      const selectedModel = await this.selectOptimalModel(request);
      
      // 2. Optimize parameters for selected model
      const optimizedParams = await this.optimizeParameters(
        request.parameters, 
        selectedModel
      );
      
      // 3. Execute generation with circuit breaker protection
      const result = await this.circuitBreakerService.execute(
        selectedModel,
        () => this.executeGeneration(selectedModel, request, optimizedParams)
      );
      
      // 4. Record successful generation metrics
      this.metricsCollector.recordGenerationSuccess(
        selectedModel,
        Date.now() - startTime,
        request.userId
      );
      
      return result;
      
    } catch (error) {
      // 5. Implement intelligent fallback strategy
      if (this.shouldAttemptFallback(error)) {
        return this.attemptFallbackGeneration(request, error);
      }
      
      this.metricsCollector.recordGenerationFailure(error);
      throw error;
    }
  }

  private async selectOptimalModel(request: GenerationRequest): Promise<AIModel> {
    // 1. Analyze prompt complexity and requirements
    const promptAnalysis = await this.analyzePrompt(request.prompt);
    
    // 2. Check model health and availability
    const healthyModels = await this.getHealthyModels();
    
    // 3. Calculate cost optimization
    const costAnalysis = await this.costOptimizer.analyzeModelCosts(
      request.parameters,
      healthyModels
    );
    
    // 4. Apply model selection algorithm
    const scoredModels = healthyModels.map(model => ({
      model,
      score: this.calculateModelScore(model, promptAnalysis, costAnalysis)
    }));
    
    // 5. Select highest scoring model
    const selectedModel = scoredModels
      .sort((a, b) => b.score - a.score)[0]?.model;
    
    if (!selectedModel) {
      throw new ServiceUnavailableException('No healthy AI models available');
    }
    
    return selectedModel;
  }

  private async executeGeneration(
    model: AIModel,
    request: GenerationRequest,
    parameters: OptimizedParameters
  ): Promise<GenerationResult> {
    const adapter = this.modelAdapters.get(model);
    
    if (!adapter) {
      throw new Error(`No adapter available for model: ${model}`);
    }
    
    // Execute with model-specific adapter
    return adapter.generateImage({
      prompt: request.prompt,
      parameters,
      progressCallback: (progress) => this.handleProgressUpdate(request.id, progress),
      metadata: {
        userId: request.userId,
        requestId: request.id,
        timestamp: new Date()
      }
    });
  }

  private calculateModelScore(
    model: AIModel,
    promptAnalysis: PromptAnalysis,
    costAnalysis: CostAnalysis
  ): number {
    let score = 0;
    
    // Quality score (40% weight)
    score += promptAnalysis.qualityMatch[model] * 0.4;
    
    // Cost efficiency (30% weight)  
    score += costAnalysis.efficiency[model] * 0.3;
    
    // Speed score (20% weight)
    score += this.getModelSpeed(model) * 0.2;
    
    // Availability score (10% weight)
    score += this.modelHealthTracker.getHealthScore(model) * 0.1;
    
    return score;
  }

  private async attemptFallbackGeneration(
    request: GenerationRequest,
    originalError: Error
  ): Promise<GenerationResult> {
    const fallbackModels = await this.getFallbackModels(request.parameters.model);
    
    for (const fallbackModel of fallbackModels) {
      try {
        const optimizedParams = await this.optimizeParameters(
          request.parameters,
          fallbackModel
        );
        
        const result = await this.executeGeneration(
          fallbackModel,
          request,
          optimizedParams
        );
        
        // Record successful fallback
        this.metricsCollector.recordFallbackSuccess(
          request.parameters.model,
          fallbackModel
        );
        
        return result;
        
      } catch (fallbackError) {
        // Continue to next fallback model
        continue;
      }
    }
    
    // All fallbacks failed, throw original error
    throw originalError;
  }

  private initializeModelAdapters(): void {
    this.modelAdapters.set(AIModel.GPT_IMAGE_1, this.openaiAdapter);
    this.modelAdapters.set(AIModel.RECRAFT, this.recraftAdapter);
    this.modelAdapters.set(AIModel.IMAGEN_4, this.imagenAdapter);
  }
}
```

### 3. Queue Management System

```typescript
@Injectable()
export class QueueManager {
  private queues: Map<GenerationPriority, Queue> = new Map();
  private workers: WorkerPool;
  private resourceMonitor: ResourceMonitor;

  constructor(
    private readonly redisService: RedisService,
    private readonly progressTracker: ProgressTracker,
    private readonly aiModelOrchestrator: AIModelOrchestrator,
    private readonly metricsCollector: MetricsCollector
  ) {
    this.initializeQueues();
    this.startQueueProcessing();
  }

  async enqueue(request: QueuedGenerationRequest): Promise<QueueResult> {
    const priority = request.priority || GenerationPriority.NORMAL;
    const queue = this.queues.get(priority);
    
    if (!queue) {
      throw new Error(`Queue not found for priority: ${priority}`);
    }

    // 1. Check queue capacity
    await this.enforceQueueLimits(queue);
    
    // 2. Estimate processing time
    const estimatedTime = await this.estimateProcessingTime(request);
    
    // 3. Add to queue with metadata
    const job = await queue.add('generate-image', request, {
      priority: this.getPriorityWeight(priority),
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 5000
      },
      removeOnComplete: false,
      removeOnFail: false
    });

    // 4. Initialize progress tracking
    await this.progressTracker.initializeGeneration(request.id, {
      stage: GenerationStage.QUEUED,
      queuePosition: await this.getQueuePosition(job),
      estimatedDuration: estimatedTime
    });

    // 5. Record queue metrics
    this.metricsCollector.recordQueueOperation('enqueue', priority);

    return {
      jobId: job.id,
      position: await this.getQueuePosition(job),
      estimatedTime,
      queueLength: await queue.count()
    };
  }

  async processGenerationJob(job: Job<QueuedGenerationRequest>): Promise<GenerationResult> {
    const request = job.data;
    const startTime = Date.now();

    try {
      // 1. Update progress to processing
      await this.progressTracker.updateProgress(request.id, {
        stage: GenerationStage.PROCESSING,
        progressPercentage: 0,
        message: 'Starting image generation...'
      });

      // 2. Check resource availability
      await this.resourceMonitor.waitForAvailableResources();

      // 3. Execute generation
      const result = await this.aiModelOrchestrator.generateImage({
        id: request.id,
        userId: request.userId,
        prompt: request.prompt,
        parameters: request.parameters,
        progressCallback: (progress) => this.handleProgressCallback(request.id, progress)
      });

      // 4. Update progress to completion
      await this.progressTracker.updateProgress(request.id, {
        stage: GenerationStage.COMPLETED,
        progressPercentage: 100,
        result: {
          imageUrl: result.imageUrl,
          metadata: result.metadata,
          qualityScore: result.qualityScore
        }
      });

      // 5. Record processing metrics
      this.metricsCollector.recordJobProcessing(
        'success',
        Date.now() - startTime,
        request.priority
      );

      return result;

    } catch (error) {
      // Handle processing errors
      await this.progressTracker.updateProgress(request.id, {
        stage: GenerationStage.FAILED,
        error: {
          code: error.code || 'GENERATION_FAILED',
          message: error.message,
          details: error.details
        }
      });

      this.metricsCollector.recordJobProcessing(
        'failure',
        Date.now() - startTime,
        request.priority
      );

      throw error;
    }
  }

  private async estimateProcessingTime(request: QueuedGenerationRequest): Promise<number> {
    // Base processing time for different image sizes
    const baseTime = this.getBaseProcessingTime(request.parameters);
    
    // Queue wait time estimation
    const queueWaitTime = await this.estimateQueueWaitTime(request.priority);
    
    // Model-specific processing time adjustments
    const modelAdjustment = this.getModelTimeAdjustment(request.parameters.model);
    
    // Complexity adjustment based on prompt analysis
    const complexityAdjustment = await this.getComplexityAdjustment(request.prompt);
    
    return Math.ceil(
      baseTime * modelAdjustment * complexityAdjustment + queueWaitTime
    );
  }

  private async getQueuePosition(job: Job): Promise<number> {
    const waiting = await job.queue.getWaiting();
    const active = await job.queue.getActive();
    
    const waitingIndex = waiting.findIndex(j => j.id === job.id);
    return waitingIndex >= 0 ? active.length + waitingIndex + 1 : 0;
  }

  private startQueueProcessing(): void {
    // Start workers for each priority queue
    this.queues.forEach((queue, priority) => {
      const concurrency = this.getConcurrencyForPriority(priority);
      
      queue.process('generate-image', concurrency, async (job) => {
        return this.processGenerationJob(job);
      });

      // Event handlers for queue monitoring
      queue.on('completed', (job, result) => {
        this.handleJobCompleted(job, result);
      });

      queue.on('failed', (job, error) => {
        this.handleJobFailed(job, error);
      });

      queue.on('stalled', (job) => {
        this.handleJobStalled(job);
      });
    });
  }

  private initializeQueues(): void {
    // Initialize priority-based queues
    const priorities = [
      GenerationPriority.URGENT,
      GenerationPriority.HIGH,
      GenerationPriority.NORMAL,
      GenerationPriority.LOW
    ];

    priorities.forEach(priority => {
      const queue = new Queue(`generation-${priority}`, {
        connection: this.redisService.getConnection(),
        defaultJobOptions: {
          removeOnComplete: 100,
          removeOnFail: 50,
        }
      });

      this.queues.set(priority, queue);
    });
  }

  private getConcurrencyForPriority(priority: GenerationPriority): number {
    switch (priority) {
      case GenerationPriority.URGENT: return 5;
      case GenerationPriority.HIGH: return 4;
      case GenerationPriority.NORMAL: return 3;
      case GenerationPriority.LOW: return 2;
      default: return 1;
    }
  }
}
```

### 4. Progress Tracking System

```typescript
@Injectable()
export class ProgressTracker {
  private activeGenerations: Map<string, GenerationProgress> = new Map();
  
  constructor(
    private readonly redisService: RedisService,
    private readonly websocketGateway: ProgressWebSocketGateway,
    private readonly metricsCollector: MetricsCollector
  ) {}

  async initializeGeneration(
    generationId: string,
    initialState: InitialProgressState
  ): Promise<void> {
    const progress: GenerationProgress = {
      id: generationId,
      stage: GenerationStage.QUEUED,
      progressPercentage: 0,
      startTime: new Date(),
      estimatedDuration: initialState.estimatedDuration,
      queuePosition: initialState.queuePosition,
      lastUpdated: new Date()
    };

    // Store in memory for fast access
    this.activeGenerations.set(generationId, progress);
    
    // Persist to Redis for durability
    await this.persistProgress(generationId, progress);
    
    // Notify connected clients
    await this.notifyProgressUpdate(generationId, progress);
    
    this.metricsCollector.recordProgressInitialization(generationId);
  }

  async updateProgress(
    generationId: string,
    update: ProgressUpdate
  ): Promise<void> {
    const currentProgress = this.activeGenerations.get(generationId);
    
    if (!currentProgress) {
      // Try to load from Redis
      const persistedProgress = await this.loadPersistedProgress(generationId);
      if (!persistedProgress) {
        throw new NotFoundException(`Generation not found: ${generationId}`);
      }
      this.activeGenerations.set(generationId, persistedProgress);
    }

    const updatedProgress: GenerationProgress = {
      ...currentProgress,
      ...update,
      lastUpdated: new Date(),
      estimatedTimeRemaining: this.calculateRemainingTime(currentProgress, update)
    };

    // Update memory cache
    this.activeGenerations.set(generationId, updatedProgress);
    
    // Persist to Redis
    await this.persistProgress(generationId, updatedProgress);
    
    // Notify all connected clients
    await this.notifyProgressUpdate(generationId, updatedProgress);
    
    // Record metrics
    this.metricsCollector.recordProgressUpdate(
      generationId,
      update.stage,
      update.progressPercentage
    );

    // Cleanup completed generations after delay
    if (update.stage === GenerationStage.COMPLETED || update.stage === GenerationStage.FAILED) {
      setTimeout(() => this.cleanupGeneration(generationId), 300000); // 5 minutes
    }
  }

  async getGenerationStatus(generationId: string): Promise<GenerationProgress> {
    // Try memory cache first
    let progress = this.activeGenerations.get(generationId);
    
    if (!progress) {
      // Load from Redis
      progress = await this.loadPersistedProgress(generationId);
      if (progress) {
        this.activeGenerations.set(generationId, progress);
      }
    }
    
    if (!progress) {
      throw new NotFoundException(`Generation not found: ${generationId}`);
    }
    
    return progress;
  }

  async subscribeToProgress(
    generationId: string,
    clientId: string
  ): Promise<void> {
    // Validate generation exists
    const progress = await this.getGenerationStatus(generationId);
    
    // Add client to WebSocket room
    await this.websocketGateway.joinGenerationRoom(clientId, generationId);
    
    // Send current progress immediately
    await this.websocketGateway.sendProgressUpdate(clientId, progress);
    
    this.metricsCollector.recordProgressSubscription(generationId);
  }

  private async notifyProgressUpdate(
    generationId: string,
    progress: GenerationProgress
  ): Promise<void> {
    // Send to all subscribed clients via WebSocket
    await this.websocketGateway.broadcastProgressUpdate(generationId, progress);
    
    // Emit server-side events for other services
    EventBus.emit('generation.progress', {
      generationId,
      progress
    });
  }

  private calculateRemainingTime(
    current: GenerationProgress,
    update: ProgressUpdate
  ): number {
    if (update.stage === GenerationStage.COMPLETED || update.stage === GenerationStage.FAILED) {
      return 0;
    }

    const elapsedTime = Date.now() - current.startTime.getTime();
    const progressPercentage = update.progressPercentage || current.progressPercentage;
    
    if (progressPercentage <= 0) {
      return current.estimatedDuration;
    }
    
    const estimatedTotalTime = elapsedTime / (progressPercentage / 100);
    return Math.max(0, estimatedTotalTime - elapsedTime);
  }

  private async persistProgress(
    generationId: string,
    progress: GenerationProgress
  ): Promise<void> {
    const key = `generation_progress:${generationId}`;
    await this.redisService.setex(key, 3600, JSON.stringify(progress)); // 1 hour TTL
  }

  private async loadPersistedProgress(
    generationId: string
  ): Promise<GenerationProgress | null> {
    const key = `generation_progress:${generationId}`;
    const data = await this.redisService.get(key);
    
    if (!data) {
      return null;
    }
    
    try {
      return JSON.parse(data);
    } catch (error) {
      console.error(`Failed to parse progress data for ${generationId}:`, error);
      return null;
    }
  }

  private async cleanupGeneration(generationId: string): Promise<void> {
    // Remove from memory cache
    this.activeGenerations.delete(generationId);
    
    // Close WebSocket connections
    await this.websocketGateway.closeGenerationRoom(generationId);
    
    this.metricsCollector.recordProgressCleanup(generationId);
  }
}

@WebSocketGateway({
  namespace: '/generation-progress',
  cors: {
    origin: process.env.CORS_ORIGINS?.split(',') || '*'
  }
})
export class ProgressWebSocketGateway {
  @WebSocketServer()
  server: Server;

  private clientGenerationMap: Map<string, Set<string>> = new Map(); // clientId -> generationIds
  private generationClientMap: Map<string, Set<string>> = new Map(); // generationId -> clientIds

  @SubscribeMessage('subscribe')
  async handleSubscribe(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { generationId: string }
  ): Promise<void> {
    const { generationId } = data;
    const clientId = client.id;

    // Add client to generation room
    await this.joinGenerationRoom(clientId, generationId);
    
    // Join Socket.IO room
    await client.join(`generation:${generationId}`);
    
    // Send acknowledgment
    client.emit('subscribed', { generationId });
  }

  @SubscribeMessage('unsubscribe')
  async handleUnsubscribe(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { generationId: string }
  ): Promise<void> {
    const { generationId } = data;
    const clientId = client.id;

    // Remove from tracking maps
    await this.leaveGenerationRoom(clientId, generationId);
    
    // Leave Socket.IO room
    await client.leave(`generation:${generationId}`);
  }

  async joinGenerationRoom(clientId: string, generationId: string): Promise<void> {
    // Add to client->generation mapping
    if (!this.clientGenerationMap.has(clientId)) {
      this.clientGenerationMap.set(clientId, new Set());
    }
    this.clientGenerationMap.get(clientId)!.add(generationId);

    // Add to generation->client mapping
    if (!this.generationClientMap.has(generationId)) {
      this.generationClientMap.set(generationId, new Set());
    }
    this.generationClientMap.get(generationId)!.add(clientId);
  }

  async broadcastProgressUpdate(
    generationId: string,
    progress: GenerationProgress
  ): Promise<void> {
    this.server.to(`generation:${generationId}`).emit('progress', {
      generationId,
      progress: {
        stage: progress.stage,
        percentage: progress.progressPercentage,
        message: progress.message,
        estimatedTimeRemaining: progress.estimatedTimeRemaining,
        result: progress.result,
        error: progress.error
      }
    });
  }

  async sendProgressUpdate(
    clientId: string,
    progress: GenerationProgress
  ): Promise<void> {
    this.server.to(clientId).emit('progress', {
      generationId: progress.id,
      progress: {
        stage: progress.stage,
        percentage: progress.progressPercentage,
        message: progress.message,
        estimatedTimeRemaining: progress.estimatedTimeRemaining,
        result: progress.result,
        error: progress.error
      }
    });
  }

  @OnGatewayDisconnect()
  handleDisconnect(@ConnectedSocket() client: Socket): void {
    const clientId = client.id;
    const generationIds = this.clientGenerationMap.get(clientId);

    if (generationIds) {
      // Remove from all generation rooms
      generationIds.forEach(generationId => {
        this.leaveGenerationRoom(clientId, generationId);
      });
      
      this.clientGenerationMap.delete(clientId);
    }
  }

  private async leaveGenerationRoom(clientId: string, generationId: string): Promise<void> {
    // Remove from client->generation mapping
    const clientGenerations = this.clientGenerationMap.get(clientId);
    if (clientGenerations) {
      clientGenerations.delete(generationId);
      if (clientGenerations.size === 0) {
        this.clientGenerationMap.delete(clientId);
      }
    }

    // Remove from generation->client mapping
    const generationClients = this.generationClientMap.get(generationId);
    if (generationClients) {
      generationClients.delete(clientId);
      if (generationClients.size === 0) {
        this.generationClientMap.delete(generationId);
      }
    }
  }

  async closeGenerationRoom(generationId: string): Promise<void> {
    const clients = this.generationClientMap.get(generationId);
    
    if (clients) {
      // Notify all clients that generation is complete
      this.server.to(`generation:${generationId}`).emit('generation_complete', {
        generationId
      });
      
      // Clean up tracking maps
      clients.forEach(clientId => {
        this.leaveGenerationRoom(clientId, generationId);
      });
    }
  }
}
```

### 5. Quality Assessment Pipeline

```typescript
@Injectable()
export class QualityController {
  constructor(
    private readonly technicalAnalyzer: TechnicalQualityAnalyzer,
    private readonly aestheticAnalyzer: AestheticQualityAnalyzer,
    private readonly promptAdherenceAnalyzer: PromptAdherenceAnalyzer,
    private readonly enhancementEngine: ImageEnhancementEngine,
    private readonly contentSafetyService: ContentSafetyService,
    private readonly metricsCollector: MetricsCollector
  ) {}

  async assessAndEnhanceImage(
    imageBuffer: Buffer,
    originalPrompt: string,
    generationMetadata: GenerationMetadata
  ): Promise<QualityAssessmentResult> {
    const startTime = Date.now();
    
    try {
      // 1. Parallel quality analysis
      const [technicalScore, aestheticScore, adherenceScore, safetyResult] = await Promise.all([
        this.technicalAnalyzer.analyze(imageBuffer),
        this.aestheticAnalyzer.analyze(imageBuffer),
        this.promptAdherenceAnalyzer.analyze(imageBuffer, originalPrompt),
        this.contentSafetyService.analyzeGeneratedImage(imageBuffer)
      ]);

      // 2. Calculate composite quality score
      const compositeScore = this.calculateCompositeScore(
        technicalScore,
        aestheticScore,
        adherenceScore
      );

      // 3. Determine if enhancement is needed
      const shouldEnhance = this.shouldApplyEnhancement(
        compositeScore,
        generationMetadata
      );

      let enhancedImageBuffer = imageBuffer;
      let enhancementMetadata: EnhancementMetadata | undefined;

      // 4. Apply enhancement if needed
      if (shouldEnhance) {
        const enhancementResult = await this.enhancementEngine.enhance(
          imageBuffer,
          {
            technicalIssues: technicalScore.issues,
            aestheticWeaknesses: aestheticScore.weaknesses,
            targetQuality: 8.5
          }
        );
        
        enhancedImageBuffer = enhancementResult.enhancedImage;
        enhancementMetadata = enhancementResult.metadata;
      }

      // 5. Record quality metrics
      this.metricsCollector.recordQualityAssessment(
        compositeScore,
        shouldEnhance,
        Date.now() - startTime
      );

      return {
        originalImage: imageBuffer,
        enhancedImage: enhancedImageBuffer,
        qualityScores: {
          technical: technicalScore.score,
          aesthetic: aestheticScore.score,
          promptAdherence: adherenceScore.score,
          composite: compositeScore,
          safety: safetyResult.score
        },
        analysis: {
          technical: technicalScore.analysis,
          aesthetic: aestheticScore.analysis,
          promptAdherence: adherenceScore.analysis,
          safety: safetyResult.analysis
        },
        enhancementApplied: shouldEnhance,
        enhancementMetadata,
        processingTime: Date.now() - startTime
      };

    } catch (error) {
      this.metricsCollector.recordQualityAssessmentError(error);
      throw new QualityAssessmentException(`Quality assessment failed: ${error.message}`);
    }
  }

  private calculateCompositeScore(
    technical: TechnicalScore,
    aesthetic: AestheticScore, 
    adherence: AdherenceScore
  ): number {
    // Weighted scoring algorithm
    const weights = {
      technical: 0.3,    // 30% - image quality fundamentals
      aesthetic: 0.4,    // 40% - visual appeal and composition
      adherence: 0.3     // 30% - prompt accuracy
    };

    return (
      technical.score * weights.technical +
      aesthetic.score * weights.aesthetic +
      adherence.score * weights.adherence
    );
  }

  private shouldApplyEnhancement(
    compositeScore: number,
    metadata: GenerationMetadata
  ): boolean {
    // Enhancement decision logic
    const minQualityThreshold = 7.0;
    const userTierThresholds = {
      [MembershipTier.FREE]: 6.0,
      [MembershipTier.BASIC]: 6.5,
      [MembershipTier.PROFESSIONAL]: 7.5,
      [MembershipTier.BUSINESS]: 8.0,
      [MembershipTier.ENTERPRISE]: 8.5
    };

    const userThreshold = userTierThresholds[metadata.userTier] || minQualityThreshold;
    
    return compositeScore < userThreshold;
  }
}

@Injectable() 
export class TechnicalQualityAnalyzer {
  constructor(
    private readonly sharpService: SharpService
  ) {}

  async analyze(imageBuffer: Buffer): Promise<TechnicalScore> {
    const image = sharp(imageBuffer);
    const metadata = await image.metadata();
    
    // 1. Resolution and clarity analysis
    const resolutionScore = this.analyzeResolution(metadata);
    const clarityScore = await this.analyzeClarity(image);
    
    // 2. Color and exposure analysis
    const colorScore = await this.analyzeColorAccuracy(image);
    const exposureScore = await this.analyzeExposure(image);
    
    // 3. Noise and artifact detection
    const noiseScore = await this.analyzeNoise(image);
    const artifactScore = await this.detectArtifacts(image);
    
    // 4. Calculate technical score
    const technicalScore = (
      resolutionScore * 0.2 +
      clarityScore * 0.25 +
      colorScore * 0.2 +
      exposureScore * 0.15 +
      noiseScore * 0.1 +
      artifactScore * 0.1
    );

    return {
      score: Math.min(10, Math.max(0, technicalScore)),
      analysis: {
        resolution: { score: resolutionScore, issues: [] },
        clarity: { score: clarityScore, issues: [] },
        color: { score: colorScore, issues: [] },
        exposure: { score: exposureScore, issues: [] },
        noise: { score: noiseScore, level: 'low' },
        artifacts: { score: artifactScore, detected: [] }
      },
      issues: this.identifyTechnicalIssues({
        resolution: resolutionScore,
        clarity: clarityScore,
        color: colorScore,
        exposure: exposureScore,
        noise: noiseScore,
        artifacts: artifactScore
      })
    };
  }

  private async analyzeClarity(image: Sharp): Promise<number> {
    // Use Sobel edge detection for sharpness measurement
    const edges = await image
      .clone()
      .greyscale()
      .convolve({
        width: 3,
        height: 3,
        kernel: [-1, -2, -1, 0, 0, 0, 1, 2, 1]
      })
      .raw()
      .toBuffer();

    // Calculate edge strength variance for sharpness score
    const edgeStrengths = Array.from(edges);
    const variance = this.calculateVariance(edgeStrengths);
    
    // Map variance to score (0-10)
    return Math.min(10, variance / 1000);
  }

  private async analyzeColorAccuracy(image: Sharp): Promise<number> {
    const stats = await image.stats();
    
    // Analyze color balance and saturation
    const colorBalance = this.analyzeColorBalance(stats);
    const saturationLevel = this.analyzeSaturation(stats);
    
    return (colorBalance + saturationLevel) / 2;
  }

  private calculateVariance(values: number[]): number {
    const mean = values.reduce((sum, val) => sum + val, 0) / values.length;
    const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
    return squaredDiffs.reduce((sum, val) => sum + val, 0) / values.length;
  }
}
```

## Storage and Caching Architecture

### 1. Intelligent Storage System

```typescript
@Injectable()
export class StorageManager {
  constructor(
    private readonly s3Service: S3Service,
    private readonly cacheManager: CacheManager,
    private readonly cdnService: CDNService,
    private readonly duplicateDetector: DuplicateDetector,
    private readonly compressionService: CompressionService,
    private readonly metricsCollector: MetricsCollector
  ) {}

  async storeGeneratedImage(
    imageBuffer: Buffer,
    metadata: ImageMetadata
  ): Promise<StorageResult> {
    const startTime = Date.now();
    
    try {
      // 1. Check for duplicate content
      const duplicateResult = await this.duplicateDetector.checkForDuplicate(
        imageBuffer,
        metadata.userId
      );
      
      if (duplicateResult.isDuplicate) {
        return {
          imageUrl: duplicateResult.existingUrl,
          thumbnailUrl: duplicateResult.existingThumbnailUrl,
          isDuplicate: true,
          storageSkipped: true
        };
      }

      // 2. Generate optimized versions
      const optimizedVersions = await this.generateOptimizedVersions(
        imageBuffer,
        metadata
      );

      // 3. Upload to storage with intelligent tiering
      const uploadPromises = optimizedVersions.map(version => 
        this.uploadWithTiering(version, metadata)
      );
      
      const uploadResults = await Promise.all(uploadPromises);

      // 4. Update cache with new content
      await this.cacheManager.storeImageMetadata(metadata.generationId, {
        versions: uploadResults,
        metadata,
        timestamp: new Date()
      });

      // 5. Initialize CDN distribution
      await this.cdnService.distributeImage(uploadResults);

      // 6. Record storage metrics
      this.metricsCollector.recordImageStorage(
        metadata,
        uploadResults,
        Date.now() - startTime
      );

      return {
        imageUrl: uploadResults.find(r => r.type === 'original')?.url,
        thumbnailUrl: uploadResults.find(r => r.type === 'thumbnail')?.url,
        versions: uploadResults,
        isDuplicate: false,
        storageSkipped: false
      };

    } catch (error) {
      this.metricsCollector.recordStorageError(error);
      throw new StorageException(`Failed to store image: ${error.message}`);
    }
  }

  private async generateOptimizedVersions(
    originalBuffer: Buffer,
    metadata: ImageMetadata
  ): Promise<OptimizedImageVersion[]> {
    const sharp = require('sharp');
    const image = sharp(originalBuffer);
    
    const versions: OptimizedImageVersion[] = [];

    // Original version (with lossless compression)
    const compressedOriginal = await this.compressionService.compressLossless(
      originalBuffer
    );
    
    versions.push({
      type: 'original',
      buffer: compressedOriginal,
      format: metadata.format || 'png',
      quality: 100,
      size: compressedOriginal.length
    });

    // High quality version (for premium users)
    if (metadata.userTier >= MembershipTier.PROFESSIONAL) {
      const highQuality = await image
        .jpeg({ quality: 95, progressive: true })
        .toBuffer();
        
      versions.push({
        type: 'high-quality',
        buffer: highQuality,
        format: 'jpeg',
        quality: 95,
        size: highQuality.length
      });
    }

    // Standard web version
    const webVersion = await image
      .jpeg({ quality: 85, progressive: true })
      .toBuffer();
      
    versions.push({
      type: 'web',
      buffer: webVersion,
      format: 'jpeg', 
      quality: 85,
      size: webVersion.length
    });

    // Thumbnail versions
    const thumbnailSizes = [150, 300, 600];
    for (const size of thumbnailSizes) {
      const thumbnail = await image
        .resize(size, size, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 80 })
        .toBuffer();
        
      versions.push({
        type: `thumbnail-${size}`,
        buffer: thumbnail,
        format: 'jpeg',
        quality: 80,
        size: thumbnail.length,
        dimensions: { width: size, height: size }
      });
    }

    // WebP versions for modern browsers
    const webpVersion = await image
      .webp({ quality: 80, effort: 4 })
      .toBuffer();
      
    versions.push({
      type: 'webp',
      buffer: webpVersion,
      format: 'webp',
      quality: 80,
      size: webpVersion.length
    });

    return versions;
  }

  private async uploadWithTiering(
    version: OptimizedImageVersion,
    metadata: ImageMetadata
  ): Promise<UploadResult> {
    const key = this.generateStorageKey(metadata, version);
    
    // Determine storage class based on usage patterns
    const storageClass = this.determineStorageClass(metadata, version);
    
    const uploadParams = {
      Bucket: this.getBucketForTier(storageClass),
      Key: key,
      Body: version.buffer,
      ContentType: `image/${version.format}`,
      StorageClass: storageClass,
      Metadata: {
        'generation-id': metadata.generationId,
        'user-id': metadata.userId,
        'version-type': version.type,
        'original-format': metadata.format || 'png'
      },
      CacheControl: this.getCacheControlHeader(version.type),
      ServerSideEncryption: 'AES256'
    };

    const result = await this.s3Service.upload(uploadParams).promise();
    
    return {
      type: version.type,
      url: result.Location,
      key: key,
      size: version.size,
      storageClass,
      uploadedAt: new Date()
    };
  }

  private determineStorageClass(
    metadata: ImageMetadata,
    version: OptimizedImageVersion
  ): string {
    // Hot storage for recent and frequently accessed content
    if (this.isRecentGeneration(metadata) || this.isHighTierUser(metadata)) {
      return 'STANDARD';
    }
    
    // Intelligent tiering for most content
    if (version.type === 'original' || version.type === 'high-quality') {
      return 'INTELLIGENT_TIERING';
    }
    
    // Infrequent access for thumbnails and web versions
    return 'STANDARD_IA';
  }

  private getCacheControlHeader(versionType: string): string {
    switch (versionType) {
      case 'original':
      case 'high-quality':
        return 'public, max-age=31536000, immutable'; // 1 year
      case 'web':
      case 'webp':
        return 'public, max-age=2592000'; // 30 days  
      default:
        return 'public, max-age=604800'; // 7 days
    }
  }
}

@Injectable()
export class DuplicateDetector {
  constructor(
    private readonly perceptualHashService: PerceptualHashService,
    private readonly redisService: RedisService,
    private readonly imageAnalysisService: ImageAnalysisService
  ) {}

  async checkForDuplicate(
    imageBuffer: Buffer,
    userId: string
  ): Promise<DuplicateCheckResult> {
    // 1. Calculate perceptual hash
    const hash = await this.perceptualHashService.calculateHash(imageBuffer);
    
    // 2. Search for similar hashes in user's history
    const similarHashes = await this.findSimilarHashes(hash, userId);
    
    if (similarHashes.length === 0) {
      // Store hash for future comparisons
      await this.storeImageHash(hash, userId, imageBuffer);
      return { isDuplicate: false };
    }

    // 3. Verify duplicates with detailed comparison
    const duplicateResults = await Promise.all(
      similarHashes.map(similarHash => 
        this.verifyDuplicate(imageBuffer, similarHash.imageData)
      )
    );

    const exactDuplicate = duplicateResults.find(result => result.similarity > 0.95);
    
    if (exactDuplicate) {
      return {
        isDuplicate: true,
        existingUrl: exactDuplicate.existingUrl,
        existingThumbnailUrl: exactDuplicate.existingThumbnailUrl,
        similarity: exactDuplicate.similarity
      };
    }

    // Store new hash if no exact duplicate found
    await this.storeImageHash(hash, userId, imageBuffer);
    
    return { 
      isDuplicate: false,
      similarImages: duplicateResults.filter(r => r.similarity > 0.8)
    };
  }

  private async calculatePerceptualHash(imageBuffer: Buffer): Promise<string> {
    const sharp = require('sharp');
    
    // Resize to 8x8 grayscale for perceptual hashing
    const resizedBuffer = await sharp(imageBuffer)
      .resize(8, 8, { fit: 'fill' })
      .greyscale()
      .raw()
      .toBuffer();

    // Calculate average pixel value
    const pixels = Array.from(resizedBuffer);
    const average = pixels.reduce((sum, pixel) => sum + pixel, 0) / pixels.length;
    
    // Generate hash based on comparison to average
    let hash = '';
    for (let i = 0; i < pixels.length; i++) {
      hash += pixels[i] >= average ? '1' : '0';
    }
    
    return hash;
  }

  private async findSimilarHashes(
    hash: string,
    userId: string,
    threshold: number = 5 // Hamming distance threshold
  ): Promise<SimilarHashResult[]> {
    const userHashKey = `user_hashes:${userId}`;
    const existingHashes = await this.redisService.hgetall(userHashKey);
    
    const similarHashes: SimilarHashResult[] = [];
    
    Object.entries(existingHashes).forEach(([storedHash, imageData]) => {
      const hammingDistance = this.calculateHammingDistance(hash, storedHash);
      if (hammingDistance <= threshold) {
        similarHashes.push({
          hash: storedHash,
          imageData: JSON.parse(imageData),
          distance: hammingDistance
        });
      }
    });
    
    return similarHashes.sort((a, b) => a.distance - b.distance);
  }

  private calculateHammingDistance(hash1: string, hash2: string): number {
    if (hash1.length !== hash2.length) {
      return Infinity;
    }
    
    let distance = 0;
    for (let i = 0; i < hash1.length; i++) {
      if (hash1[i] !== hash2[i]) {
        distance++;
      }
    }
    
    return distance;
  }

  private async storeImageHash(
    hash: string,
    userId: string, 
    imageBuffer: Buffer
  ): Promise<void> {
    const userHashKey = `user_hashes:${userId}`;
    const imageData = {
      timestamp: Date.now(),
      size: imageBuffer.length,
      // Store minimal metadata, not the full image
      metadata: await this.extractMinimalMetadata(imageBuffer)
    };
    
    await this.redisService.hset(userHashKey, hash, JSON.stringify(imageData));
    
    // Set expiration for cleanup (90 days)
    await this.redisService.expire(userHashKey, 90 * 24 * 60 * 60);
  }
}
```

This comprehensive architecture document provides the technical foundation for building a robust, scalable Image Generation Service that can handle enterprise-level image generation requirements while maintaining high performance, quality, and cost efficiency. The architecture emphasizes multi-model AI integration, real-time progress tracking, intelligent quality assessment, and optimized storage and caching strategies.
