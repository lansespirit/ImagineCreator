/**
 * @fileoverview AI Agent Entity
 * 
 * Core AI Agent system with specializations, capabilities, learning,
 * and orchestration for intelligent image generation workflows.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  JoinColumn,
  Index
} from 'typeorm';

import {
  AgentType,
  AgentStatus,
  AgentRole,
  LearningMode,
  EntityStatus,
  AIModel,
  ProcessingPriority
} from '@imagine-creator/shared';

import { User } from './user.entity';
import { AgentCapability } from './agent-capability.entity';
import { AgentSession } from './agent-session.entity';
import { AgentLearning } from './agent-learning.entity';
import { AgentConfiguration } from './agent-configuration.entity';

@Entity('ai_agents')
@Index(['type', 'status', 'isAvailable'])
@Index(['specialization', 'performanceScore'])
@Index(['createdBy', 'status'])
@Index(['role', 'isAvailable'])
export class AIAgent {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  // Basic Agent Information
  @Column({ type: 'varchar', length: 100 })
  name!: string;

  @Column({ type: 'varchar', length: 120, unique: true })
  identifier!: string; // Unique agent identifier

  @Column({ type: 'text' })
  description!: string;

  @Column({ type: 'enum', enum: AgentType })
  type!: AgentType;

  @Column({ type: 'enum', enum: AgentRole })
  role!: AgentRole;

  @Column({ type: 'enum', enum: AgentStatus, default: AgentStatus.INITIALIZING })
  status!: AgentStatus;

  // Specialization and Capabilities
  @Column({ type: 'varchar', length: 100 })
  specialization!: string; // e.g., "portrait_generation", "style_transfer"

  @Column({ name: 'primary_models', type: 'jsonb', default: '[]' })
  primaryModels!: AIModel[];

  @Column({ name: 'supported_formats', type: 'jsonb', default: '[]' })
  supportedFormats!: string[];

  @Column({ name: 'supported_resolutions', type: 'jsonb', default: '[]' })
  supportedResolutions!: Array<{ width: number; height: number; label: string }>;

  @Column({ name: 'capability_scores', type: 'jsonb', default: '{}' })
  capabilityScores!: {
    creativity: number;
    technical_quality: number;
    prompt_understanding: number;
    style_consistency: number;
    speed: number;
    cost_efficiency: number;
    user_satisfaction: number;
  };

  // Performance and Metrics
  @Column({ name: 'performance_score', type: 'decimal', precision: 4, scale: 3, default: 0.5 })
  performanceScore!: number;

  @Column({ name: 'success_rate', type: 'decimal', precision: 4, scale: 3, default: 0 })
  successRate!: number;

  @Column({ name: 'average_response_time', type: 'int', default: 0 })
  averageResponseTime!: number; // milliseconds

  @Column({ name: 'total_requests_handled', type: 'int', default: 0 })
  totalRequestsHandled!: number;

  @Column({ name: 'successful_requests', type: 'int', default: 0 })
  successfulRequests!: number;

  @Column({ name: 'failed_requests', type: 'int', default: 0 })
  failedRequests!: number;

  // Availability and Load Management
  @Column({ name: 'is_available', type: 'boolean', default: true })
  isAvailable!: boolean;

  @Column({ name: 'current_load', type: 'int', default: 0 })
  currentLoad!: number;

  @Column({ name: 'max_concurrent_requests', type: 'int', default: 5 })
  maxConcurrentRequests!: number;

  @Column({ name: 'queue_size', type: 'int', default: 0 })
  queueSize!: number;

  @Column({ name: 'max_queue_size', type: 'int', default: 100 })
  maxQueueSize!: number;

  @Column({ name: 'priority_level', type: 'enum', enum: ProcessingPriority, default: ProcessingPriority.NORMAL })
  priorityLevel!: ProcessingPriority;

  // Learning and Adaptation
  @Column({ name: 'learning_mode', type: 'enum', enum: LearningMode, default: LearningMode.ACTIVE })
  learningMode!: LearningMode;

  @Column({ name: 'learning_rate', type: 'decimal', precision: 4, scale: 4, default: 0.001 })
  learningRate!: number;

  @Column({ name: 'adaptation_threshold', type: 'decimal', precision: 4, scale: 3, default: 0.1 })
  adaptationThreshold!: number;

  @Column({ name: 'knowledge_base_size', type: 'int', default: 0 })
  knowledgeBaseSize!: number;

  @Column({ name: 'last_learning_update', type: 'timestamp', nullable: true })
  lastLearningUpdate?: Date;

  // Configuration and Behavior
  @Column({ name: 'behavior_parameters', type: 'jsonb', default: '{}' })
  behaviorParameters!: {
    creativity_level: number;
    risk_tolerance: number;
    response_style: 'conservative' | 'balanced' | 'aggressive';
    quality_vs_speed_preference: number; // 0 = speed, 1 = quality
    user_feedback_sensitivity: number;
    error_recovery_strategy: 'retry' | 'fallback' | 'escalate';
  };

  @Column({ name: 'decision_making_config', type: 'jsonb', default: '{}' })
  decisionMakingConfig!: {
    confidence_threshold: number;
    multi_model_consensus: boolean;
    quality_gates: Array<{
      metric: string;
      threshold: number;
      action: 'accept' | 'retry' | 'escalate';
    }>;
    fallback_strategies: string[];
  };

  // Health and Monitoring
  @Column({ name: 'health_status', type: 'enum', enum: EntityStatus, default: EntityStatus.ACTIVE })
  healthStatus!: EntityStatus;

  @Column({ name: 'last_health_check', type: 'timestamp', nullable: true })
  lastHealthCheck?: Date;

  @Column({ name: 'error_count_24h', type: 'int', default: 0 })
  errorCount24h!: number;

  @Column({ name: 'downtime_minutes_24h', type: 'int', default: 0 })
  downtimeMinutes24h!: number;

  @Column({ name: 'memory_usage_mb', type: 'int', nullable: true })
  memoryUsageMb?: number;

  @Column({ name: 'cpu_usage_percent', type: 'decimal', precision: 5, scale: 2, nullable: true })
  cpuUsagePercent?: number;

  // Collaboration and Communication
  @Column({ name: 'can_collaborate', type: 'boolean', default: false })
  canCollaborate!: boolean;

  @Column({ name: 'collaboration_protocols', type: 'jsonb', default: '[]' })
  collaborationProtocols!: string[];

  @Column({ name: 'communication_style', type: 'varchar', length: 50, default: 'professional' })
  communicationStyle!: string;

  @Column({ name: 'preferred_agents', type: 'jsonb', default: '[]' })
  preferredAgents!: string[]; // Agent IDs for collaboration

  // Security and Access Control
  @Column({ name: 'security_level', type: 'int', default: 1 })
  securityLevel!: number;

  @Column({ name: 'allowed_user_types', type: 'jsonb', default: '[]' })
  allowedUserTypes!: string[];

  @Column({ name: 'restricted_operations', type: 'jsonb', default: '[]' })
  restrictedOperations!: string[];

  @Column({ name: 'audit_level', type: 'varchar', length: 20, default: 'standard' })
  auditLevel!: string;

  // Version and Updates
  @Column({ type: 'varchar', length: 20, default: '1.0.0' })
  version!: string;

  @Column({ name: 'model_version', type: 'varchar', length: 50, nullable: true })
  modelVersion?: string;

  @Column({ name: 'last_updated_by', type: 'uuid', nullable: true })
  lastUpdatedBy?: string;

  @Column({ name: 'update_frequency', type: 'varchar', length: 20, default: 'weekly' })
  updateFrequency!: string;

  // Owner and Management
  @Column({ name: 'created_by', type: 'uuid' })
  createdBy!: string;

  @Column({ name: 'managed_by', type: 'uuid', nullable: true })
  managedBy?: string;

  @Column({ name: 'is_system_agent', type: 'boolean', default: false })
  isSystemAgent!: boolean;

  @Column({ name: 'is_shared', type: 'boolean', default: false })
  isShared!: boolean;

  // Metadata and Context
  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    deployment_environment: string;
    infrastructure_requirements: {
      min_memory_gb: number;
      min_cpu_cores: number;
      gpu_required: boolean;
      storage_gb: number;
    };
    training_data_info: {
      dataset_size: number;
      last_training_date: Date;
      training_quality_score: number;
    };
    business_context: {
      cost_per_request: number;
      revenue_generated: number;
      user_retention_impact: number;
    };
    experimental_features: string[];
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'created_by' })
  creator!: User;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'managed_by' })
  manager?: User;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'last_updated_by' })
  lastUpdater?: User;

  @OneToMany(() => AgentCapability, capability => capability.agent, { cascade: true })
  capabilities!: AgentCapability[];

  @OneToMany(() => AgentSession, session => session.agent)
  sessions!: AgentSession[];

  @OneToOne(() => AgentLearning, learning => learning.agent, { cascade: true })
  learning!: AgentLearning;

  @OneToOne(() => AgentConfiguration, config => config.agent, { cascade: true })
  configuration!: AgentConfiguration;

  // Business Logic Methods
  canAcceptRequest(): boolean {
    return this.isAvailable && 
           this.status === AgentStatus.ACTIVE &&
           this.healthStatus === EntityStatus.ACTIVE &&
           this.currentLoad < this.maxConcurrentRequests &&
           this.queueSize < this.maxQueueSize;
  }

  acceptRequest(): void {
    if (!this.canAcceptRequest()) {
      throw new Error('Agent cannot accept request at this time');
    }
    
    this.currentLoad++;
    this.queueSize++;
    this.totalRequestsHandled++;
  }

  completeRequest(success: boolean, responseTime: number): void {
    this.currentLoad = Math.max(0, this.currentLoad - 1);
    this.queueSize = Math.max(0, this.queueSize - 1);
    
    if (success) {
      this.successfulRequests++;
    } else {
      this.failedRequests++;
      this.errorCount24h++;
    }
    
    // Update average response time
    const totalRequests = this.successfulRequests + this.failedRequests;
    this.averageResponseTime = Math.round(
      (this.averageResponseTime * (totalRequests - 1) + responseTime) / totalRequests
    );
    
    // Update success rate
    this.successRate = this.successfulRequests / this.totalRequestsHandled;
    
    // Update performance score
    this.updatePerformanceScore();
  }

  updatePerformanceScore(): void {
    const successWeight = 0.4;
    const speedWeight = 0.2;
    const reliabilityWeight = 0.2;
    const capabilityWeight = 0.2;
    
    // Success rate component (0-1)
    const successComponent = this.successRate;
    
    // Speed component (normalized, faster = better)
    const speedComponent = Math.max(0, 1 - (this.averageResponseTime / 60000)); // 60s max
    
    // Reliability component (based on recent errors)
    const reliabilityComponent = Math.max(0, 1 - (this.errorCount24h / 100));
    
    // Capability component (average of all capability scores)
    const capabilityValues = Object.values(this.capabilityScores);
    const capabilityComponent = capabilityValues.length > 0 ? 
      capabilityValues.reduce((sum, score) => sum + score, 0) / capabilityValues.length : 0.5;
    
    this.performanceScore = 
      successComponent * successWeight +
      speedComponent * speedWeight +
      reliabilityComponent * reliabilityWeight +
      capabilityComponent * capabilityWeight;
  }

  updateCapabilityScore(capability: string, score: number): void {
    (this.capabilityScores as any)[capability] = Math.max(0, Math.min(1, score));
    this.updatePerformanceScore();
  }

  shouldTriggerLearning(): boolean {
    if (this.learningMode === LearningMode.DISABLED) return false;
    
    const timeSinceLastUpdate = this.lastLearningUpdate ? 
      Date.now() - this.lastLearningUpdate.getTime() : Infinity;
    
    // Trigger learning if performance drops below threshold or enough time has passed
    return this.performanceScore < this.adaptationThreshold || 
           timeSinceLastUpdate > (7 * 24 * 60 * 60 * 1000); // 7 days
  }

  updateHealthStatus(): void {
    const isHealthy = this.errorCount24h < 10 &&
                     this.downtimeMinutes24h < 60 &&
                     this.performanceScore > 0.3;
    
    this.healthStatus = isHealthy ? EntityStatus.ACTIVE : EntityStatus.DEGRADED;
    this.lastHealthCheck = new Date();
    
    // Auto-disable if too many issues
    if (this.errorCount24h > 50 || this.downtimeMinutes24h > 240) {
      this.status = AgentStatus.MAINTENANCE;
      this.isAvailable = false;
    }
  }

  canCollaborateWith(otherAgent: AIAgent): boolean {
    if (!this.canCollaborate || !otherAgent.canCollaborate) return false;
    
    // Check if agents have compatible capabilities
    const hasCommonProtocols = this.collaborationProtocols.some(protocol =>
      otherAgent.collaborationProtocols.includes(protocol)
    );
    
    // Check if this agent prefers working with the other
    const isPreferredPartner = this.preferredAgents.includes(otherAgent.id);
    
    // Check security compatibility
    const securityCompatible = Math.abs(this.securityLevel - otherAgent.securityLevel) <= 1;
    
    return hasCommonProtocols && securityCompatible && 
           (isPreferredPartner || this.preferredAgents.length === 0);
  }

  calculateOptimalLoad(): number {
    // Calculate optimal load based on performance metrics
    const baseLoad = this.maxConcurrentRequests;
    const performanceAdjustment = (this.performanceScore - 0.5) * 2; // -1 to 1
    const healthAdjustment = this.healthStatus === EntityStatus.ACTIVE ? 1 : 0.5;
    
    return Math.round(baseLoad * (1 + performanceAdjustment * 0.3) * healthAdjustment);
  }

  generateRecommendations(): Array<{
    type: string;
    priority: 'high' | 'medium' | 'low';
    description: string;
    expectedImpact: number;
  }> {
    const recommendations: any[] = [];
    
    // Performance recommendations
    if (this.performanceScore < 0.6) {
      recommendations.push({
        type: 'performance',
        priority: 'high',
        description: 'Consider retraining or parameter adjustment to improve performance',
        expectedImpact: 0.2
      });
    }
    
    // Load balancing recommendations
    if (this.currentLoad / this.maxConcurrentRequests > 0.8) {
      recommendations.push({
        type: 'scaling',
        priority: 'medium',
        description: 'Consider increasing concurrent request limit or adding agent instances',
        expectedImpact: 0.15
      });
    }
    
    // Learning recommendations
    if (this.shouldTriggerLearning()) {
      recommendations.push({
        type: 'learning',
        priority: 'medium',
        description: 'Agent would benefit from learning update based on recent performance',
        expectedImpact: 0.1
      });
    }
    
    // Health recommendations
    if (this.errorCount24h > 5) {
      recommendations.push({
        type: 'health',
        priority: 'high',
        description: 'Investigate recurring errors and implement fixes',
        expectedImpact: 0.25
      });
    }
    
    return recommendations;
  }

  activate(): void {
    this.status = AgentStatus.ACTIVE;
    this.isAvailable = true;
    this.healthStatus = EntityStatus.ACTIVE;
  }

  deactivate(reason?: string): void {
    this.status = AgentStatus.INACTIVE;
    this.isAvailable = false;
    
    if (reason) {
      this.metadata = {
        ...this.metadata,
        deactivation_reason: reason,
        deactivated_at: new Date()
      };
    }
  }

  enterMaintenance(): void {
    this.status = AgentStatus.MAINTENANCE;
    this.isAvailable = false;
  }

  getAgentSummary(): {
    basic: {
      name: string;
      type: AgentType;
      role: AgentRole;
      status: AgentStatus;
      specialization: string;
    };
    performance: {
      score: number;
      successRate: number;
      averageResponseTime: number;
      totalRequests: number;
    };
    availability: {
      isAvailable: boolean;
      currentLoad: number;
      maxLoad: number;
      queueSize: number;
    };
    health: {
      status: EntityStatus;
      errorCount24h: number;
      downtimeMinutes24h: number;
      lastHealthCheck?: Date;
    };
  } {
    return {
      basic: {
        name: this.name,
        type: this.type,
        role: this.role,
        status: this.status,
        specialization: this.specialization
      },
      performance: {
        score: this.performanceScore,
        successRate: this.successRate,
        averageResponseTime: this.averageResponseTime,
        totalRequests: this.totalRequestsHandled
      },
      availability: {
        isAvailable: this.isAvailable,
        currentLoad: this.currentLoad,
        maxLoad: this.maxConcurrentRequests,
        queueSize: this.queueSize
      },
      health: {
        status: this.healthStatus,
        errorCount24h: this.errorCount24h,
        downtimeMinutes24h: this.downtimeMinutes24h,
        lastHealthCheck: this.lastHealthCheck
      }
    };
  }

  resetDailyCounters(): void {
    this.errorCount24h = 0;
    this.downtimeMinutes24h = 0;
  }

  updateResourceUsage(memoryMb: number, cpuPercent: number): void {
    this.memoryUsageMb = memoryMb;
    this.cpuUsagePercent = cpuPercent;
  }
}