/**
 * @fileoverview Agent Session Entity
 * 
 * Comprehensive session tracking for AI agent interactions with users,
 * including conversation flow, decision making, and collaboration tracking.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index
} from 'typeorm';

import {
  SessionStatus,
  SessionType,
  InteractionMode,
  AgentRole
} from '@imagine-creator/shared';

import { AIAgent } from './ai-agent.entity';
import { User } from './user.entity';
import { AgentInteraction } from './agent-interaction.entity';

@Entity('agent_sessions')
@Index(['agentId', 'status', 'createdAt'])
@Index(['userId', 'sessionType'])
@Index(['status', 'updatedAt'])
@Index(['sessionId'], { unique: true })
export class AgentSession {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'session_id', type: 'varchar', length: 100, unique: true })
  sessionId!: string; // External session identifier

  @Column({ name: 'agent_id', type: 'uuid' })
  agentId!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  // Session Configuration
  @Column({ name: 'session_type', type: 'enum', enum: SessionType })
  sessionType!: SessionType;

  @Column({ type: 'enum', enum: SessionStatus, default: SessionStatus.ACTIVE })
  status!: SessionStatus;

  @Column({ name: 'interaction_mode', type: 'enum', enum: InteractionMode })
  interactionMode!: InteractionMode;

  @Column({ name: 'agent_role', type: 'enum', enum: AgentRole })
  agentRole!: AgentRole;

  // Session Metadata
  @Column({ type: 'varchar', length: 200, nullable: true })
  title?: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ name: 'initial_prompt', type: 'text', nullable: true })
  initialPrompt?: string;

  @Column({ name: 'session_context', type: 'jsonb', default: '{}' })
  sessionContext!: {
    projectId?: string;
    templateId?: string;
    previousSessionIds?: string[];
    userPreferences?: Record<string, any>;
    businessContext?: string;
    urgencyLevel?: 'low' | 'medium' | 'high';
  };

  // Timing and Duration
  @Column({ name: 'started_at', type: 'timestamp' })
  startedAt!: Date;

  @Column({ name: 'ended_at', type: 'timestamp', nullable: true })
  endedAt?: Date;

  @Column({ name: 'last_activity_at', type: 'timestamp' })
  lastActivityAt!: Date;

  @Column({ name: 'total_duration_ms', type: 'int', default: 0 })
  totalDurationMs!: number;

  @Column({ name: 'active_time_ms', type: 'int', default: 0 })
  activeTimeMs!: number;

  @Column({ name: 'idle_time_ms', type: 'int', default: 0 })
  idleTimeMs!: number;

  // Interaction Statistics
  @Column({ name: 'message_count', type: 'int', default: 0 })
  messageCount!: number;

  @Column({ name: 'user_messages', type: 'int', default: 0 })
  userMessages!: number;

  @Column({ name: 'agent_messages', type: 'int', default: 0 })
  agentMessages!: number;

  @Column({ name: 'generation_requests', type: 'int', default: 0 })
  generationRequests!: number;

  @Column({ name: 'successful_generations', type: 'int', default: 0 })
  successfulGenerations!: number;

  @Column({ name: 'failed_generations', type: 'int', default: 0 })
  failedGenerations!: number;

  // Performance Metrics
  @Column({ name: 'average_response_time_ms', type: 'int', default: 0 })
  averageResponseTimeMs!: number;

  @Column({ name: 'total_processing_time_ms', type: 'int', default: 0 })
  totalProcessingTimeMs!: number;

  @Column({ name: 'user_satisfaction_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  userSatisfactionScore?: number;

  @Column({ name: 'session_quality_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  sessionQualityScore?: number;

  // Conversation Flow
  @Column({ name: 'conversation_flow', type: 'jsonb', default: '[]' })
  conversationFlow!: Array<{
    timestamp: Date;
    speaker: 'user' | 'agent';
    messageType: 'text' | 'generation_request' | 'system' | 'error';
    intent?: string;
    confidence?: number;
    responseTime?: number;
  }>;

  @Column({ name: 'conversation_summary', type: 'text', nullable: true })
  conversationSummary?: string;

  @Column({ name: 'key_topics', type: 'jsonb', default: '[]' })
  keyTopics!: Array<{
    topic: string;
    relevanceScore: number;
    mentions: number;
    sentiment?: 'positive' | 'neutral' | 'negative';
  }>;

  // Decision Making and AI Behavior
  @Column({ name: 'decisions_made', type: 'jsonb', default: '[]' })
  decisionsMade!: Array<{
    timestamp: Date;
    decision: string;
    reasoning: string;
    confidence: number;
    outcome?: 'successful' | 'failed' | 'partial';
    userFeedback?: string;
  }>;

  @Column({ name: 'agent_strategies_used', type: 'jsonb', default: '[]' })
  agentStrategiesUsed!: Array<{
    strategy: string;
    context: string;
    effectiveness: number;
    duration: number;
  }>;

  @Column({ name: 'learning_opportunities', type: 'jsonb', default: '[]' })
  learningOpportunities!: Array<{
    opportunity: string;
    context: string;
    priority: 'low' | 'medium' | 'high';
    actionTaken?: string;
  }>;

  // Collaboration and Multi-Agent
  @Column({ name: 'collaborating_agents', type: 'jsonb', default: '[]' })
  collaboratingAgents!: Array<{
    agentId: string;
    role: AgentRole;
    joinedAt: Date;
    leftAt?: Date;
    contributionScore: number;
  }>;

  @Column({ name: 'handoff_history', type: 'jsonb', default: '[]' })
  handoffHistory!: Array<{
    fromAgentId: string;
    toAgentId: string;
    reason: string;
    timestamp: Date;
    context: Record<string, any>;
    successful: boolean;
  }>;

  @Column({ name: 'coordination_events', type: 'jsonb', default: '[]' })
  coordinationEvents!: Array<{
    event: string;
    participants: string[];
    timestamp: Date;
    outcome: string;
  }>;

  // User Experience and Personalization
  @Column({ name: 'user_engagement_score', type: 'decimal', precision: 4, scale: 3, default: 0 })
  userEngagementScore!: number;

  @Column({ name: 'personalization_applied', type: 'jsonb', default: '{}' })
  personalizationApplied!: {
    communicationStyle?: string;
    preferredFeatures?: string[];
    customParameters?: Record<string, any>;
    adaptationsMade?: Array<{
      adaptation: string;
      reason: string;
      effectiveness: number;
    }>;
  };

  @Column({ name: 'user_feedback', type: 'jsonb', default: '[]' })
  userFeedback!: Array<{
    timestamp: Date;
    type: 'rating' | 'comment' | 'suggestion' | 'complaint';
    content: string;
    rating?: number;
    category?: string;
  }>;

  // Error and Issue Tracking
  @Column({ name: 'errors_encountered', type: 'jsonb', default: '[]' })
  errorsEncountered!: Array<{
    timestamp: Date;
    error: string;
    severity: 'low' | 'medium' | 'high';
    resolved: boolean;
    resolution?: string;
    impactOnUser: boolean;
  }>;

  @Column({ name: 'recovery_actions', type: 'jsonb', default: '[]' })
  recoveryActions!: Array<{
    trigger: string;
    action: string;
    success: boolean;
    timeToRecover: number;
  }>;

  // Session Outcomes
  @Column({ name: 'goals_achieved', type: 'jsonb', default: '[]' })
  goalsAchieved!: Array<{
    goal: string;
    achieved: boolean;
    completionPercentage: number;
    userSatisfaction?: number;
  }>;

  @Column({ name: 'deliverables_created', type: 'jsonb', default: '[]' })
  deliverablesCreated!: Array<{
    type: string;
    id: string;
    quality: number;
    userApproval: boolean;
    revisions: number;
  }>;

  @Column({ name: 'session_value_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  sessionValueScore?: number;

  // Technical Context
  @Column({ name: 'device_info', type: 'jsonb', default: '{}' })
  deviceInfo!: {
    platform?: string;
    browser?: string;
    screenResolution?: string;
    connectionType?: string;
    performanceCapabilities?: 'low' | 'medium' | 'high';
  };

  @Column({ name: 'session_config', type: 'jsonb', default: '{}' })
  sessionConfig!: {
    maxDuration?: number;
    responseTimeout?: number;
    qualityThreshold?: number;
    autoSave?: boolean;
    collaborationEnabled?: boolean;
  };

  // Business and Analytics
  @Column({ name: 'cost_tracking', type: 'jsonb', default: '{}' })
  costTracking!: {
    computeCost: number;
    modelUsageCost: number;
    storageCost: number;
    totalCost: number;
    budgetRemaining?: number;
  };

  @Column({ name: 'business_metrics', type: 'jsonb', default: '{}' })
  businessMetrics!: {
    conversionEvents?: Array<{
      event: string;
      value: number;
      timestamp: Date;
    }>;
    revenueAttribution?: number;
    userRetentionImpact?: number;
  };

  // Metadata
  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    experimentGroups?: string[];
    featureFlags?: Record<string, boolean>;
    sessionTags?: string[];
    internalNotes?: string;
    priorityLevel?: number;
    escalationHistory?: Array<{
      level: string;
      reason: string;
      timestamp: Date;
    }>;
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @ManyToOne(() => AIAgent, agent => agent.sessions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'agent_id' })
  agent!: AIAgent;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @OneToMany(() => AgentInteraction, interaction => interaction.session, { cascade: true })
  interactions!: AgentInteraction[];

  // Business Logic Methods
  updateActivity(): void {
    this.lastActivityAt = new Date();
    
    if (this.status === SessionStatus.IDLE) {
      this.status = SessionStatus.ACTIVE;
    }
  }

  addMessage(speaker: 'user' | 'agent', messageType: string, responseTime?: number): void {
    this.messageCount++;
    
    if (speaker === 'user') {
      this.userMessages++;
    } else {
      this.agentMessages++;
      
      if (responseTime) {
        // Update average response time
        const totalResponses = this.agentMessages;
        this.averageResponseTimeMs = Math.round(
          (this.averageResponseTimeMs * (totalResponses - 1) + responseTime) / totalResponses
        );
      }
    }

    // Add to conversation flow
    this.conversationFlow.push({
      timestamp: new Date(),
      speaker,
      messageType: messageType as any,
      responseTime
    });

    this.updateActivity();
  }

  addGenerationRequest(successful: boolean, processingTime: number): void {
    this.generationRequests++;
    this.totalProcessingTimeMs += processingTime;
    
    if (successful) {
      this.successfulGenerations++;
    } else {
      this.failedGenerations++;
    }
    
    this.updateActivity();
  }

  addDecision(decision: string, reasoning: string, confidence: number): void {
    this.decisionsMade.push({
      timestamp: new Date(),
      decision,
      reasoning,
      confidence
    });
    
    this.updateActivity();
  }

  addError(error: string, severity: 'low' | 'medium' | 'high', impactOnUser: boolean = true): void {
    this.errorsEncountered.push({
      timestamp: new Date(),
      error,
      severity,
      resolved: false,
      impactOnUser
    });
    
    this.updateActivity();
  }

  addCollaboratingAgent(agentId: string, role: AgentRole): void {
    this.collaboratingAgents.push({
      agentId,
      role,
      joinedAt: new Date(),
      contributionScore: 0
    });
  }

  removeCollaboratingAgent(agentId: string): void {
    const agent = this.collaboratingAgents.find(a => a.agentId === agentId);
    if (agent) {
      agent.leftAt = new Date();
    }
  }

  handoffToAgent(newAgentId: string, reason: string, context: Record<string, any>): void {
    this.handoffHistory.push({
      fromAgentId: this.agentId,
      toAgentId: newAgentId,
      reason,
      timestamp: new Date(),
      context,
      successful: false // Will be updated when handoff completes
    });
    
    this.status = SessionStatus.TRANSFERRED;
  }

  completeHandoff(successful: boolean): void {
    const lastHandoff = this.handoffHistory[this.handoffHistory.length - 1];
    if (lastHandoff) {
      lastHandoff.successful = successful;
    }
    
    if (successful) {
      this.status = SessionStatus.ACTIVE;
    } else {
      this.status = SessionStatus.ERROR;
    }
  }

  addUserFeedback(type: string, content: string, rating?: number, category?: string): void {
    this.userFeedback.push({
      timestamp: new Date(),
      type: type as any,
      content,
      rating,
      category
    });
    
    // Update user satisfaction if rating provided
    if (rating && type === 'rating') {
      const ratings = this.userFeedback.filter(f => f.rating !== undefined).map(f => f.rating!);
      this.userSatisfactionScore = ratings.reduce((sum, r) => sum + r, 0) / ratings.length;
    }
  }

  calculateEngagementScore(): void {
    let score = 0;
    
    // Message frequency (normalized)
    const sessionDurationHours = this.getTotalDurationHours();
    const messagesPerHour = sessionDurationHours > 0 ? this.messageCount / sessionDurationHours : 0;
    score += Math.min(1, messagesPerHour / 10) * 0.3;
    
    // Generation success rate
    const generationSuccessRate = this.generationRequests > 0 ? 
      this.successfulGenerations / this.generationRequests : 0;
    score += generationSuccessRate * 0.3;
    
    // Active vs idle time ratio
    const totalTime = this.activeTimeMs + this.idleTimeMs;
    const activeRatio = totalTime > 0 ? this.activeTimeMs / totalTime : 0;
    score += activeRatio * 0.2;
    
    // User satisfaction
    if (this.userSatisfactionScore) {
      score += (this.userSatisfactionScore / 5) * 0.2;
    }
    
    this.userEngagementScore = score;
  }

  calculateSessionQuality(): void {
    let score = 0;
    
    // Error rate (inverted)
    const errorRate = this.messageCount > 0 ? this.errorsEncountered.length / this.messageCount : 0;
    score += Math.max(0, 1 - errorRate * 5) * 0.3;
    
    // Response time (inverted and normalized)
    const responseTimeScore = Math.max(0, 1 - (this.averageResponseTimeMs / 30000)); // 30s max
    score += responseTimeScore * 0.2;
    
    // Goal achievement
    const achievedGoals = this.goalsAchieved.filter(g => g.achieved).length;
    const goalAchievementRate = this.goalsAchieved.length > 0 ? 
      achievedGoals / this.goalsAchieved.length : 0.5;
    score += goalAchievementRate * 0.3;
    
    // User satisfaction
    if (this.userSatisfactionScore) {
      score += (this.userSatisfactionScore / 5) * 0.2;
    }
    
    this.sessionQualityScore = score;
  }

  endSession(reason?: string): void {
    this.status = SessionStatus.COMPLETED;
    this.endedAt = new Date();
    
    if (this.startedAt) {
      this.totalDurationMs = this.endedAt.getTime() - this.startedAt.getTime();
    }
    
    // Calculate final metrics
    this.calculateEngagementScore();
    this.calculateSessionQuality();
    
    if (reason) {
      this.metadata = {
        ...this.metadata,
        endReason: reason
      };
    }
  }

  pauseSession(): void {
    this.status = SessionStatus.PAUSED;
    this.updateActivity();
  }

  resumeSession(): void {
    this.status = SessionStatus.ACTIVE;
    this.updateActivity();
  }

  getTotalDurationHours(): number {
    const endTime = this.endedAt || new Date();
    return (endTime.getTime() - this.startedAt.getTime()) / (1000 * 60 * 60);
  }

  getSuccessRate(): number {
    return this.generationRequests > 0 ? 
      (this.successfulGenerations / this.generationRequests) * 100 : 0;
  }

  addCost(computeCost: number, modelCost: number, storageCost: number): void {
    this.costTracking.computeCost += computeCost;
    this.costTracking.modelUsageCost += modelCost;
    this.costTracking.storageCost += storageCost;
    this.costTracking.totalCost = 
      this.costTracking.computeCost + 
      this.costTracking.modelUsageCost + 
      this.costTracking.storageCost;
  }

  getSessionSummary(): {
    basic: {
      sessionId: string;
      duration: string;
      status: SessionStatus;
      messageCount: number;
    };
    performance: {
      successRate: number;
      avgResponseTime: number;
      qualityScore?: number;
      engagementScore: number;
    };
    outcomes: {
      goalsAchieved: number;
      deliverablesCreated: number;
      userSatisfaction?: number;
      totalCost: number;
    };
    issues: {
      errorsCount: number;
      handoffsCount: number;
      recoveryActionsCount: number;
    };
  } {
    const durationMs = this.totalDurationMs || (Date.now() - this.startedAt.getTime());
    const durationStr = this.formatDuration(durationMs);
    
    return {
      basic: {
        sessionId: this.sessionId,
        duration: durationStr,
        status: this.status,
        messageCount: this.messageCount
      },
      performance: {
        successRate: this.getSuccessRate(),
        avgResponseTime: this.averageResponseTimeMs,
        qualityScore: this.sessionQualityScore,
        engagementScore: this.userEngagementScore
      },
      outcomes: {
        goalsAchieved: this.goalsAchieved.filter(g => g.achieved).length,
        deliverablesCreated: this.deliverablesCreated.length,
        userSatisfaction: this.userSatisfactionScore,
        totalCost: this.costTracking.totalCost
      },
      issues: {
        errorsCount: this.errorsEncountered.length,
        handoffsCount: this.handoffHistory.length,
        recoveryActionsCount: this.recoveryActions.length
      }
    };
  }

  private formatDuration(ms: number): string {
    const seconds = Math.floor(ms / 1000);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${remainingSeconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${remainingSeconds}s`;
    } else {
      return `${remainingSeconds}s`;
    }
  }

  isHealthy(): boolean {
    const hasLowErrorRate = this.errorsEncountered.length < 5;
    const hasGoodResponseTime = this.averageResponseTimeMs < 10000; // 10 seconds
    const hasPositiveFeedback = !this.userSatisfactionScore || this.userSatisfactionScore >= 3;
    
    return hasLowErrorRate && hasGoodResponseTime && hasPositiveFeedback;
  }

  needsAttention(): boolean {
    const hasHighErrorRate = this.errorsEncountered.length > 10;
    const hasSlowResponses = this.averageResponseTimeMs > 30000; // 30 seconds
    const hasNegativeFeedback = this.userSatisfactionScore && this.userSatisfactionScore < 2;
    const hasMultipleHandoffs = this.handoffHistory.length > 2;
    
    return hasHighErrorRate || hasSlowResponses || hasNegativeFeedback || hasMultipleHandoffs;
  }
}