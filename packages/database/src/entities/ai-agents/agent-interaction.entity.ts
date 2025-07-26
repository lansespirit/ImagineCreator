/**
 * @fileoverview Agent Interaction Entity
 *
 * Individual interaction records within agent sessions, tracking
 * detailed conversation elements, context, and performance metrics.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';

import {
  InteractionType,
  MessageSentiment,
  IntentCategory,
  ProcessingStatus,
} from '@imagine-creator/shared';

import { AgentSession } from './agent-session.entity';

@Entity('agent_interactions')
@Index(['sessionId', 'createdAt'])
@Index(['interactionType', 'createdAt'])
@Index(['intent', 'confidence'])
export class AgentInteraction {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'session_id', type: 'uuid' })
  sessionId!: string;

  // Interaction Identification
  @Column({ name: 'sequence_number', type: 'int' })
  sequenceNumber!: number;

  @Column({ name: 'interaction_type', type: 'enum', enum: InteractionType })
  interactionType!: InteractionType;

  @Column({ name: 'speaker', type: 'varchar', length: 20 })
  speaker!: 'user' | 'agent' | 'system';

  // Message Content
  @Column({ name: 'raw_content', type: 'text' })
  rawContent!: string;

  @Column({ name: 'processed_content', type: 'text', nullable: true })
  processedContent?: string;

  @Column({ name: 'content_tokens', type: 'int', nullable: true })
  contentTokens?: number;

  @Column({ name: 'content_language', type: 'varchar', length: 10, default: 'en' })
  contentLanguage!: string;

  // Intent and Understanding
  @Column({ name: 'detected_intent', type: 'varchar', length: 100, nullable: true })
  detectedIntent?: string;

  @Column({ name: 'intent_category', type: 'enum', enum: IntentCategory, nullable: true })
  intentCategory?: IntentCategory;

  @Column({ name: 'intent_confidence', type: 'decimal', precision: 4, scale: 3, nullable: true })
  intentConfidence?: number;

  @Column({ name: 'extracted_entities', type: 'jsonb', default: '[]' })
  extractedEntities!: Array<{
    entity: string;
    value: string;
    confidence: number;
    start: number;
    end: number;
    type: string;
  }>;

  // Sentiment and Emotion
  @Column({ type: 'enum', enum: MessageSentiment, nullable: true })
  sentiment?: MessageSentiment;

  @Column({ name: 'sentiment_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  sentimentScore?: number;

  @Column({ name: 'emotion_scores', type: 'jsonb', default: '{}' })
  emotionScores!: {
    joy?: number;
    sadness?: number;
    anger?: number;
    fear?: number;
    surprise?: number;
    disgust?: number;
    trust?: number;
    anticipation?: number;
  };

  // Context and Parameters
  @Column({ name: 'context_data', type: 'jsonb', default: '{}' })
  contextData!: {
    previousInteractionId?: string;
    referenceIds?: string[];
    conversationState?: Record<string, any>;
    userProfile?: Record<string, any>;
    environmentContext?: Record<string, any>;
  };

  @Column({ name: 'generation_parameters', type: 'jsonb', nullable: true })
  generationParameters?: {
    prompt?: string;
    negativePrompt?: string;
    model?: string;
    steps?: number;
    guidance?: number;
    seed?: number;
    width?: number;
    height?: number;
    quality?: string;
    style?: string;
    customParams?: Record<string, any>;
  };

  // Processing and Response
  @Column({
    name: 'processing_status',
    type: 'enum',
    enum: ProcessingStatus,
    default: ProcessingStatus.PENDING,
  })
  processingStatus!: ProcessingStatus;

  @Column({ name: 'processing_started_at', type: 'timestamp', nullable: true })
  processingStartedAt?: Date;

  @Column({ name: 'processing_completed_at', type: 'timestamp', nullable: true })
  processingCompletedAt?: Date;

  @Column({ name: 'processing_time_ms', type: 'int', nullable: true })
  processingTimeMs?: number;

  @Column({ name: 'response_generated', type: 'boolean', default: false })
  responseGenerated!: boolean;

  @Column({ name: 'response_content', type: 'text', nullable: true })
  responseContent?: string;

  @Column({ name: 'response_metadata', type: 'jsonb', default: '{}' })
  responseMetadata!: {
    responseType?: string;
    confidence?: number;
    alternativeResponses?: string[];
    sources?: string[];
    reasoning?: string;
    suggestedActions?: string[];
  };

  // Agent Decision Making
  @Column({ name: 'agent_reasoning', type: 'jsonb', default: '{}' })
  agentReasoning!: {
    thoughtProcess: string[];
    decisionsConsidered: Array<{
      option: string;
      pros: string[];
      cons: string[];
      score: number;
    }>;
    finalDecision: string;
    confidenceLevel: number;
    fallbackOptions?: string[];
  };

  @Column({ name: 'capabilities_used', type: 'jsonb', default: '[]' })
  capabilitiesUsed!: Array<{
    capabilityId: string;
    capabilityName: string;
    usageScore: number;
    executionTime: number;
    success: boolean;
  }>;

  @Column({ name: 'models_invoked', type: 'jsonb', default: '[]' })
  modelsInvoked!: Array<{
    modelName: string;
    modelVersion: string;
    inputTokens: number;
    outputTokens: number;
    cost: number;
    responseTime: number;
  }>;

  // Quality and Performance
  @Column({ name: 'quality_scores', type: 'jsonb', default: '{}' })
  qualityScores!: {
    relevance?: number;
    accuracy?: number;
    helpfulness?: number;
    creativity?: number;
    coherence?: number;
    completeness?: number;
    appropriateness?: number;
  };

  @Column({ name: 'user_reaction', type: 'jsonb', nullable: true })
  userReaction?: {
    reactionType: 'positive' | 'negative' | 'neutral' | 'mixed';
    feedback?: string;
    rating?: number;
    followUpAction?: string;
    satisfactionIndicators: string[];
  };

  // Error and Issue Tracking
  @Column({ name: 'errors_encountered', type: 'jsonb', default: '[]' })
  errorsEncountered!: Array<{
    errorType: string;
    errorMessage: string;
    severity: 'low' | 'medium' | 'high';
    timestamp: Date;
    resolved: boolean;
    resolution?: string;
  }>;

  @Column({ name: 'warnings_generated', type: 'jsonb', default: '[]' })
  warningsGenerated!: Array<{
    warningType: string;
    message: string;
    context: string;
    timestamp: Date;
  }>;

  // Learning and Adaptation
  @Column({ name: 'learning_signals', type: 'jsonb', default: '[]' })
  learningSignals!: Array<{
    signal: string;
    value: any;
    confidence: number;
    context: string;
    actionable: boolean;
  }>;

  @Column({ name: 'adaptation_triggers', type: 'jsonb', default: '[]' })
  adaptationTriggers!: Array<{
    trigger: string;
    threshold: number;
    currentValue: number;
    action: string;
    urgency: 'low' | 'medium' | 'high';
  }>;

  // Cost and Resource Tracking
  @Column({ name: 'resource_usage', type: 'jsonb', default: '{}' })
  resourceUsage!: {
    computeUnits: number;
    memoryMb: number;
    networkCalls: number;
    storageBytes: number;
    energyWh?: number;
  };

  @Column({ name: 'cost_breakdown', type: 'jsonb', default: '{}' })
  costBreakdown!: {
    modelCost: number;
    computeCost: number;
    storageCost: number;
    networkCost: number;
    totalCost: number;
    currency: string;
  };

  // Compliance and Security
  @Column({ name: 'content_flags', type: 'jsonb', default: '[]' })
  contentFlags!: Array<{
    flag: string;
    confidence: number;
    severity: 'low' | 'medium' | 'high';
    action: 'none' | 'warn' | 'filter' | 'block';
  }>;

  @Column({ name: 'privacy_markers', type: 'jsonb', default: '[]' })
  privacyMarkers!: Array<{
    type: 'pii' | 'sensitive' | 'confidential';
    field: string;
    masked: boolean;
    retention: string;
  }>;

  @Column({ name: 'security_checks', type: 'jsonb', default: '{}' })
  securityChecks!: {
    inputValidation: boolean;
    contentSafety: boolean;
    authorizationChecks: boolean;
    rateLimitStatus: string;
    anomalyDetection?: {
      suspicious: boolean;
      riskScore: number;
      flags: string[];
    };
  };

  // Metadata
  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    deviceInfo?: Record<string, any>;
    locationContext?: {
      country?: string;
      timezone?: string;
      language?: string;
    };
    sessionContext?: Record<string, any>;
    experimentalFeatures?: string[];
    debugInfo?: Record<string, any>;
    performanceMarkers?: Array<{
      marker: string;
      timestamp: Date;
      value: number;
    }>;
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  // Relationships
  @ManyToOne(() => AgentSession, session => session.interactions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'session_id' })
  session!: AgentSession;

  // Business Logic Methods
  startProcessing(): void {
    this.processingStatus = ProcessingStatus.IN_PROGRESS;
    this.processingStartedAt = new Date();
  }

  completeProcessing(success: boolean, responseContent?: string): void {
    this.processingStatus = success ? ProcessingStatus.COMPLETED : ProcessingStatus.FAILED;
    this.processingCompletedAt = new Date();

    if (this.processingStartedAt) {
      this.processingTimeMs =
        this.processingCompletedAt.getTime() - this.processingStartedAt.getTime();
    }

    if (responseContent) {
      this.responseContent = responseContent;
      this.responseGenerated = true;
    }
  }

  addError(errorType: string, message: string, severity: 'low' | 'medium' | 'high'): void {
    this.errorsEncountered.push({
      errorType,
      errorMessage: message,
      severity,
      timestamp: new Date(),
      resolved: false,
    });
  }

  resolveError(errorIndex: number, resolution: string): void {
    if (errorIndex >= 0 && errorIndex < this.errorsEncountered.length) {
      this.errorsEncountered[errorIndex].resolved = true;
      this.errorsEncountered[errorIndex].resolution = resolution;
    }
  }

  addWarning(warningType: string, message: string, context: string): void {
    this.warningsGenerated.push({
      warningType,
      message,
      context,
      timestamp: new Date(),
    });
  }

  recordCapabilityUsage(
    capabilityId: string,
    capabilityName: string,
    usageScore: number,
    executionTime: number,
    success: boolean
  ): void {
    this.capabilitiesUsed.push({
      capabilityId,
      capabilityName,
      usageScore,
      executionTime,
      success,
    });
  }

  recordModelInvocation(
    modelName: string,
    modelVersion: string,
    inputTokens: number,
    outputTokens: number,
    cost: number,
    responseTime: number
  ): void {
    this.modelsInvoked.push({
      modelName,
      modelVersion,
      inputTokens,
      outputTokens,
      cost,
      responseTime,
    });
  }

  updateQualityScores(scores: Partial<typeof this.qualityScores>): void {
    this.qualityScores = {
      ...this.qualityScores,
      ...scores,
    };
  }

  addUserReaction(
    reactionType: 'positive' | 'negative' | 'neutral' | 'mixed',
    feedback?: string,
    rating?: number,
    followUpAction?: string
  ): void {
    this.userReaction = {
      reactionType,
      feedback,
      rating,
      followUpAction,
      satisfactionIndicators: this.deriveSatisfactionIndicators(reactionType, rating),
    };
  }

  private deriveSatisfactionIndicators(reactionType: string, rating?: number): string[] {
    const indicators: string[] = [];

    if (reactionType === 'positive') {
      indicators.push('positive_reaction');
    }

    if (rating && rating >= 4) {
      indicators.push('high_rating');
    } else if (rating && rating <= 2) {
      indicators.push('low_rating');
    }

    if (this.responseGenerated && this.processingTimeMs && this.processingTimeMs < 5000) {
      indicators.push('fast_response');
    }

    return indicators;
  }

  addLearningSignal(
    signal: string,
    value: any,
    confidence: number,
    context: string,
    actionable: boolean = true
  ): void {
    this.learningSignals.push({
      signal,
      value,
      confidence,
      context,
      actionable,
    });
  }

  calculateOverallQuality(): number {
    const scores = Object.values(this.qualityScores).filter(score => score !== undefined);
    return scores.length > 0 ? scores.reduce((sum, score) => sum + score!, 0) / scores.length : 0;
  }

  wasSuccessful(): boolean {
    return (
      this.processingStatus === ProcessingStatus.COMPLETED &&
      this.responseGenerated &&
      this.errorsEncountered.filter(e => !e.resolved).length === 0
    );
  }

  getResponseTimeCategory(): 'fast' | 'normal' | 'slow' | 'very_slow' {
    if (!this.processingTimeMs) return 'normal';

    if (this.processingTimeMs < 2000) return 'fast';
    if (this.processingTimeMs < 10000) return 'normal';
    if (this.processingTimeMs < 30000) return 'slow';
    return 'very_slow';
  }

  hasContentIssues(): boolean {
    return (
      this.contentFlags.some(flag => flag.severity === 'high') ||
      this.securityChecks.anomalyDetection?.suspicious === true
    );
  }

  getTotalCost(): number {
    return this.costBreakdown.totalCost || 0;
  }

  addContentFlag(
    flag: string,
    confidence: number,
    severity: 'low' | 'medium' | 'high',
    action: 'none' | 'warn' | 'filter' | 'block'
  ): void {
    this.contentFlags.push({
      flag,
      confidence,
      severity,
      action,
    });
  }

  updateResourceUsage(
    computeUnits: number,
    memoryMb: number,
    networkCalls: number,
    storageBytes: number,
    energyWh?: number
  ): void {
    this.resourceUsage = {
      computeUnits,
      memoryMb,
      networkCalls,
      storageBytes,
      energyWh,
    };
  }

  updateCostBreakdown(
    modelCost: number,
    computeCost: number,
    storageCost: number,
    networkCost: number,
    currency: string = 'USD'
  ): void {
    this.costBreakdown = {
      modelCost,
      computeCost,
      storageCost,
      networkCost,
      totalCost: modelCost + computeCost + storageCost + networkCost,
      currency,
    };
  }

  generatePerformanceReport(): {
    processing: {
      status: ProcessingStatus;
      timeMs?: number;
      category: string;
      successful: boolean;
    };
    quality: {
      overall: number;
      breakdown: typeof this.qualityScores;
      userReaction?: string;
    };
    resources: {
      usage: typeof this.resourceUsage;
      cost: number;
      efficiency: number;
    };
    issues: {
      errorCount: number;
      warningCount: number;
      contentFlags: number;
      resolved: boolean;
    };
  } {
    const overallQuality = this.calculateOverallQuality();
    const totalCost = this.getTotalCost();
    const efficiency = totalCost > 0 ? overallQuality / totalCost : 0;
    const unresolvedErrors = this.errorsEncountered.filter(e => !e.resolved).length;

    return {
      processing: {
        status: this.processingStatus,
        timeMs: this.processingTimeMs,
        category: this.getResponseTimeCategory(),
        successful: this.wasSuccessful(),
      },
      quality: {
        overall: overallQuality,
        breakdown: this.qualityScores,
        userReaction: this.userReaction?.reactionType,
      },
      resources: {
        usage: this.resourceUsage,
        cost: totalCost,
        efficiency,
      },
      issues: {
        errorCount: this.errorsEncountered.length,
        warningCount: this.warningsGenerated.length,
        contentFlags: this.contentFlags.length,
        resolved: unresolvedErrors === 0,
      },
    };
  }

  isAnomalous(): boolean {
    // Check for various anomaly indicators
    const hasHighErrorRate = this.errorsEncountered.length > 3;
    const hasSlowResponse = this.processingTimeMs && this.processingTimeMs > 60000; // 1 minute
    const hasContentIssues = this.hasContentIssues();
    const hasLowQuality = this.calculateOverallQuality() < 0.3;
    const hasSecurityFlags = this.securityChecks.anomalyDetection?.suspicious === true;

    return (
      hasHighErrorRate || hasSlowResponse || hasContentIssues || hasLowQuality || hasSecurityFlags
    );
  }

  requiresReview(): boolean {
    return (
      this.hasContentIssues() ||
      this.contentFlags.some(f => f.action === 'block') ||
      this.isAnomalous()
    );
  }

  getInteractionSummary(): {
    id: string;
    type: InteractionType;
    speaker: string;
    intent?: string;
    sentiment?: MessageSentiment;
    processing: {
      status: ProcessingStatus;
      timeMs?: number;
    };
    quality: number;
    issues: number;
    cost: number;
  } {
    return {
      id: this.id,
      type: this.interactionType,
      speaker: this.speaker,
      intent: this.detectedIntent,
      sentiment: this.sentiment,
      processing: {
        status: this.processingStatus,
        timeMs: this.processingTimeMs,
      },
      quality: this.calculateOverallQuality(),
      issues: this.errorsEncountered.length + this.warningsGenerated.length,
      cost: this.getTotalCost(),
    };
  }
}
