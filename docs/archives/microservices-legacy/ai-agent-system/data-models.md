# AI Agent System - Data Models

## Core Entity Models

### 1. Agent Base Models

```typescript
// Abstract base class for all AI agents
export abstract class AbstractAgent {
  public readonly id: string;
  public readonly type: AgentType;
  public readonly name: string;
  public readonly version: string;
  public readonly capabilities: AgentCapability[];
  public readonly status: AgentStatus;
  public readonly createdAt: Date;
  public readonly updatedAt: Date;

  constructor(
    id: string,
    type: AgentType,
    name: string,
    capabilities: AgentCapability[]
  ) {
    this.id = id;
    this.type = type;
    this.name = name;
    this.version = '1.0.0';
    this.capabilities = capabilities;
    this.status = AgentStatus.INITIALIZING;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  abstract async execute(request: AgentRequest): Promise<AgentResponse>;
  abstract async validateRequest(
    request: AgentRequest
  ): Promise<ValidationResult>;
  abstract getHealthStatus(): Promise<HealthStatus>;
}

// Agent type enumeration
export enum AgentType {
  TEMPLATE = 'template',
  GENERATION = 'generation',
  WORKFLOW = 'workflow',
  COLLABORATION = 'collaboration',
  ANALYTICS = 'analytics',
}

// Agent status enumeration
export enum AgentStatus {
  INITIALIZING = 'initializing',
  READY = 'ready',
  BUSY = 'busy',
  ERROR = 'error',
  MAINTENANCE = 'maintenance',
  OFFLINE = 'offline',
}

// Agent capabilities
export enum AgentCapability {
  NATURAL_LANGUAGE_PROCESSING = 'nlp',
  TEMPLATE_SEARCH = 'template_search',
  IMAGE_GENERATION = 'image_generation',
  WORKFLOW_ORCHESTRATION = 'workflow_orchestration',
  REAL_TIME_COLLABORATION = 'real_time_collaboration',
  PERFORMANCE_ANALYTICS = 'performance_analytics',
  QUALITY_ASSESSMENT = 'quality_assessment',
  PARAMETER_OPTIMIZATION = 'parameter_optimization',
}
```

### 2. Agent Request/Response Models

```typescript
// Base agent request interface
export interface AgentRequest {
  id: string;
  agentType: AgentType;
  userId: string;
  operation: string;
  payload: Record<string, any>;
  context?: AgentContext;
  priority: RequestPriority;
  timeout?: number;
  metadata?: RequestMetadata;
  createdAt: Date;
}

// Base agent response interface
export interface AgentResponse<T = any> {
  id: string;
  requestId: string;
  agentType: AgentType;
  operation: string;
  result: T;
  success: boolean;
  error?: AgentError;
  processingTime: number;
  metadata?: ResponseMetadata;
  completedAt: Date;
}

// Agent context for maintaining session state
export interface AgentContext {
  sessionId: string;
  workflowId?: string;
  collaborationId?: string;
  userPreferences: UserPreferences;
  previousOperations: OperationHistory[];
  sharedState: Record<string, any>;
  permissions: AgentPermissions;
}

// Request priority levels
export enum RequestPriority {
  LOW = 1,
  NORMAL = 2,
  HIGH = 3,
  CRITICAL = 4,
}

// Agent error interface
export interface AgentError {
  code: string;
  message: string;
  details?: Record<string, any>;
  retryable: boolean;
  suggestedAction?: string;
}

// Request metadata
export interface RequestMetadata {
  source: 'web' | 'api' | 'internal';
  userAgent?: string;
  ipAddress?: string;
  correlationId?: string;
  tags?: string[];
}

// Response metadata
export interface ResponseMetadata {
  processingSteps: string[];
  performanceMetrics: PerformanceMetrics;
  cacheHit?: boolean;
  modelVersion?: string;
  qualityScore?: number;
}
```

### 3. Template Agent Models

```typescript
// Template discovery request
export interface TemplateDiscoveryRequest extends AgentRequest {
  operation: 'discover_templates';
  payload: {
    query: TemplateQuery;
    filters?: TemplateFilters;
    options?: DiscoveryOptions;
  };
}

// Template query interface
export interface TemplateQuery {
  description: string;
  intent?: string;
  keywords?: string[];
  categories?: string[];
  styles?: string[];
  complexity?: ComplexityLevel;
  targetAudience?: string;
}

// Template filters
export interface TemplateFilters {
  authorId?: string;
  tags?: string[];
  minRating?: number;
  maxPrice?: number;
  dateRange?: DateRange;
  language?: string;
  visibility?: TemplateVisibility;
}

// Discovery options
export interface DiscoveryOptions {
  maxResults?: number;
  includeOptimizations?: boolean;
  requireExamples?: boolean;
  sortBy?: SortCriteria;
  diversityFactor?: number;
}

// Template discovery response
export interface TemplateDiscoveryResponse extends AgentResponse {
  result: {
    templates: DiscoveredTemplate[];
    optimizations: TemplateOptimization[];
    searchMetrics: SearchMetrics;
    recommendations: Recommendation[];
  };
}

// Discovered template model
export interface DiscoveredTemplate {
  id: string;
  title: string;
  description: string;
  prompt: string;
  author: AuthorInfo;
  tags: TagInfo[];
  rating: number;
  usageCount: number;
  relevanceScore: number;
  qualityScore: number;
  optimizations: string[];
  examples: GenerationExample[];
  metadata: TemplateMetadata;
  createdAt: Date;
  updatedAt: Date;
}

// Template optimization suggestions
export interface TemplateOptimization {
  templateId: string;
  type: OptimizationType;
  suggestion: string;
  impact: ImpactLevel;
  confidence: number;
  implementation: string;
  expectedImprovement: number;
}

// Optimization types
export enum OptimizationType {
  PROMPT_CLARITY = 'prompt_clarity',
  PARAMETER_TUNING = 'parameter_tuning',
  STYLE_ENHANCEMENT = 'style_enhancement',
  SPECIFICITY_IMPROVEMENT = 'specificity_improvement',
  CONTEXT_ENRICHMENT = 'context_enrichment',
}
```

### 4. Generation Agent Models

```typescript
// Image generation request
export interface GenerationRequest extends AgentRequest {
  operation: 'generate_image';
  payload: {
    prompt: string;
    templateId?: string;
    parameters: GenerationParameters;
    qualityRequirements?: QualityRequirements;
    options?: GenerationOptions;
  };
}

// Generation parameters
export interface GenerationParameters {
  model: AIModel;
  size: ImageSize;
  quality: QualityLevel;
  style?: ImageStyle;
  aspectRatio?: AspectRatio;
  seed?: number;
  steps?: number;
  guidance?: number;
  negativePrompt?: string;
  customParameters?: Record<string, any>;
}

// AI model enumeration
export enum AIModel {
  DALLE_3 = 'dall-e-3',
  DALLE_2 = 'dall-e-2',
  STABLE_DIFFUSION = 'stable-diffusion',
  MIDJOURNEY = 'midjourney',
}

// Image size options
export enum ImageSize {
  SQUARE_1024 = '1024x1024',
  PORTRAIT_1024 = '1024x1792',
  LANDSCAPE_1792 = '1792x1024',
  SQUARE_512 = '512x512',
  PORTRAIT_512 = '512x768',
  LANDSCAPE_768 = '768x512',
}

// Quality level enumeration
export enum QualityLevel {
  STANDARD = 'standard',
  HD = 'hd',
  ULTRA_HD = '4k',
}

// Image style enumeration
export enum ImageStyle {
  VIVID = 'vivid',
  NATURAL = 'natural',
  ARTISTIC = 'artistic',
  PHOTOGRAPHIC = 'photographic',
  ILLUSTRATION = 'illustration',
}

// Generation response
export interface GenerationResponse extends AgentResponse {
  result: {
    images: GeneratedImage[];
    revisedPrompt?: string;
    qualityAssessment: QualityAssessment;
    optimizationSuggestions: OptimizationSuggestion[];
    usage: UsageMetrics;
  };
}

// Generated image model
export interface GeneratedImage {
  id: string;
  url: string;
  thumbnailUrl?: string;
  parameters: GenerationParameters;
  qualityScore: number;
  fileSize: number;
  dimensions: ImageDimensions;
  format: ImageFormat;
  metadata: ImageMetadata;
  generatedAt: Date;
}

// Quality assessment model
export interface QualityAssessment {
  overallScore: number;
  dimensions: QualityDimensions;
  issues: QualityIssue[];
  improvements: QualityImprovement[];
  confidence: number;
}

// Quality dimensions
export interface QualityDimensions {
  clarity: number;
  composition: number;
  colorHarmony: number;
  styleConsistency: number;
  promptAdherence: number;
  technicalQuality: number;
}
```

### 5. Workflow Agent Models

```typescript
// Workflow definition
export interface WorkflowDefinition {
  id: string;
  name: string;
  description: string;
  version: string;
  createdBy: string;
  steps: WorkflowStep[];
  dependencies: WorkflowDependency[];
  configuration: WorkflowConfiguration;
  metadata: WorkflowMetadata;
  createdAt: Date;
  updatedAt: Date;
}

// Workflow step definition
export interface WorkflowStep {
  id: string;
  name: string;
  type: WorkflowStepType;
  agentType: AgentType;
  operation: string;
  parameters: Record<string, any>;
  dependencies: string[];
  conditions: StepCondition[];
  retryPolicy: RetryPolicy;
  timeout: number;
  order: number;
}

// Workflow step types
export enum WorkflowStepType {
  TEMPLATE_DISCOVERY = 'template_discovery',
  PARAMETER_OPTIMIZATION = 'parameter_optimization',
  IMAGE_GENERATION = 'image_generation',
  QUALITY_ASSESSMENT = 'quality_assessment',
  POST_PROCESSING = 'post_processing',
  VALIDATION = 'validation',
  NOTIFICATION = 'notification',
  DATA_EXPORT = 'data_export',
  COLLABORATION_SYNC = 'collaboration_sync',
  ANALYTICS_TRACKING = 'analytics_tracking',
}

// Workflow execution state
export interface WorkflowExecution {
  id: string;
  workflowId: string;
  definitionVersion: string;
  executedBy: string;
  status: WorkflowStatus;
  currentStep?: string;
  stepResults: Record<string, StepResult>;
  context: WorkflowContext;
  metrics: ExecutionMetrics;
  error?: WorkflowError;
  startedAt: Date;
  completedAt?: Date;
}

// Workflow status enumeration
export enum WorkflowStatus {
  PENDING = 'pending',
  RUNNING = 'running',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

// Step execution result
export interface StepResult {
  stepId: string;
  status: StepStatus;
  result: any;
  error?: StepError;
  metrics: StepMetrics;
  startedAt: Date;
  completedAt?: Date;
}

// Step status enumeration
export enum StepStatus {
  PENDING = 'pending',
  RUNNING = 'running',
  COMPLETED = 'completed',
  FAILED = 'failed',
  SKIPPED = 'skipped',
  RETRYING = 'retrying',
}

// Workflow context
export interface WorkflowContext {
  variables: Record<string, any>;
  userInput: Record<string, any>;
  sharedState: Record<string, any>;
  intermediateResults: Record<string, any>;
  permissions: WorkflowPermissions;
}

// Retry policy
export interface RetryPolicy {
  maxAttempts: number;
  backoffStrategy: BackoffStrategy;
  retryableErrors: string[];
  exponentialBase?: number;
  maxDelay?: number;
}

// Backoff strategy enumeration
export enum BackoffStrategy {
  FIXED = 'fixed',
  LINEAR = 'linear',
  EXPONENTIAL = 'exponential',
  RANDOM = 'random',
}
```

### 6. Collaboration Agent Models

```typescript
// Collaborative session
export interface CollaborativeSession {
  id: string;
  workflowId: string;
  ownerId: string;
  name: string;
  description?: string;
  participants: SessionParticipant[];
  permissions: CollaborationPermissions;
  sharedState: SharedState;
  locks: ResourceLock[];
  configuration: SessionConfiguration;
  status: SessionStatus;
  createdAt: Date;
  updatedAt: Date;
  expiresAt?: Date;
}

// Session participant
export interface SessionParticipant {
  userId: string;
  role: ParticipantRole;
  permissions: ParticipantPermissions;
  status: ParticipantStatus;
  joinedAt: Date;
  lastActiveAt: Date;
  cursor?: CursorPosition;
}

// Participant role enumeration
export enum ParticipantRole {
  OWNER = 'owner',
  EDITOR = 'editor',
  VIEWER = 'viewer',
  COMMENTER = 'commenter',
}

// Participant status enumeration
export enum ParticipantStatus {
  ACTIVE = 'active',
  IDLE = 'idle',
  AWAY = 'away',
  OFFLINE = 'offline',
}

// Collaborative update
export interface CollaborativeUpdate {
  id: string;
  sessionId: string;
  userId: string;
  type: UpdateType;
  operation: UpdateOperation;
  data: any;
  timestamp: Date;
  version: number;
}

// Update type enumeration
export enum UpdateType {
  WORKFLOW_CHANGE = 'workflow_change',
  STEP_MODIFICATION = 'step_modification',
  PARAMETER_UPDATE = 'parameter_update',
  RESULT_ANNOTATION = 'result_annotation',
  CURSOR_MOVEMENT = 'cursor_movement',
  SELECTION_CHANGE = 'selection_change',
  CHAT_MESSAGE = 'chat_message',
}

// Operational transform for conflict resolution
export interface UpdateOperation {
  type: OperationType;
  path: string;
  value?: any;
  oldValue?: any;
  position?: number;
  length?: number;
}

// Operation type enumeration
export enum OperationType {
  INSERT = 'insert',
  DELETE = 'delete',
  REPLACE = 'replace',
  MOVE = 'move',
  COPY = 'copy',
}

// Resource lock for concurrent editing
export interface ResourceLock {
  id: string;
  resourcePath: string;
  lockedBy: string;
  lockType: LockType;
  acquiredAt: Date;
  expiresAt: Date;
  renewable: boolean;
}

// Lock type enumeration
export enum LockType {
  EXCLUSIVE = 'exclusive',
  SHARED = 'shared',
  READ_ONLY = 'read_only',
}

// Shared state management
export interface SharedState {
  version: number;
  data: Record<string, any>;
  lastModifiedBy: string;
  lastModifiedAt: Date;
  conflicts: StateConflict[];
  snapshots: StateSnapshot[];
}

// State conflict
export interface StateConflict {
  id: string;
  path: string;
  conflictingValues: ConflictingValue[];
  resolution?: ConflictResolution;
  status: ConflictStatus;
  detectedAt: Date;
}

// Conflicting value
export interface ConflictingValue {
  userId: string;
  value: any;
  timestamp: Date;
  version: number;
}

// Conflict resolution
export interface ConflictResolution {
  strategy: ResolutionStrategy;
  resolvedValue: any;
  resolvedBy: string;
  resolvedAt: Date;
  reason?: string;
}

// Resolution strategy enumeration
export enum ResolutionStrategy {
  LAST_WRITE_WINS = 'last_write_wins',
  MERGE = 'merge',
  MANUAL = 'manual',
  PRIORITY_BASED = 'priority_based',
}
```

### 7. Analytics Agent Models

```typescript
// Analytics request
export interface AnalyticsRequest extends AgentRequest {
  operation: 'analyze_performance' | 'track_usage' | 'generate_insights';
  payload: {
    query: AnalyticsQuery;
    timeRange: TimeRange;
    aggregation?: AggregationOptions;
    filters?: AnalyticsFilters;
  };
}

// Analytics query
export interface AnalyticsQuery {
  metrics: MetricType[];
  dimensions: DimensionType[];
  segments?: SegmentDefinition[];
  goals?: GoalDefinition[];
}

// Metric types
export enum MetricType {
  AGENT_REQUESTS = 'agent_requests',
  RESPONSE_TIME = 'response_time',
  SUCCESS_RATE = 'success_rate',
  ERROR_RATE = 'error_rate',
  USER_SATISFACTION = 'user_satisfaction',
  QUALITY_SCORE = 'quality_score',
  USAGE_FREQUENCY = 'usage_frequency',
  CONVERSION_RATE = 'conversion_rate',
  COLLABORATION_ACTIVITY = 'collaboration_activity',
}

// Dimension types
export enum DimensionType {
  AGENT_TYPE = 'agent_type',
  USER_ID = 'user_id',
  OPERATION = 'operation',
  MEMBERSHIP_TIER = 'membership_tier',
  TIME_PERIOD = 'time_period',
  TEMPLATE_CATEGORY = 'template_category',
  GENERATION_MODEL = 'generation_model',
  WORKFLOW_TYPE = 'workflow_type',
}

// Analytics response
export interface AnalyticsResponse extends AgentResponse {
  result: {
    data: AnalyticsDataPoint[];
    insights: AnalyticsInsight[];
    trends: TrendAnalysis[];
    recommendations: AnalyticsRecommendation[];
    metadata: AnalyticsMetadata;
  };
}

// Analytics data point
export interface AnalyticsDataPoint {
  timestamp: Date;
  dimensions: Record<string, any>;
  metrics: Record<string, number>;
  confidence: number;
}

// Analytics insight
export interface AnalyticsInsight {
  id: string;
  type: InsightType;
  title: string;
  description: string;
  impact: ImpactLevel;
  confidence: number;
  data: any;
  actionItems: ActionItem[];
  generatedAt: Date;
}

// Insight types
export enum InsightType {
  PERFORMANCE_ANOMALY = 'performance_anomaly',
  USAGE_PATTERN = 'usage_pattern',
  QUALITY_TREND = 'quality_trend',
  USER_BEHAVIOR = 'user_behavior',
  SYSTEM_OPTIMIZATION = 'system_optimization',
  BUSINESS_OPPORTUNITY = 'business_opportunity',
}

// Trend analysis
export interface TrendAnalysis {
  metric: MetricType;
  dimension?: DimensionType;
  trend: TrendDirection;
  magnitude: number;
  significance: number;
  forecast: ForecastData[];
  seasonality?: SeasonalityPattern;
}

// Trend direction enumeration
export enum TrendDirection {
  INCREASING = 'increasing',
  DECREASING = 'decreasing',
  STABLE = 'stable',
  VOLATILE = 'volatile',
}
```

### 8. AG-UI Integration Models

```typescript
// AG-UI Event models extending base AG-UI types
export interface AGUIAgentEvent {
  id: string;
  type: AGUIEventType;
  timestamp: Date;
  agentId: string;
  sessionId?: string;
  data: any;
  metadata?: EventMetadata;
}

// Extended AG-UI event types
export enum AGUIEventType {
  // Standard AG-UI events
  REQUEST = 'request',
  RESPONSE = 'response',
  ERROR = 'error',
  TOOL_CALL = 'tool_call',
  TOOL_RESULT = 'tool_result',
  PROGRESS = 'progress',
  STREAM_START = 'stream_start',
  STREAM_END = 'stream_end',
  CONTEXT_UPDATE = 'context_update',

  // Custom ImagineCreator events
  TEMPLATE_DISCOVERED = 'template_discovered',
  GENERATION_STARTED = 'generation_started',
  GENERATION_PROGRESS = 'generation_progress',
  GENERATION_COMPLETED = 'generation_completed',
  WORKFLOW_STEP_COMPLETED = 'workflow_step_completed',
  COLLABORATION_UPDATE = 'collaboration_update',
  OPTIMIZATION_SUGGESTION = 'optimization_suggestion',
}

// AG-UI Context model
export interface AGUIContext {
  sessionId: string;
  userId: string;
  agentState: Record<string, any>;
  conversationHistory: ConversationMessage[];
  toolResults: ToolResult[];
  preferences: UserPreferences;
  capabilities: AgentCapability[];
}

// AG-UI Tool definition
export interface AGUITool {
  name: string;
  description: string;
  parameters: ToolParameterSchema;
  implementation: ToolImplementation;
  permissions: ToolPermissions;
  rateLimit?: RateLimit;
}

// Tool parameter schema
export interface ToolParameterSchema {
  type: 'object';
  properties: Record<string, ParameterDefinition>;
  required: string[];
  additionalProperties?: boolean;
}

// Parameter definition
export interface ParameterDefinition {
  type: ParameterType;
  description: string;
  enum?: any[];
  minimum?: number;
  maximum?: number;
  pattern?: string;
  examples?: any[];
}

// Parameter types
export enum ParameterType {
  STRING = 'string',
  NUMBER = 'number',
  INTEGER = 'integer',
  BOOLEAN = 'boolean',
  ARRAY = 'array',
  OBJECT = 'object',
}

// Tool result
export interface ToolResult {
  toolName: string;
  success: boolean;
  result?: any;
  error?: string;
  executionTime: number;
  timestamp: Date;
}
```

### 9. State Management Models

```typescript
// Agent state interface
export interface AgentState {
  agentId: string;
  type: AgentType;
  sessionId: string;
  memory: AgentMemory;
  context: AgentContext;
  configuration: AgentConfiguration;
  performance: PerformanceState;
  lastUpdated: Date;
  version: number;
}

// Agent memory for maintaining conversation context
export interface AgentMemory {
  shortTerm: ShortTermMemory;
  longTerm: LongTermMemory;
  episodic: EpisodicMemory;
  procedural: ProceduralMemory;
}

// Short-term memory (current session)
export interface ShortTermMemory {
  currentTask?: TaskInfo;
  recentOperations: OperationInfo[];
  temporaryData: Record<string, any>;
  workingSet: string[];
  attention: AttentionState;
}

// Long-term memory (persistent across sessions)
export interface LongTermMemory {
  userPreferences: UserPreferences;
  learnedPatterns: Pattern[];
  frequentOperations: OperationFrequency[];
  successfulStrategies: Strategy[];
  errorPatterns: ErrorPattern[];
}

// Episodic memory (specific events and experiences)
export interface EpisodicMemory {
  significantEvents: SignificantEvent[];
  workflowHistory: WorkflowHistoryEntry[];
  collaborationHistory: CollaborationHistoryEntry[];
  feedbackHistory: FeedbackEntry[];
}

// Procedural memory (how to perform tasks)
export interface ProceduralMemory {
  procedures: ProcedureDefinition[];
  skills: SkillDefinition[];
  optimizations: OptimizationRule[];
  bestPractices: BestPractice[];
}

// Performance state tracking
export interface PerformanceState {
  responseTime: PerformanceMetric;
  successRate: PerformanceMetric;
  qualityScore: PerformanceMetric;
  resourceUsage: ResourceUsage;
  bottlenecks: Bottleneck[];
  improvements: PerformanceImprovement[];
}

// Performance metric
export interface PerformanceMetric {
  current: number;
  average: number;
  trend: TrendDirection;
  history: MetricHistory[];
  threshold: MetricThreshold;
}

// Resource usage tracking
export interface ResourceUsage {
  cpu: number;
  memory: number;
  network: number;
  storage: number;
  apiCalls: number;
  tokens: number;
}
```

### 10. Validation and Error Models

```typescript
// Validation result
export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  suggestions: ValidationSuggestion[];
}

// Validation error
export interface ValidationError {
  field: string;
  code: string;
  message: string;
  value?: any;
  constraint?: any;
  severity: ErrorSeverity;
}

// Error severity enumeration
export enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

// Health status
export interface HealthStatus {
  status: HealthStatusType;
  checks: HealthCheck[];
  uptime: number;
  version: string;
  lastChecked: Date;
}

// Health status types
export enum HealthStatusType {
  HEALTHY = 'healthy',
  DEGRADED = 'degraded',
  UNHEALTHY = 'unhealthy',
  UNKNOWN = 'unknown',
}

// Health check
export interface HealthCheck {
  name: string;
  status: HealthStatusType;
  responseTime: number;
  message?: string;
  lastChecked: Date;
}

// Common utility types
export interface DateRange {
  start: Date;
  end: Date;
}

export interface TimeRange {
  duration: number;
  unit: TimeUnit;
}

export enum TimeUnit {
  SECOND = 'second',
  MINUTE = 'minute',
  HOUR = 'hour',
  DAY = 'day',
  WEEK = 'week',
  MONTH = 'month',
  YEAR = 'year',
}

export enum ComplexityLevel {
  SIMPLE = 'simple',
  MODERATE = 'moderate',
  COMPLEX = 'complex',
  ADVANCED = 'advanced',
}

export enum ImpactLevel {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}
```

## Data Transfer Objects (DTOs)

### 1. Request DTOs

```typescript
import {
  IsString,
  IsOptional,
  IsEnum,
  IsNumber,
  IsArray,
  ValidateNested,
  Min,
  Max,
} from 'class-validator';
import { Type, Transform } from 'class-transformer';

// Template discovery DTO
export class TemplateDiscoveryDto {
  @IsString()
  @Transform(({ value }) => value?.trim())
  description: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  keywords?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  categories?: string[];

  @IsOptional()
  @IsEnum(ComplexityLevel)
  complexity?: ComplexityLevel;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(50)
  maxResults?: number = 10;

  @IsOptional()
  @ValidateNested()
  @Type(() => TemplateFiltersDto)
  filters?: TemplateFiltersDto;
}

// Template filters DTO
export class TemplateFiltersDto {
  @IsOptional()
  @IsString()
  authorId?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(5)
  minRating?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  maxPrice?: number;

  @IsOptional()
  @IsEnum(TemplateVisibility)
  visibility?: TemplateVisibility;
}

// Generation request DTO
export class GenerationRequestDto {
  @IsString()
  @Transform(({ value }) => value?.trim())
  prompt: string;

  @IsOptional()
  @IsString()
  templateId?: string;

  @IsEnum(AIModel)
  model: AIModel;

  @IsEnum(ImageSize)
  size: ImageSize;

  @IsOptional()
  @IsEnum(QualityLevel)
  quality?: QualityLevel = QualityLevel.STANDARD;

  @IsOptional()
  @IsEnum(ImageStyle)
  style?: ImageStyle;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(2147483647)
  seed?: number;

  @IsOptional()
  @IsString()
  negativePrompt?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => QualityRequirementsDto)
  qualityRequirements?: QualityRequirementsDto;
}

// Quality requirements DTO
export class QualityRequirementsDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  minimumScore?: number;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  requiredElements?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  forbiddenElements?: string[];
}

// Workflow execution DTO
export class WorkflowExecutionDto {
  @IsString()
  workflowDefinitionId: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => WorkflowContextDto)
  context?: WorkflowContextDto;

  @IsOptional()
  @IsEnum(RequestPriority)
  priority?: RequestPriority = RequestPriority.NORMAL;

  @IsOptional()
  @IsNumber()
  @Min(1000)
  @Max(3600000)
  timeout?: number = 300000; // 5 minutes default
}

// Workflow context DTO
export class WorkflowContextDto {
  @IsOptional()
  variables?: Record<string, any>;

  @IsOptional()
  userInput?: Record<string, any>;

  @IsOptional()
  @ValidateNested()
  @Type(() => WorkflowPermissionsDto)
  permissions?: WorkflowPermissionsDto;
}

// Collaboration session DTO
export class CreateCollaborationSessionDto {
  @IsString()
  workflowId: string;

  @IsString()
  @Transform(({ value }) => value?.trim())
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => CollaborationPermissionsDto)
  permissions?: CollaborationPermissionsDto;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => InviteParticipantDto)
  initialParticipants?: InviteParticipantDto[];
}

// Invite participant DTO
export class InviteParticipantDto {
  @IsString()
  userId: string;

  @IsEnum(ParticipantRole)
  role: ParticipantRole;

  @IsOptional()
  @ValidateNested()
  @Type(() => ParticipantPermissionsDto)
  permissions?: ParticipantPermissionsDto;
}
```

### 2. Response DTOs

```typescript
// Template discovery response DTO
export class TemplateDiscoveryResponseDto {
  @Type(() => DiscoveredTemplateDto)
  templates: DiscoveredTemplateDto[];

  @Type(() => TemplateOptimizationDto)
  optimizations: TemplateOptimizationDto[];

  @Type(() => SearchMetricsDto)
  searchMetrics: SearchMetricsDto;

  @Type(() => RecommendationDto)
  recommendations: RecommendationDto[];
}

// Discovered template DTO
export class DiscoveredTemplateDto {
  id: string;
  title: string;
  description: string;
  prompt: string;

  @Type(() => AuthorInfoDto)
  author: AuthorInfoDto;

  @Type(() => TagInfoDto)
  tags: TagInfoDto[];

  rating: number;
  usageCount: number;
  relevanceScore: number;
  qualityScore: number;
  optimizations: string[];

  @Type(() => GenerationExampleDto)
  examples: GenerationExampleDto[];

  createdAt: Date;
  updatedAt: Date;
}

// Generation response DTO
export class GenerationResponseDto {
  @Type(() => GeneratedImageDto)
  images: GeneratedImageDto[];

  revisedPrompt?: string;

  @Type(() => QualityAssessmentDto)
  qualityAssessment: QualityAssessmentDto;

  @Type(() => OptimizationSuggestionDto)
  optimizationSuggestions: OptimizationSuggestionDto[];

  @Type(() => UsageMetricsDto)
  usage: UsageMetricsDto;
}

// Generated image DTO
export class GeneratedImageDto {
  id: string;
  url: string;
  thumbnailUrl?: string;

  @Type(() => GenerationParametersDto)
  parameters: GenerationParametersDto;

  qualityScore: number;
  fileSize: number;

  @Type(() => ImageDimensionsDto)
  dimensions: ImageDimensionsDto;

  format: ImageFormat;
  generatedAt: Date;
}

// Workflow execution response DTO
export class WorkflowExecutionResponseDto {
  id: string;
  workflowId: string;
  status: WorkflowStatus;

  @Type(() => StepResultDto)
  stepResults: Record<string, StepResultDto>;

  @Type(() => ExecutionMetricsDto)
  metrics: ExecutionMetricsDto;

  error?: WorkflowError;
  startedAt: Date;
  completedAt?: Date;
}

// Analytics response DTO
export class AnalyticsResponseDto {
  @Type(() => AnalyticsDataPointDto)
  data: AnalyticsDataPointDto[];

  @Type(() => AnalyticsInsightDto)
  insights: AnalyticsInsightDto[];

  @Type(() => TrendAnalysisDto)
  trends: TrendAnalysisDto[];

  @Type(() => AnalyticsRecommendationDto)
  recommendations: AnalyticsRecommendationDto[];

  @Type(() => AnalyticsMetadataDto)
  metadata: AnalyticsMetadataDto;
}
```

## Database Entity Models

### 1. TypeORM Entities

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';

// Agent execution entity
@Entity('agent_executions')
@Index(['userId', 'agentType', 'createdAt'])
@Index(['status', 'createdAt'])
export class AgentExecution {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: AgentType })
  agentType: AgentType;

  @Column('uuid')
  userId: string;

  @Column()
  operation: string;

  @Column({ type: 'jsonb' })
  payload: Record<string, any>;

  @Column({ type: 'jsonb', nullable: true })
  result?: Record<string, any>;

  @Column({ type: 'enum', enum: AgentStatus })
  status: AgentStatus;

  @Column({ type: 'jsonb', nullable: true })
  error?: AgentError;

  @Column({ type: 'int', default: 0 })
  processingTime: number;

  @Column({
    type: 'enum',
    enum: RequestPriority,
    default: RequestPriority.NORMAL,
  })
  priority: RequestPriority;

  @Column({ type: 'jsonb', nullable: true })
  metadata?: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ nullable: true })
  completedAt?: Date;
}

// Workflow execution entity
@Entity('workflow_executions')
@Index(['userId', 'status', 'createdAt'])
@Index(['workflowDefinitionId', 'createdAt'])
export class WorkflowExecutionEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  workflowDefinitionId: string;

  @Column()
  definitionVersion: string;

  @Column('uuid')
  userId: string;

  @Column({ type: 'enum', enum: WorkflowStatus })
  status: WorkflowStatus;

  @Column({ nullable: true })
  currentStep?: string;

  @Column({ type: 'jsonb', default: {} })
  stepResults: Record<string, StepResult>;

  @Column({ type: 'jsonb', default: {} })
  context: WorkflowContext;

  @Column({ type: 'jsonb', default: {} })
  metrics: ExecutionMetrics;

  @Column({ type: 'jsonb', nullable: true })
  error?: WorkflowError;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ nullable: true })
  completedAt?: Date;

  // Relations
  @OneToMany(() => WorkflowStepExecution, step => step.workflowExecution)
  stepExecutions: WorkflowStepExecution[];
}

// Workflow step execution entity
@Entity('workflow_step_executions')
@Index(['workflowExecutionId', 'stepId'])
@Index(['status', 'createdAt'])
export class WorkflowStepExecution {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  workflowExecutionId: string;

  @Column()
  stepId: string;

  @Column()
  stepName: string;

  @Column({ type: 'enum', enum: WorkflowStepType })
  stepType: WorkflowStepType;

  @Column({ type: 'enum', enum: StepStatus })
  status: StepStatus;

  @Column({ type: 'jsonb', nullable: true })
  result?: any;

  @Column({ type: 'jsonb', nullable: true })
  error?: StepError;

  @Column({ type: 'jsonb', default: {} })
  metrics: StepMetrics;

  @Column({ type: 'int', default: 0 })
  retryCount: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ nullable: true })
  completedAt?: Date;

  // Relations
  @ManyToOne(() => WorkflowExecutionEntity, workflow => workflow.stepExecutions)
  @JoinColumn({ name: 'workflowExecutionId' })
  workflowExecution: WorkflowExecutionEntity;
}

// Collaborative session entity
@Entity('collaborative_sessions')
@Index(['ownerId', 'status', 'createdAt'])
@Index(['workflowId', 'status'])
export class CollaborativeSessionEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  workflowId: string;

  @Column('uuid')
  ownerId: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ type: 'jsonb', default: [] })
  participants: SessionParticipant[];

  @Column({ type: 'jsonb', default: {} })
  permissions: CollaborationPermissions;

  @Column({ type: 'jsonb', default: {} })
  sharedState: SharedState;

  @Column({ type: 'jsonb', default: [] })
  locks: ResourceLock[];

  @Column({ type: 'jsonb', default: {} })
  configuration: SessionConfiguration;

  @Column({ type: 'enum', enum: SessionStatus })
  status: SessionStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ nullable: true })
  expiresAt?: Date;
}

// Agent state entity (for persistent memory)
@Entity('agent_states')
@Index(['agentId', 'sessionId'])
@Index(['userId', 'agentType', 'updatedAt'])
export class AgentStateEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  agentId: string;

  @Column({ type: 'enum', enum: AgentType })
  agentType: AgentType;

  @Column()
  sessionId: string;

  @Column('uuid')
  userId: string;

  @Column({ type: 'jsonb', default: {} })
  memory: AgentMemory;

  @Column({ type: 'jsonb', default: {} })
  context: AgentContext;

  @Column({ type: 'jsonb', default: {} })
  configuration: AgentConfiguration;

  @Column({ type: 'jsonb', default: {} })
  performance: PerformanceState;

  @Column({ type: 'int', default: 1 })
  version: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
```

This comprehensive data model structure provides type-safe interfaces and
entities for all aspects of the AI Agent System, ensuring consistency across the
application and enabling robust development with TypeScript strict mode
compliance.
