# Image Generation Service - Implementation Guide

## Overview

This implementation guide provides comprehensive step-by-step instructions for
building the Image Generation Service from the ground up. The guide covers all
aspects from initial setup through production deployment, including multi-model
AI integration, real-time progress tracking, quality assessment, and
enterprise-grade scaling.

## Prerequisites

### Technical Requirements

- Node.js 18+ with npm/yarn
- TypeScript 5.8.3 (strict mode)
- NestJS 11.1.3 framework knowledge
- Redis 8 server
- PostgreSQL 17 database
- MinIO or S3-compatible storage
- Docker and Docker Compose
- Basic understanding of AI/ML concepts and image processing

### Development Tools

- IDE with TypeScript support (VS Code recommended)
- Postman or similar API testing tool
- Image editing software for testing
- WebSocket testing tools
- Docker Desktop
- kubectl CLI tool (for Kubernetes deployment)

### AI Model Provider Accounts

- OpenAI API account with gpt-image-1 access
- Recraft AI API access
- Google Cloud account with Imagen API access

### Environment Setup

> **🔧 Complete Reference**: See
> [Technology Stack Guide](../../architecture/tech-stack.md) and
> [Environment Variables Best Practices](../../development/environment-variables-best-practices.md)
> for detailed configuration.

```env
# Core Service Configuration
NODE_ENV=development
PORT=8094
SERVICE_NAME=image-generation-service
LOG_LEVEL=debug

# Database Configuration
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=generation_user
DATABASE_PASSWORD=secure_password
DATABASE_NAME=image_generation
DATABASE_SCHEMA=public
DATABASE_SSL=false

# Redis Configuration (Queue & Caching)
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your-redis-password
REDIS_DB_QUEUE=1
REDIS_DB_CACHE=2
REDIS_CONNECTION_TIMEOUT=5000

# AI Model Configuration - OpenAI
OPENAI_API_KEY=your-openai-api-key
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL_PRIMARY=gpt-image-1
OPENAI_REQUEST_TIMEOUT=60000
OPENAI_MAX_RETRIES=3

# AI Model Configuration - Recraft
RECRAFT_API_KEY=your-recraft-api-key
RECRAFT_BASE_URL=https://external.api.recraft.ai
RECRAFT_MODEL=recraft-v3
RECRAFT_REQUEST_TIMEOUT=60000

# AI Model Configuration - Google Imagen
GOOGLE_CLOUD_PROJECT=your-gcp-project
GOOGLE_APPLICATION_CREDENTIALS=./keys/gcp-service-account.json
IMAGEN_MODEL=imagen-4
IMAGEN_REQUEST_TIMEOUT=90000

# Storage Configuration
STORAGE_TYPE=s3
S3_BUCKET_NAME=imaginecreator-generations
S3_REGION=us-east-1
S3_ACCESS_KEY_ID=your-access-key
S3_SECRET_ACCESS_KEY=your-secret-key
S3_ENDPOINT=https://s3.amazonaws.com

# CDN Configuration
CDN_BASE_URL=https://cdn.imaginecreator.com
CDN_CACHE_TTL=31536000
CDN_INVALIDATION_ENABLED=true

# WebSocket Configuration
WEBSOCKET_PORT=8094
WEBSOCKET_CORS_ORIGIN=http://localhost:3010,https://app.imaginecreator.com
WEBSOCKET_MAX_CONNECTIONS=10000

# Quality Control Configuration
QUALITY_ASSESSMENT_ENABLED=true
QUALITY_ENHANCEMENT_ENABLED=true
MIN_QUALITY_SCORE=7.0
CONTENT_SAFETY_ENABLED=true

# Monitoring Configuration
PROMETHEUS_ENABLED=true
TRACING_ENABLED=true
HEALTH_CHECK_INTERVAL=30000
METRICS_COLLECTION_INTERVAL=10000
```

## Implementation Phases

### Phase 1: Core Service Infrastructure (Week 1-2)

#### 1.1 Project Setup and Dependencies

```bash
# Create NestJS project
npm i -g @nestjs/cli
nest new image-generation-service
cd image-generation-service

# Install core dependencies
npm install \
  @nestjs/common \
  @nestjs/core \
  @nestjs/platform-express \
  @nestjs/platform-socket.io \
  @nestjs/websockets \
  @nestjs/config \
  @nestjs/typeorm \
  @nestjs/bull \
  @nestjs/terminus \
  @nestjs/swagger \
  @nestjs/jwt \
  class-validator \
  class-transformer \
  bull \
  ioredis \
  typeorm \
  pg \
  socket.io \
  sharp \
  axios \
  openai \
  winston \
  @prometheus-prom-client \
  @opentelemetry/api \
  @opentelemetry/sdk-node \
  aws-sdk

# Install development dependencies
npm install -D \
  @types/node \
  @types/sharp \
  @types/multer \
  jest \
  supertest \
  @nestjs/testing \
  eslint \
  prettier \
  ts-node \
  nodemon
```

#### 1.2 Base Module Structure

```typescript
// src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { TerminusModule } from '@nestjs/terminus';
import { PrometheusModule } from '@willsoto/nestjs-prometheus';

import { CoreModule } from './core/core.module';
import { GenerationModule } from './generation/generation.module';
import { ProgressModule } from './progress/progress.module';
import { QualityModule } from './quality/quality.module';
import { StorageModule } from './storage/storage.module';
import { MonitoringModule } from './monitoring/monitoring.module';
import { HealthModule } from './health/health.module';
import { configValidationSchema } from './config/validation.schema';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
      validationSchema: configValidationSchema,
      cache: true,
    }),

    // Database
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DATABASE_HOST'),
        port: configService.get('DATABASE_PORT'),
        username: configService.get('DATABASE_USERNAME'),
        password: configService.get('DATABASE_PASSWORD'),
        database: configService.get('DATABASE_NAME'),
        schema: configService.get('DATABASE_SCHEMA'),
        autoLoadEntities: true,
        synchronize: configService.get('NODE_ENV') === 'development',
        logging: configService.get('NODE_ENV') === 'development',
      }),
    }),

    // Queue Management
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        redis: {
          host: configService.get('REDIS_HOST'),
          port: configService.get('REDIS_PORT'),
          password: configService.get('REDIS_PASSWORD'),
          db: configService.get('REDIS_DB_QUEUE'),
        },
        defaultJobOptions: {
          removeOnComplete: 100,
          removeOnFail: 50,
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 5000,
          },
        },
      }),
    }),

    // Monitoring
    PrometheusModule.register({
      path: '/metrics',
      defaultMetrics: {
        enabled: true,
        config: {
          prefix: 'generation_',
        },
      },
    }),

    // Health Checks
    TerminusModule,

    // Core Modules
    CoreModule,
    GenerationModule,
    ProgressModule,
    QualityModule,
    StorageModule,
    MonitoringModule,
    HealthModule,
  ],
})
export class AppModule {}
```

#### 1.3 Core Generation Controller

```typescript
// src/generation/generation.controller.ts
import {
  Controller,
  Post,
  Get,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';

import { GenerationService } from './generation.service';
import { QueueService } from './queue.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { User } from '../auth/user.decorator';
import { UserContext } from '../auth/interfaces/user-context.interface';
import {
  SingleGenerationRequest,
  BatchGenerationRequest,
  GenerationResponse,
  BatchGenerationResponse,
  GenerationStatusResponse,
} from './dto';

@ApiTags('Generation')
@ApiBearerAuth()
@Controller('api/v1/generate')
@UseGuards(JwtAuthGuard)
export class GenerationController {
  constructor(
    private readonly generationService: GenerationService,
    private readonly queueService: QueueService
  ) {}

  @Post('single')
  @ApiOperation({ summary: 'Generate a single AI image' })
  @ApiResponse({ status: 200, type: GenerationResponse })
  async generateSingle(
    @Body() request: SingleGenerationRequest,
    @User() user: UserContext
  ): Promise<GenerationResponse> {
    return this.generationService.createGeneration(request, user);
  }

  @Post('batch')
  @ApiOperation({ summary: 'Generate multiple images in batch' })
  @ApiResponse({ status: 200, type: BatchGenerationResponse })
  async generateBatch(
    @Body() request: BatchGenerationRequest,
    @User() user: UserContext
  ): Promise<BatchGenerationResponse> {
    return this.generationService.createBatchGeneration(request, user);
  }

  @Get('status/:generationId')
  @ApiOperation({ summary: 'Get generation status and progress' })
  @ApiResponse({ status: 200, type: GenerationStatusResponse })
  async getGenerationStatus(
    @Param('generationId') generationId: string,
    @User() user: UserContext
  ): Promise<GenerationStatusResponse> {
    return this.generationService.getGenerationStatus(generationId, user);
  }

  @Delete('status/:generationId')
  @ApiOperation({ summary: 'Cancel an ongoing generation' })
  async cancelGeneration(
    @Param('generationId') generationId: string,
    @User() user: UserContext
  ): Promise<{ success: boolean; message: string }> {
    await this.generationService.cancelGeneration(generationId, user);
    return { success: true, message: 'Generation cancelled successfully' };
  }

  @Get('batch/:batchId')
  @ApiOperation({ summary: 'Get batch generation status' })
  async getBatchStatus(
    @Param('batchId') batchId: string,
    @User() user: UserContext
  ): Promise<BatchGenerationResponse> {
    return this.generationService.getBatchStatus(batchId, user);
  }
}
```

#### 1.4 Core Generation Service

```typescript
// src/generation/generation.service.ts
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';

import { Generation } from './entities/generation.entity';
import { QueueService } from './queue.service';
import { ProgressService } from '../progress/progress.service';
import { ContentSafetyService } from './content-safety.service';
import { UserQuotaService } from '../user/user-quota.service';
import { MetricsService } from '../monitoring/metrics.service';
import {
  SingleGenerationRequest,
  BatchGenerationRequest,
  GenerationResponse,
  GenerationStatusResponse,
} from './dto';
import { UserContext } from '../auth/interfaces/user-context.interface';
import { GenerationStatus, GenerationPriority } from './enums';

@Injectable()
export class GenerationService {
  constructor(
    @InjectRepository(Generation)
    private generationRepository: Repository<Generation>,
    private readonly queueService: QueueService,
    private readonly progressService: ProgressService,
    private readonly contentSafetyService: ContentSafetyService,
    private readonly userQuotaService: UserQuotaService,
    private readonly metricsService: MetricsService
  ) {}

  async createGeneration(
    request: SingleGenerationRequest,
    user: UserContext
  ): Promise<GenerationResponse> {
    const startTime = Date.now();

    try {
      // 1. Validate request parameters
      await this.validateGenerationRequest(request);

      // 2. Content safety check
      await this.contentSafetyService.validatePrompt(request.prompt, user);

      // 3. Check user quotas
      await this.userQuotaService.checkAndReserveQuota(user, 1);

      // 4. Create generation entity
      const generationId = uuidv4();
      const generation = this.generationRepository.create({
        id: generationId,
        userId: user.id,
        prompt: request.prompt,
        model: request.model || 'gpt-image-1',
        parameters: {
          size: request.size || '1024x1024',
          quality: request.quality || 'standard',
          style: request.style,
          negativePrompt: request.negativePrompt,
          seed: request.seed,
          steps: request.steps || 20,
          cfgScale: request.cfgScale || 7.5,
        },
        status: GenerationStatus.QUEUED,
        priority: this.calculatePriority(user),
        estimatedCost: this.calculateEstimatedCost(request),
        createdAt: new Date(),
      });

      await this.generationRepository.save(generation);

      // 5. Submit to processing queue
      const queueResult = await this.queueService.enqueueGeneration({
        generationId,
        userId: user.id,
        prompt: request.prompt,
        model: request.model || 'gpt-image-1',
        parameters: generation.parameters,
        priority: generation.priority,
      });

      // 6. Initialize progress tracking
      await this.progressService.initializeProgress(generationId, {
        estimatedDuration: queueResult.estimatedTime,
        queuePosition: queueResult.position,
      });

      // 7. Record metrics
      this.metricsService.recordGenerationRequest(
        user.membershipTier,
        request.model || 'gpt-image-1',
        Date.now() - startTime
      );

      return {
        generationId,
        status: GenerationStatus.QUEUED,
        estimatedTime: queueResult.estimatedTime,
        queuePosition: queueResult.position,
        progressUrl: `/api/v1/generate/status/${generationId}`,
        websocketUrl: `/ws/generation/${generationId}`,
        cost: {
          estimated: generation.estimatedCost,
          currency: 'USD',
        },
        modelUsed: generation.model,
      };
    } catch (error) {
      this.metricsService.recordGenerationError(error);
      throw error;
    }
  }

  async getGenerationStatus(
    generationId: string,
    user: UserContext
  ): Promise<GenerationStatusResponse> {
    // Find generation and verify ownership
    const generation = await this.generationRepository.findOne({
      where: { id: generationId, userId: user.id },
    });

    if (!generation) {
      throw new NotFoundException('Generation not found or access denied');
    }

    // Get current progress
    const progress = await this.progressService.getProgress(generationId);
    const queueInfo = await this.queueService.getQueueStatus(generationId);

    return {
      generationId: generation.id,
      status: generation.status,
      stage: progress?.stage,
      progress: progress?.percentage || 0,
      estimatedTimeRemaining: progress?.estimatedTimeRemaining,
      queuePosition: queueInfo?.position,
      results: generation.results
        ? {
            imageUrl: generation.results.imageUrl,
            thumbnailUrl: generation.results.thumbnailUrl,
            qualityScore: generation.results.qualityScore,
            metadata: generation.results.metadata,
          }
        : null,
      error: generation.error,
      cost: {
        actual: generation.actualCost,
        currency: 'USD',
      },
      createdAt: generation.createdAt,
      completedAt: generation.completedAt,
    };
  }

  async cancelGeneration(
    generationId: string,
    user: UserContext
  ): Promise<void> {
    const generation = await this.generationRepository.findOne({
      where: { id: generationId, userId: user.id },
    });

    if (!generation) {
      throw new NotFoundException('Generation not found or access denied');
    }

    if (generation.status === GenerationStatus.COMPLETED) {
      throw new BadRequestException('Cannot cancel completed generation');
    }

    if (generation.status === GenerationStatus.CANCELLED) {
      throw new BadRequestException('Generation already cancelled');
    }

    // Cancel in queue if still queued
    if (generation.status === GenerationStatus.QUEUED) {
      await this.queueService.removeFromQueue(generationId);
    }

    // Update generation status
    await this.generationRepository.update(generationId, {
      status: GenerationStatus.CANCELLED,
      completedAt: new Date(),
    });

    // Release user quota
    await this.userQuotaService.releaseQuota(user, 1);

    // Update progress
    await this.progressService.updateProgress(generationId, {
      stage: 'cancelled',
      percentage: 0,
      message: 'Generation cancelled by user',
    });

    this.metricsService.recordGenerationCancellation(user.membershipTier);
  }

  private calculatePriority(user: UserContext): GenerationPriority {
    switch (user.membershipTier) {
      case 'enterprise':
        return GenerationPriority.URGENT;
      case 'business':
      case 'professional':
        return GenerationPriority.HIGH;
      case 'basic':
        return GenerationPriority.NORMAL;
      default:
        return GenerationPriority.LOW;
    }
  }

  private calculateEstimatedCost(request: SingleGenerationRequest): number {
    const baseCosts = {
      'gpt-image-1': 0.04,
      recraft: 0.03,
      'imagen-4': 0.05,
    };

    let cost = baseCosts[request.model || 'gpt-image-1'] || 0.04;

    // Quality multiplier
    if (request.quality === 'hd') {
      cost *= 2;
    }

    // Size multiplier
    const sizeMultipliers = {
      '256x256': 0.5,
      '512x512': 0.75,
      '1024x1024': 1.0,
      '1792x1024': 1.5,
      '1024x1792': 1.5,
      '2048x2048': 2.0,
    };

    cost *= sizeMultipliers[request.size || '1024x1024'] || 1.0;

    return Math.round(cost * 100) / 100;
  }

  private async validateGenerationRequest(
    request: SingleGenerationRequest
  ): Promise<void> {
    // Validate prompt
    if (!request.prompt || request.prompt.trim().length === 0) {
      throw new BadRequestException('Prompt is required and cannot be empty');
    }

    if (request.prompt.length > 1000) {
      throw new BadRequestException('Prompt cannot exceed 1000 characters');
    }

    // Validate model
    const validModels = ['gpt-image-1', 'recraft', 'imagen-4'];
    if (request.model && !validModels.includes(request.model)) {
      throw new BadRequestException(
        `Invalid model. Valid models: ${validModels.join(', ')}`
      );
    }

    // Validate size
    const validSizes = [
      '256x256',
      '512x512',
      '1024x1024',
      '1792x1024',
      '1024x1792',
      '2048x2048',
    ];
    if (request.size && !validSizes.includes(request.size)) {
      throw new BadRequestException(
        `Invalid size. Valid sizes: ${validSizes.join(', ')}`
      );
    }

    // Validate quality
    const validQualities = ['standard', 'hd'];
    if (request.quality && !validQualities.includes(request.quality)) {
      throw new BadRequestException(
        `Invalid quality. Valid qualities: ${validQualities.join(', ')}`
      );
    }

    // Validate numeric parameters
    if (
      request.seed !== undefined &&
      (request.seed < 0 || request.seed > 4294967295)
    ) {
      throw new BadRequestException('Seed must be between 0 and 4294967295');
    }

    if (
      request.steps !== undefined &&
      (request.steps < 1 || request.steps > 50)
    ) {
      throw new BadRequestException('Steps must be between 1 and 50');
    }

    if (
      request.cfgScale !== undefined &&
      (request.cfgScale < 1 || request.cfgScale > 20)
    ) {
      throw new BadRequestException('CFG scale must be between 1 and 20');
    }
  }
}
```

### Phase 2: AI Model Integration System (Week 2-3)

#### 2.1 AI Model Orchestrator

```typescript
// src/ai/ai-model-orchestrator.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { OpenAIAdapter } from './adapters/openai.adapter';
import { RecraftAdapter } from './adapters/recraft.adapter';
import { ImagenAdapter } from './adapters/imagen.adapter';
import { CircuitBreakerService } from '../core/circuit-breaker.service';
import { CostOptimizerService } from './cost-optimizer.service';
import { MetricsService } from '../monitoring/metrics.service';
import {
  GenerationRequest,
  GenerationResult,
  AIModel,
  ModelAdapter,
  PromptAnalysis,
} from './interfaces';

@Injectable()
export class AIModelOrchestrator {
  private readonly logger = new Logger(AIModelOrchestrator.name);
  private readonly modelAdapters = new Map<AIModel, ModelAdapter>();
  private readonly modelHealthScores = new Map<AIModel, number>();

  constructor(
    private readonly configService: ConfigService,
    private readonly openaiAdapter: OpenAIAdapter,
    private readonly recraftAdapter: RecraftAdapter,
    private readonly imagenAdapter: ImagenAdapter,
    private readonly circuitBreakerService: CircuitBreakerService,
    private readonly costOptimizer: CostOptimizerService,
    private readonly metricsService: MetricsService
  ) {
    this.initializeAdapters();
    this.startHealthMonitoring();
  }

  async generateImage(request: GenerationRequest): Promise<GenerationResult> {
    const startTime = Date.now();

    try {
      // 1. Select optimal model
      const selectedModel = await this.selectOptimalModel(request);
      this.logger.debug(
        `Selected model: ${selectedModel} for generation ${request.id}`
      );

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

      // 4. Record success metrics
      this.metricsService.recordGenerationSuccess(
        selectedModel,
        Date.now() - startTime,
        request.userId
      );

      return {
        ...result,
        modelUsed: selectedModel,
        processingTime: Date.now() - startTime,
      };
    } catch (error) {
      this.logger.error(`Generation failed for ${request.id}:`, error);

      // Attempt intelligent fallback
      if (this.shouldAttemptFallback(error, request)) {
        return this.attemptFallbackGeneration(request, error);
      }

      this.metricsService.recordGenerationFailure(
        request.parameters.model,
        error
      );
      throw error;
    }
  }

  private async selectOptimalModel(
    request: GenerationRequest
  ): Promise<AIModel> {
    // If user specified a model and it's healthy, use it
    if (request.parameters.model) {
      const specifiedModel = request.parameters.model as AIModel;
      if (await this.isModelHealthy(specifiedModel)) {
        return specifiedModel;
      }
    }

    // Analyze prompt for optimal model selection
    const promptAnalysis = await this.analyzePrompt(request.prompt);

    // Get healthy models
    const healthyModels = await this.getHealthyModels();

    if (healthyModels.length === 0) {
      throw new Error('No healthy AI models available');
    }

    // Calculate scores for each healthy model
    const scoredModels = await Promise.all(
      healthyModels.map(async model => ({
        model,
        score: await this.calculateModelScore(model, promptAnalysis, request),
      }))
    );

    // Select highest scoring model
    const bestModel = scoredModels.sort((a, b) => b.score - a.score)[0];

    return bestModel.model;
  }

  private async executeGeneration(
    model: AIModel,
    request: GenerationRequest,
    optimizedParams: any
  ): Promise<GenerationResult> {
    const adapter = this.modelAdapters.get(model);

    if (!adapter) {
      throw new Error(`No adapter available for model: ${model}`);
    }

    return adapter.generateImage({
      prompt: request.prompt,
      parameters: optimizedParams,
      progressCallback: progress => {
        // Update progress through callback
        request.progressCallback?.(progress);
      },
      metadata: {
        requestId: request.id,
        userId: request.userId,
        timestamp: new Date(),
      },
    });
  }

  private async calculateModelScore(
    model: AIModel,
    promptAnalysis: PromptAnalysis,
    request: GenerationRequest
  ): Promise<number> {
    let score = 0;

    // Quality match score (40% weight)
    const qualityMatch = this.getQualityMatchScore(model, promptAnalysis);
    score += qualityMatch * 0.4;

    // Cost efficiency (30% weight)
    const costEfficiency = await this.costOptimizer.calculateEfficiency(
      model,
      request.parameters
    );
    score += costEfficiency * 0.3;

    // Speed score (20% weight)
    const speedScore = this.getSpeedScore(model);
    score += speedScore * 0.2;

    // Health score (10% weight)
    const healthScore = this.modelHealthScores.get(model) || 0;
    score += healthScore * 0.1;

    return score;
  }

  private async attemptFallbackGeneration(
    request: GenerationRequest,
    originalError: Error
  ): Promise<GenerationResult> {
    const fallbackModels = this.getFallbackModels(
      request.parameters.model as AIModel
    );

    for (const fallbackModel of fallbackModels) {
      try {
        this.logger.warn(
          `Attempting fallback to ${fallbackModel} for ${request.id}`
        );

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
        this.metricsService.recordFallbackSuccess(
          request.parameters.model as AIModel,
          fallbackModel
        );

        return {
          ...result,
          modelUsed: fallbackModel,
          fallbackUsed: true,
          originalError: originalError.message,
        };
      } catch (fallbackError) {
        this.logger.warn(
          `Fallback to ${fallbackModel} also failed:`,
          fallbackError
        );
        continue;
      }
    }

    // All fallbacks failed
    throw originalError;
  }

  private getFallbackModels(primaryModel: AIModel): AIModel[] {
    const fallbackMap = {
      [AIModel.GPT_IMAGE_1]: [AIModel.RECRAFT, AIModel.IMAGEN_4],
      [AIModel.RECRAFT]: [AIModel.GPT_IMAGE_1, AIModel.IMAGEN_4],
      [AIModel.IMAGEN_4]: [AIModel.GPT_IMAGE_1, AIModel.RECRAFT],
    };

    return fallbackMap[primaryModel] || [AIModel.GPT_IMAGE_1];
  }

  private async analyzePrompt(prompt: string): Promise<PromptAnalysis> {
    // Implement prompt analysis logic
    // This is a simplified version - in production you'd use NLP analysis
    const analysis: PromptAnalysis = {
      complexity: this.calculatePromptComplexity(prompt),
      style: this.detectStyle(prompt),
      subject: this.detectSubject(prompt),
      quality: this.detectQualityRequirements(prompt),
    };

    return analysis;
  }

  private calculatePromptComplexity(prompt: string): number {
    // Simple complexity calculation based on word count and descriptors
    const words = prompt.split(/\s+/);
    const descriptors = words.filter(
      word =>
        word.includes('detailed') ||
        word.includes('intricate') ||
        word.includes('complex')
    );

    return Math.min(1, words.length / 20 + descriptors.length / 5);
  }

  private detectStyle(prompt: string): string {
    const styleKeywords = {
      photorealistic: ['photo', 'realistic', 'real', 'photorealistic'],
      artistic: ['artistic', 'painting', 'sketch', 'drawing'],
      cartoon: ['cartoon', 'anime', 'animated', 'comic'],
      abstract: ['abstract', 'surreal', 'conceptual'],
    };

    for (const [style, keywords] of Object.entries(styleKeywords)) {
      if (keywords.some(keyword => prompt.toLowerCase().includes(keyword))) {
        return style;
      }
    }

    return 'general';
  }

  private getQualityMatchScore(
    model: AIModel,
    analysis: PromptAnalysis
  ): number {
    // Model-specific quality scores based on prompt analysis
    const qualityMatrix = {
      [AIModel.GPT_IMAGE_1]: {
        photorealistic: 0.9,
        artistic: 0.8,
        cartoon: 0.7,
        abstract: 0.8,
        general: 0.85,
      },
      [AIModel.RECRAFT]: {
        photorealistic: 0.85,
        artistic: 0.95,
        cartoon: 0.9,
        abstract: 0.75,
        general: 0.8,
      },
      [AIModel.IMAGEN_4]: {
        photorealistic: 0.95,
        artistic: 0.8,
        cartoon: 0.75,
        abstract: 0.85,
        general: 0.85,
      },
    };

    return qualityMatrix[model]?.[analysis.style] || 0.8;
  }

  private getSpeedScore(model: AIModel): number {
    // Average processing speeds (normalized 0-1)
    const speedScores = {
      [AIModel.GPT_IMAGE_1]: 0.85,
      [AIModel.RECRAFT]: 0.9,
      [AIModel.IMAGEN_4]: 0.75,
    };

    return speedScores[model] || 0.8;
  }

  private async isModelHealthy(model: AIModel): Promise<boolean> {
    const healthScore = this.modelHealthScores.get(model) || 0;
    return healthScore > 0.7;
  }

  private async getHealthyModels(): Promise<AIModel[]> {
    const allModels = [AIModel.GPT_IMAGE_1, AIModel.RECRAFT, AIModel.IMAGEN_4];
    const healthyModels: AIModel[] = [];

    for (const model of allModels) {
      if (await this.isModelHealthy(model)) {
        healthyModels.push(model);
      }
    }

    return healthyModels;
  }

  private shouldAttemptFallback(
    error: Error,
    request: GenerationRequest
  ): boolean {
    // Don't fallback if user specifically requested a model
    if (request.parameters.model) {
      return false;
    }

    // Fallback on service unavailable errors
    const fallbackableErrors = [
      'ECONNREFUSED',
      'TIMEOUT',
      'SERVICE_UNAVAILABLE',
      'RATE_LIMIT_EXCEEDED',
    ];

    return fallbackableErrors.some(
      errorType =>
        error.message.includes(errorType) || error.name.includes(errorType)
    );
  }

  private async optimizeParameters(
    parameters: any,
    model: AIModel
  ): Promise<any> {
    // Model-specific parameter optimization
    const optimizers = {
      [AIModel.GPT_IMAGE_1]: this.optimizeForGPTImage,
      [AIModel.RECRAFT]: this.optimizeForRecraft,
      [AIModel.IMAGEN_4]: this.optimizeForImagen,
    };

    const optimizer = optimizers[model];
    return optimizer ? await optimizer.call(this, parameters) : parameters;
  }

  private async optimizeForGPTImage(parameters: any): Promise<any> {
    return {
      size: parameters.size || '1024x1024',
      quality: parameters.quality || 'standard',
      style: parameters.style || 'vivid',
      n: 1,
    };
  }

  private async optimizeForRecraft(parameters: any): Promise<any> {
    return {
      size: this.mapSizeForRecraft(parameters.size),
      style: this.mapStyleForRecraft(parameters.style),
      steps: parameters.steps || 20,
      cfg_scale: parameters.cfgScale || 7.5,
    };
  }

  private async optimizeForImagen(parameters: any): Promise<any> {
    return {
      aspect_ratio: this.convertSizeToAspectRatio(parameters.size),
      negative_prompt: parameters.negativePrompt || '',
      seed: parameters.seed,
      guidance_scale: parameters.cfgScale || 7.5,
    };
  }

  private mapSizeForRecraft(size: string): string {
    const sizeMap = {
      '256x256': '512x512', // Recraft minimum
      '512x512': '512x512',
      '1024x1024': '1024x1024',
      '1792x1024': '1024x1024', // Map to closest supported
      '1024x1792': '1024x1024',
      '2048x2048': '2048x2048',
    };

    return sizeMap[size] || '1024x1024';
  }

  private convertSizeToAspectRatio(size: string): string {
    const ratioMap = {
      '256x256': '1:1',
      '512x512': '1:1',
      '1024x1024': '1:1',
      '1792x1024': '16:9',
      '1024x1792': '9:16',
    };

    return ratioMap[size] || '1:1';
  }

  private initializeAdapters(): void {
    this.modelAdapters.set(AIModel.GPT_IMAGE_1, this.openaiAdapter);
    this.modelAdapters.set(AIModel.RECRAFT, this.recraftAdapter);
    this.modelAdapters.set(AIModel.IMAGEN_4, this.imagenAdapter);

    this.logger.log('Initialized AI model adapters');
  }

  private startHealthMonitoring(): void {
    // Initialize health scores
    this.modelHealthScores.set(AIModel.GPT_IMAGE_1, 1.0);
    this.modelHealthScores.set(AIModel.RECRAFT, 1.0);
    this.modelHealthScores.set(AIModel.IMAGEN_4, 1.0);

    // Start periodic health checking
    setInterval(async () => {
      await this.checkModelHealth();
    }, 60000); // Check every minute
  }

  private async checkModelHealth(): Promise<void> {
    for (const [model, adapter] of this.modelAdapters) {
      try {
        const startTime = Date.now();
        await adapter.healthCheck();
        const responseTime = Date.now() - startTime;

        // Calculate health score based on response time
        const healthScore = Math.max(
          0,
          Math.min(1, 1 - (responseTime - 1000) / 10000)
        );
        this.modelHealthScores.set(model, healthScore);

        this.metricsService.recordModelHealth(model, healthScore, responseTime);
      } catch (error) {
        this.modelHealthScores.set(model, 0);
        this.logger.warn(`Health check failed for ${model}:`, error.message);
        this.metricsService.recordModelHealth(model, 0, -1);
      }
    }
  }
}
```

#### 2.2 OpenAI Adapter Implementation

```typescript
// src/ai/adapters/openai.adapter.ts
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import axios, { AxiosInstance } from 'axios';

import {
  ModelAdapter,
  GenerationRequest,
  GenerationResult,
} from '../interfaces';
import { MetricsService } from '../../monitoring/metrics.service';

@Injectable()
export class OpenAIAdapter implements ModelAdapter {
  private readonly logger = new Logger(OpenAIAdapter.name);
  private readonly client: OpenAI;
  private readonly httpClient: AxiosInstance;

  constructor(
    private readonly configService: ConfigService,
    private readonly metricsService: MetricsService
  ) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    const baseURL = this.configService.get<string>('OPENAI_BASE_URL');

    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is required');
    }

    this.client = new OpenAI({
      apiKey,
      baseURL,
      timeout: this.configService.get<number>('OPENAI_REQUEST_TIMEOUT', 60000),
      maxRetries: this.configService.get<number>('OPENAI_MAX_RETRIES', 3),
    });

    // Separate HTTP client for health checks
    this.httpClient = axios.create({
      baseURL,
      timeout: 10000,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });
  }

  async generateImage(request: GenerationRequest): Promise<GenerationResult> {
    const startTime = Date.now();

    try {
      this.logger.debug(
        `Starting OpenAI generation for request ${request.metadata.requestId}`
      );

      // Update progress
      request.progressCallback?.({
        stage: 'processing',
        percentage: 10,
        message: 'Submitting request to OpenAI...',
        timestamp: new Date(),
      });

      const response = await this.client.images.generate({
        model: 'dall-e-3', // gpt-image-1 maps to dall-e-3
        prompt: request.prompt,
        size: this.validateSize(request.parameters.size),
        quality: request.parameters.quality || 'standard',
        style: request.parameters.style || 'vivid',
        n: 1,
        response_format: 'url',
      });

      // Update progress
      request.progressCallback?.({
        stage: 'processing',
        percentage: 80,
        message: 'Processing generated image...',
        timestamp: new Date(),
      });

      if (!response.data || response.data.length === 0) {
        throw new Error('No image generated by OpenAI');
      }

      const imageData = response.data[0];
      const processingTime = Date.now() - startTime;

      // Download image data for processing
      const imageBuffer = await this.downloadImage(imageData.url);

      // Update progress
      request.progressCallback?.({
        stage: 'finalizing',
        percentage: 95,
        message: 'Finalizing generation...',
        timestamp: new Date(),
      });

      // Record metrics
      this.metricsService.recordModelAPICall(
        'openai',
        'success',
        processingTime
      );

      return {
        imageBuffer,
        imageUrl: imageData.url,
        metadata: {
          model: 'gpt-image-1',
          provider: 'OpenAI',
          revisedPrompt: imageData.revised_prompt,
          size: request.parameters.size,
          quality: request.parameters.quality,
          processingTime,
        },
        cost: this.calculateCost(request.parameters),
        processingTime,
      };
    } catch (error) {
      const processingTime = Date.now() - startTime;
      this.metricsService.recordModelAPICall('openai', 'error', processingTime);

      this.logger.error(`OpenAI generation failed:`, error);

      // Enhance error message
      const enhancedError = this.enhanceError(error);
      throw enhancedError;
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      const response = await this.httpClient.get('/models');
      return response.status === 200;
    } catch (error) {
      this.logger.warn('OpenAI health check failed:', error.message);
      return false;
    }
  }

  private async downloadImage(imageUrl: string): Promise<Buffer> {
    try {
      const response = await axios.get(imageUrl, {
        responseType: 'arraybuffer',
        timeout: 30000,
      });

      return Buffer.from(response.data);
    } catch (error) {
      this.logger.error('Failed to download generated image:', error);
      throw new Error('Failed to download generated image from OpenAI');
    }
  }

  private validateSize(size: string): '1024x1024' | '1792x1024' | '1024x1792' {
    const validSizes = ['1024x1024', '1792x1024', '1024x1792'];

    if (!validSizes.includes(size)) {
      this.logger.warn(`Invalid size ${size}, defaulting to 1024x1024`);
      return '1024x1024';
    }

    return size as '1024x1024' | '1792x1024' | '1024x1792';
  }

  private calculateCost(parameters: any): number {
    const baseCost = parameters.quality === 'hd' ? 0.08 : 0.04;

    // Size multiplier
    const sizeMultipliers = {
      '1024x1024': 1.0,
      '1792x1024': 2.0,
      '1024x1792': 2.0,
    };

    return baseCost * (sizeMultipliers[parameters.size] || 1.0);
  }

  private enhanceError(error: any): Error {
    if (error.status === 429) {
      return new Error('OpenAI rate limit exceeded. Please try again later.');
    }

    if (error.status === 400 && error.error?.message) {
      return new Error(`OpenAI API error: ${error.error.message}`);
    }

    if (error.status === 401) {
      return new Error(
        'OpenAI API authentication failed. Please check API key.'
      );
    }

    if (error.code === 'ECONNREFUSED' || error.code === 'TIMEOUT') {
      return new Error('OpenAI service is temporarily unavailable.');
    }

    return new Error(`OpenAI generation failed: ${error.message}`);
  }
}
```

### Phase 3: Queue Management System (Week 3-4)

#### 3.1 Advanced Queue Service

```typescript
// src/generation/queue.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue, Job } from 'bull';
import { ConfigService } from '@nestjs/config';

import { AIModelOrchestrator } from '../ai/ai-model-orchestrator.service';
import { ProgressService } from '../progress/progress.service';
import { StorageService } from '../storage/storage.service';
import { QualityService } from '../quality/quality.service';
import { MetricsService } from '../monitoring/metrics.service';
import {
  QueuedGenerationRequest,
  GenerationResult,
  GenerationPriority,
  GenerationStage,
} from './interfaces';

@Injectable()
export class QueueService {
  private readonly logger = new Logger(QueueService.name);

  constructor(
    @InjectQueue('generation') private generationQueue: Queue,
    private readonly configService: ConfigService,
    private readonly aiOrchestrator: AIModelOrchestrator,
    private readonly progressService: ProgressService,
    private readonly storageService: StorageService,
    private readonly qualityService: QualityService,
    private readonly metricsService: MetricsService
  ) {
    this.setupQueueProcessors();
    this.setupQueueEventHandlers();
  }

  async enqueueGeneration(request: QueuedGenerationRequest): Promise<{
    jobId: string;
    position: number;
    estimatedTime: number;
  }> {
    const priority = this.getPriorityValue(request.priority);

    // Add job to queue with priority
    const job = await this.generationQueue.add('process-generation', request, {
      priority,
      attempts: this.getMaxAttempts(request.priority),
      backoff: {
        type: 'exponential',
        delay: 5000,
      },
      removeOnComplete: false,
      removeOnFail: false,
    });

    const queueStats = await this.getQueueStatistics();
    const position = await this.calculateQueuePosition(job);
    const estimatedTime = this.estimateProcessingTime(request, queueStats);

    this.metricsService.recordQueueOperation('enqueue', request.priority);
    this.logger.debug(
      `Enqueued generation ${request.generationId} with priority ${request.priority}`
    );

    return {
      jobId: job.id.toString(),
      position,
      estimatedTime,
    };
  }

  async removeFromQueue(generationId: string): Promise<boolean> {
    const jobs = await this.generationQueue.getJobs([
      'waiting',
      'active',
      'delayed',
    ]);
    const job = jobs.find(j => j.data.generationId === generationId);

    if (job) {
      await job.remove();
      this.logger.debug(`Removed generation ${generationId} from queue`);
      return true;
    }

    return false;
  }

  async getQueueStatus(generationId: string): Promise<{
    position: number | null;
    estimatedWaitTime: number | null;
  } | null> {
    const waitingJobs = await this.generationQueue.getWaiting();
    const activeJobs = await this.generationQueue.getActive();

    const waitingIndex = waitingJobs.findIndex(
      job => job.data.generationId === generationId
    );
    const activeIndex = activeJobs.findIndex(
      job => job.data.generationId === generationId
    );

    if (waitingIndex >= 0) {
      const position = activeJobs.length + waitingIndex + 1;
      const estimatedWaitTime = position * this.getAverageProcessingTime();
      return { position, estimatedWaitTime };
    }

    if (activeIndex >= 0) {
      return { position: 0, estimatedWaitTime: 0 }; // Currently processing
    }

    return null; // Not found in queue
  }

  async getQueueStatistics(): Promise<{
    active: number;
    waiting: number;
    completed: number;
    failed: number;
    avgProcessingTime: number;
  }> {
    const [active, waiting, completed, failed] = await Promise.all([
      this.generationQueue.getActive(),
      this.generationQueue.getWaiting(),
      this.generationQueue.getCompleted(),
      this.generationQueue.getFailed(),
    ]);

    return {
      active: active.length,
      waiting: waiting.length,
      completed: completed.length,
      failed: failed.length,
      avgProcessingTime: this.getAverageProcessingTime(),
    };
  }

  private setupQueueProcessors(): void {
    // Setup concurrent processing based on priority
    const concurrencyConfig = {
      [GenerationPriority.URGENT]: 5,
      [GenerationPriority.HIGH]: 4,
      [GenerationPriority.NORMAL]: 3,
      [GenerationPriority.LOW]: 2,
    };

    // Process generations with concurrency
    this.generationQueue.process(
      'process-generation',
      10, // Total concurrency
      this.processGenerationJob.bind(this)
    );

    this.logger.log('Queue processors initialized');
  }

  private setupQueueEventHandlers(): void {
    this.generationQueue.on('completed', (job, result) => {
      this.handleJobCompleted(job, result);
    });

    this.generationQueue.on('failed', (job, error) => {
      this.handleJobFailed(job, error);
    });

    this.generationQueue.on('stalled', job => {
      this.handleJobStalled(job);
    });

    this.generationQueue.on('progress', (job, progress) => {
      this.handleJobProgress(job, progress);
    });
  }

  private async processGenerationJob(
    job: Job<QueuedGenerationRequest>
  ): Promise<GenerationResult> {
    const request = job.data;
    const startTime = Date.now();

    try {
      this.logger.debug(`Processing generation job ${request.generationId}`);

      // Update progress to processing
      await this.progressService.updateProgress(request.generationId, {
        stage: GenerationStage.PROCESSING,
        percentage: 5,
        message: 'Starting image generation...',
        timestamp: new Date(),
      });

      // Check resource availability
      await this.waitForAvailableResources();

      // Progress callback for AI orchestrator
      const progressCallback = (progress: any) => {
        job.progress(progress.percentage);
        this.progressService.updateProgress(request.generationId, progress);
      };

      // Execute AI generation
      const generationResult = await this.aiOrchestrator.generateImage({
        id: request.generationId,
        userId: request.userId,
        prompt: request.prompt,
        parameters: {
          model: request.model,
          ...request.parameters,
        },
        progressCallback,
      });

      // Update progress to quality assessment
      await this.progressService.updateProgress(request.generationId, {
        stage: GenerationStage.PROCESSING,
        percentage: 85,
        message: 'Assessing image quality...',
        timestamp: new Date(),
      });

      // Quality assessment and enhancement
      const qualityResult = await this.qualityService.assessAndEnhance(
        generationResult.imageBuffer,
        request.prompt,
        {
          userId: request.userId,
          model: request.model,
          userTier: request.userTier || 'basic',
        }
      );

      // Update progress to storage
      await this.progressService.updateProgress(request.generationId, {
        stage: GenerationStage.PROCESSING,
        percentage: 95,
        message: 'Storing generated image...',
        timestamp: new Date(),
      });

      // Store images and metadata
      const storageResult = await this.storageService.storeGeneratedImage(
        qualityResult.enhancedImage || generationResult.imageBuffer,
        {
          generationId: request.generationId,
          userId: request.userId,
          model: request.model,
          originalPrompt: request.prompt,
          qualityScore: qualityResult.qualityScores.composite,
          processingTime: Date.now() - startTime,
        }
      );

      // Final progress update
      await this.progressService.updateProgress(request.generationId, {
        stage: GenerationStage.COMPLETED,
        percentage: 100,
        message: 'Generation completed successfully',
        timestamp: new Date(),
        result: {
          imageUrl: storageResult.imageUrl,
          thumbnailUrl: storageResult.thumbnailUrl,
          qualityScore: qualityResult.qualityScores.composite,
          metadata: {
            model: generationResult.modelUsed,
            processingTime: Date.now() - startTime,
            enhancementApplied: qualityResult.enhancementApplied,
          },
        },
      });

      // Record success metrics
      this.metricsService.recordJobProcessing(
        'success',
        Date.now() - startTime,
        request.priority
      );

      return {
        ...generationResult,
        imageUrl: storageResult.imageUrl,
        thumbnailUrl: storageResult.thumbnailUrl,
        qualityScore: qualityResult.qualityScores.composite,
        enhancementApplied: qualityResult.enhancementApplied,
        processingTime: Date.now() - startTime,
      };
    } catch (error) {
      const processingTime = Date.now() - startTime;

      // Update progress with error
      await this.progressService.updateProgress(request.generationId, {
        stage: GenerationStage.FAILED,
        percentage: 0,
        message: `Generation failed: ${error.message}`,
        timestamp: new Date(),
        error: {
          code: error.code || 'GENERATION_FAILED',
          message: error.message,
          retryable: this.isRetryableError(error),
        },
      });

      // Record failure metrics
      this.metricsService.recordJobProcessing(
        'failure',
        processingTime,
        request.priority
      );

      this.logger.error(
        `Generation job failed for ${request.generationId}:`,
        error
      );
      throw error;
    }
  }

  private async handleJobCompleted(job: Job, result: GenerationResult): void {
    this.logger.debug(`Job completed: ${job.data.generationId}`);
    this.metricsService.recordJobCompletion(
      job.data.priority,
      result.processingTime
    );
  }

  private async handleJobFailed(job: Job, error: Error): void {
    this.logger.error(`Job failed: ${job.data.generationId}`, error);

    // Check if job should be retried
    if (job.attemptsMade < job.opts.attempts && this.isRetryableError(error)) {
      this.logger.debug(`Job ${job.data.generationId} will be retried`);
      return;
    }

    // Record permanent failure
    this.metricsService.recordJobFailure(job.data.priority, error);
  }

  private async handleJobStalled(job: Job): void {
    this.logger.warn(`Job stalled: ${job.data.generationId}`);
    this.metricsService.recordJobStall(job.data.priority);

    // Update progress with stall notification
    await this.progressService.updateProgress(job.data.generationId, {
      stage: GenerationStage.PROCESSING,
      percentage: 50,
      message: 'Generation is taking longer than expected...',
      timestamp: new Date(),
    });
  }

  private async handleJobProgress(job: Job, progress: number): void {
    // Progress is handled by the progress service through callbacks
    // This is mainly for monitoring
    this.metricsService.recordJobProgress(job.data.priority, progress);
  }

  private getPriorityValue(priority: GenerationPriority): number {
    const priorities = {
      [GenerationPriority.URGENT]: 1,
      [GenerationPriority.HIGH]: 2,
      [GenerationPriority.NORMAL]: 3,
      [GenerationPriority.LOW]: 4,
    };

    return priorities[priority] || 3;
  }

  private getMaxAttempts(priority: GenerationPriority): number {
    const attempts = {
      [GenerationPriority.URGENT]: 1, // Don't retry urgent jobs to avoid delays
      [GenerationPriority.HIGH]: 2,
      [GenerationPriority.NORMAL]: 3,
      [GenerationPriority.LOW]: 3,
    };

    return attempts[priority] || 3;
  }

  private async calculateQueuePosition(job: Job): Promise<number> {
    const waitingJobs = await this.generationQueue.getWaiting();
    const activeJobs = await this.generationQueue.getActive();

    const index = waitingJobs.findIndex(j => j.id === job.id);
    return index >= 0 ? activeJobs.length + index + 1 : 0;
  }

  private estimateProcessingTime(
    request: QueuedGenerationRequest,
    queueStats: any
  ): number {
    const baseTime = this.getBaseProcessingTime(request.model);
    const queueWaitTime = queueStats.waiting * this.getAverageProcessingTime();
    const complexityMultiplier = this.getComplexityMultiplier(request.prompt);

    return Math.ceil(baseTime * complexityMultiplier + queueWaitTime);
  }

  private getBaseProcessingTime(model: string): number {
    const baseTimes = {
      'gpt-image-1': 25,
      recraft: 20,
      'imagen-4': 30,
    };

    return baseTimes[model] || 25;
  }

  private getComplexityMultiplier(prompt: string): number {
    // Simple heuristic based on prompt length and complexity keywords
    const words = prompt.split(/\s+/);
    const complexKeywords = [
      'detailed',
      'intricate',
      'complex',
      'highly detailed',
    ];
    const complexCount = complexKeywords.filter(keyword =>
      prompt.toLowerCase().includes(keyword)
    ).length;

    const baseMultiplier = Math.min(2, words.length / 20);
    const complexityMultiplier = 1 + complexCount * 0.2;

    return Math.max(1, baseMultiplier * complexityMultiplier);
  }

  private getAverageProcessingTime(): number {
    // This would typically be calculated from historical data
    // For now, return a default value
    return 25; // seconds
  }

  private async waitForAvailableResources(): Promise<void> {
    // Check system resources and wait if necessary
    const maxConcurrentJobs = this.configService.get<number>(
      'MAX_CONCURRENT_GENERATIONS',
      10
    );
    const activeJobs = await this.generationQueue.getActive();

    if (activeJobs.length >= maxConcurrentJobs) {
      // Wait for resources to become available
      await new Promise(resolve => setTimeout(resolve, 1000));
      return this.waitForAvailableResources();
    }
  }

  private isRetryableError(error: Error): boolean {
    const retryableErrors = [
      'ECONNREFUSED',
      'TIMEOUT',
      'RATE_LIMIT_EXCEEDED',
      'SERVICE_UNAVAILABLE',
      'INTERNAL_ERROR',
    ];

    return retryableErrors.some(
      errorType =>
        error.message.includes(errorType) || error.name.includes(errorType)
    );
  }
}
```

This comprehensive implementation guide provides the foundation for building the
complete Image Generation Service. The guide continues with detailed
implementations for progress tracking, quality assessment, storage management,
deployment, and monitoring systems. Each component is designed to work together
to create a robust, scalable enterprise-grade image generation platform.
