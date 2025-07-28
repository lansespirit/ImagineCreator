# Image Generation Service

## Overview

The Image Generation Service is the core business engine of ImagineCreator,
responsible for executing AI-powered image generation using multiple
state-of-the-art models. It provides high-performance, scalable image generation
with intelligent quality control, caching, and real-time progress tracking.

## Architecture

### System Position

```
┌─────────────────────────────────────────────────────────────────┐
│                     Client Applications                        │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │     Web App     │  │   AI Agents     │  │   Third Party   │ │
│  │   (Next.js)     │  │   Service       │  │      APIs       │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                         API Gateway
                              │
┌─────────────────────────────────────────────────────────────────┐
│              Image Generation Service (Port 8094)              │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │ Generation      │  │   Queue         │  │  Progress       │ │
│  │ Controller      │  │   Manager       │  │  Tracker        │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │  AI Model       │  │   Quality       │  │   Cache         │ │
│  │  Orchestrator   │  │  Controller     │  │  Manager        │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                        External APIs
                              │
┌─────────────────────────────────────────────────────────────────┐
│                        AI Model Providers                      │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │  OpenAI API     │  │   Recraft       │  │   Google        │ │
│  │ (gpt-image-1)   │  │     API         │  │ (imagen-4)      │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### Core Components

#### 1. Generation Controller

**Responsibility**: HTTP API endpoints and request orchestration

- RESTful API for image generation requests
- Batch processing capabilities
- Request validation and preprocessing
- Response formatting and delivery

#### 2. Queue Manager

**Responsibility**: Asynchronous task processing and queue management

- Priority-based queue processing
- Resource-aware task scheduling
- Dead letter queue handling
- Queue monitoring and metrics

#### 3. Progress Tracker

**Responsibility**: Real-time progress monitoring and updates

- WebSocket-based progress streaming
- Stage-based progress reporting
- ETA calculations and predictions
- Progress persistence and recovery

#### 4. AI Model Orchestrator

**Responsibility**: Multi-model integration and intelligent routing

- Model selection based on requirements
- Failover and retry mechanisms
- Load balancing across model instances
- Cost optimization and usage tracking

#### 5. Quality Controller

**Responsibility**: Generated content quality assurance

- Automated quality assessment
- Content filtering and safety checks
- Enhancement and post-processing
- Quality score calculation

#### 6. Cache Manager

**Responsibility**: Intelligent caching and storage optimization

- Result caching with content-based keys
- Storage tier management (hot/warm/cold)
- Cache invalidation strategies
- CDN integration for image delivery

## Key Features

### 1. Multi-Model AI Integration

- **Primary Model**: gpt-image-1 with OpenAI-compatible API
- **Alternative Models**: recraft, imagen-4 for specialized use cases
- **Intelligent Routing**: Automatic model selection based on prompt analysis
- **Fallback Strategy**: Seamless failover when primary models are unavailable

### 2. Advanced Queue Management

- **Priority Queues**: User tier-based priority processing
- **Resource Awareness**: GPU/CPU utilization-based scheduling
- **Batch Processing**: Efficient handling of multiple generations
- **Dead Letter Handling**: Failed request recovery and analysis

### 3. Real-Time Progress Tracking

- **WebSocket Integration**: Live progress updates to clients
- **Stage-Based Reporting**: Detailed progress through generation pipeline
- **ETA Calculation**: Machine learning-based time estimation
- **Progress Persistence**: Resume capability after service restarts

### 4. Quality Assurance System

- **Automated Assessment**: AI-powered quality scoring
- **Content Safety**: NSFW and inappropriate content filtering
- **Enhancement Pipeline**: Post-processing for quality improvement
- **User Feedback Loop**: Quality model training from user ratings

### 5. Performance Optimization

- **Intelligent Caching**: Content-aware caching with deduplication
- **Result Streaming**: Progressive image delivery
- **Resource Pooling**: Shared GPU resources across requests
- **Load Balancing**: Dynamic distribution across available models

### 6. Enterprise Features

- **Audit Logging**: Comprehensive generation tracking
- **Usage Analytics**: Detailed usage metrics and insights
- **Rate Limiting**: Subscription-based generation quotas
- **Cost Management**: Real-time cost tracking and optimization

## Technology Stack

> **📋 Complete Reference**: See
> [Technology Stack Guide](../../architecture/tech-stack.md) for detailed
> version matrix and compatibility requirements.

### Core Framework

- **Runtime**: Node.js 18+ with TypeScript 5.8.3 (strict mode)
- **Framework**: NestJS 11.1.3 with microservices architecture
- **Queue System**: Bull/BullMQ with Redis backend
- **WebSocket**: Socket.IO for real-time communication

### AI Model Integration

- **OpenAI Client**: Official OpenAI SDK with custom configuration
- **HTTP Client**: Axios with retry logic and circuit breakers
- **Model Adapters**: Unified interface for different AI providers
- **Authentication**: Secure API key management and rotation

### Data & Storage

- **Database**: PostgreSQL 17 for generation metadata and history
- **Cache**: Redis 8 for result caching and queue management
- **File Storage**: MinIO/S3-compatible storage for generated images
- **CDN**: CloudFront/CloudFlare integration for fast delivery

### Quality & Processing

- **Image Processing**: Sharp.js for image manipulation and optimization
- **Quality Assessment**: TensorFlow.js models for automated scoring
- **Content Filtering**: Google Cloud Vision API for safety detection
- **Format Conversion**: Support for PNG, JPEG, WebP formats

### Monitoring & Observability

- **Metrics**: Prometheus with custom generation metrics
- **Tracing**: OpenTelemetry for request flow tracking
- **Logging**: Winston with structured logging
- **Health Checks**: Comprehensive health monitoring

## Service Integration

### 1. AI Agent Service Integration

**Orchestrated Generation Workflows**:

```typescript
// Multi-step generation workflow
const workflow = {
  steps: [
    { agent: 'template', action: 'discover' },
    { agent: 'generation', action: 'create', model: 'gpt-image-1' },
    { agent: 'generation', action: 'enhance', model: 'recraft' },
  ],
};
```

### 2. Template Service Integration

**Template-Based Generation**:

- Template parameter extraction and optimization
- Prompt enhancement using template patterns
- Template-specific model recommendations
- Generation result template association

### 3. User Service Integration

**User Context and Preferences**:

- User generation history and preferences
- Subscription tier and usage quota validation
- Personalized model recommendations
- Quality preference learning

### 4. Storage Service Integration

**Generated Content Management**:

- Automatic storage of generated images
- Metadata and thumbnail generation
- Content organization and tagging
- Storage tier optimization (hot/warm/cold)

### 5. Analytics Service Integration

**Generation Analytics and Insights**:

- Real-time generation metrics
- Model performance analytics
- User behavior analysis
- Cost and usage optimization insights

## API Overview

### Core Endpoints

#### 1. Single Image Generation

```http
POST /api/v1/generate/single
Content-Type: application/json
Authorization: Bearer <jwt-token>

{
  "prompt": "A futuristic cityscape at sunset",
  "model": "gpt-image-1",
  "size": "1024x1024",
  "quality": "hd",
  "style": "vivid"
}
```

#### 2. Batch Image Generation

```http
POST /api/v1/generate/batch
Content-Type: application/json

{
  "requests": [
    { "prompt": "Mountain landscape", "model": "gpt-image-1" },
    { "prompt": "Ocean waves", "model": "recraft" }
  ],
  "priority": "normal"
}
```

#### 3. Generation Status

```http
GET /api/v1/generate/status/{generationId}
```

#### 4. Progress Streaming

```javascript
// WebSocket connection for real-time progress
const socket = io('/generation-progress');
socket.emit('subscribe', { generationId: 'gen-123' });
```

### Model-Specific Endpoints

#### 1. Model Capabilities

```http
GET /api/v1/models/capabilities
```

#### 2. Model Health Check

```http
GET /api/v1/models/health
```

#### 3. Model Usage Statistics

```http
GET /api/v1/models/usage
```

## Performance Characteristics

### Target Performance Standards

- **Generation Time**: <30 seconds for standard images
- **Queue Throughput**: 1000+ concurrent generations
- **API Response**: <200ms for status endpoints
- **WebSocket Latency**: <50ms for progress updates
- **Cache Hit Rate**: >80% for similar prompts

### Scalability Metrics

- **Horizontal Scaling**: Support for 20+ service instances
- **Queue Capacity**: 10,000+ pending generations
- **Model Instances**: Dynamic scaling based on demand
- **Storage Growth**: Petabyte-scale image storage
- **CDN Performance**: <100ms global image delivery

## Quality Assurance

### 1. Automated Quality Assessment

**Multi-Dimensional Quality Scoring**:

- **Technical Quality**: Resolution, clarity, noise levels
- **Aesthetic Quality**: Composition, color harmony, style consistency
- **Prompt Adherence**: Accuracy to user requirements
- **Safety Score**: Content appropriateness and safety

### 2. Content Safety Pipeline

**Multi-Layer Safety Checks**:

- **Pre-Generation**: Prompt analysis and filtering
- **Post-Generation**: Image content analysis
- **Community Standards**: Platform-specific content policies
- **Regulatory Compliance**: COPPA, GDPR, and other regulations

### 3. Enhancement Pipeline

**Automatic Image Enhancement**:

- **Upscaling**: AI-powered resolution enhancement
- **Color Correction**: Automatic color balance optimization
- **Style Transfer**: Optional style enhancement
- **Format Optimization**: Automatic format selection for delivery

## Environment Configuration

> **🔧 Complete Setup Guide**: See
> [Environment Variables Best Practices](../../development/environment-variables-best-practices.md)
> for detailed configuration.

```env
# Server Configuration
PORT=8094
NODE_ENV=production
SERVICE_NAME=image-generation-service

# AI Model Configuration
OPENAI_API_KEY=your-openai-api-key
OPENAI_BASE_URL=https://api.openai.com/v1
OPENAI_MODEL_PRIMARY=gpt-image-1
OPENAI_MODEL_FALLBACK=recraft
OPENAI_REQUEST_TIMEOUT=60000

RECRAFT_API_KEY=your-recraft-api-key
RECRAFT_BASE_URL=https://external.api.recraft.ai
RECRAFT_MODEL=recraft-v3

IMAGEN_API_KEY=your-google-cloud-api-key
IMAGEN_PROJECT_ID=your-gcp-project
IMAGEN_MODEL=imagen-4

# Queue Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your-redis-password
BULL_REDIS_DB=1
QUEUE_CONCURRENCY=10
QUEUE_MAX_RETRIES=3

# Storage Configuration
STORAGE_TYPE=s3
S3_BUCKET_NAME=imaginecreator-generations
S3_REGION=us-east-1
S3_ACCESS_KEY_ID=your-access-key
S3_SECRET_ACCESS_KEY=your-secret-key

# CDN Configuration
CDN_BASE_URL=https://cdn.imaginecreator.com
CDN_CACHE_TTL=86400

# Quality Control
QUALITY_ASSESSMENT_ENABLED=true
CONTENT_SAFETY_ENABLED=true
AUTO_ENHANCEMENT_ENABLED=true
MIN_QUALITY_SCORE=0.7

# WebSocket Configuration
WEBSOCKET_PORT=8094
WEBSOCKET_CORS_ORIGIN=https://app.imaginecreator.com

# Monitoring
PROMETHEUS_ENABLED=true
TRACING_ENABLED=true
LOG_LEVEL=info
```

## Security Considerations

### 1. API Security

- **JWT Authentication**: Required for all generation endpoints
- **Rate Limiting**: Subscription-based generation quotas
- **Input Validation**: Comprehensive prompt and parameter validation
- **API Key Management**: Secure storage and rotation of AI model keys

### 2. Content Security

- **Prompt Filtering**: Prevention of malicious or inappropriate prompts
- **Result Scanning**: Automated content safety verification
- **Data Privacy**: Secure handling of user-generated content
- **Audit Logging**: Complete generation history for compliance

### 3. Infrastructure Security

- **Network Isolation**: Secure communication with AI model APIs
- **Secrets Management**: External secret management integration
- **Container Security**: Minimal attack surface with security scanning
- **Access Control**: Role-based access to administrative functions

## Development Status

### Implementation Progress

- **Core Architecture**: ✅ Designed
- **Multi-Model Integration**: ⏳ Planned (gpt-image-1, recraft, imagen-4)
- **Queue System**: ⏳ Planned
- **Progress Tracking**: ⏳ Planned
- **Quality Control**: ⏳ Planned
- **Storage Integration**: ⏳ Planned
- **Performance Optimization**: ⏳ Planned

### Integration Points

- **API Gateway**: HTTP proxy and authentication
- **AI Agent Service**: Orchestrated generation workflows
- **Template Service**: Template-based generation parameters
- **User Service**: User context and subscription validation
- **Storage Service**: Generated image storage and CDN
- **Analytics Service**: Generation metrics and insights

## Related Documentation

- **[Requirements](./requirements.md)** - Detailed business and technical
  requirements
- **[Architecture](./architecture.md)** - System design and component
  architecture
- **[API Specification](./api-specification.md)** - REST API and WebSocket
  documentation
- **[Implementation Guide](./implementation-guide.md)** - Step-by-step
  development guide

## Quick Links

- **[AI Agent System](../ai-agent-system/README.md)** - Orchestrated generation
  workflows
- **[Template Management](../template-management/README.md)** - Template-based
  generation
- **[User Management](../user-management/README.md)** - User context and quotas
- **[Analytics System](../analytics/README.md)** - Generation metrics and
  insights
- **[Technology Stack](../../architecture/tech-stack.md)** - Complete technology
  reference
- **[Environment Setup](../../development/environment-variables-best-practices.md)** -
  Configuration guide
