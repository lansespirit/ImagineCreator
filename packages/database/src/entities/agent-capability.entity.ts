/**
 * @fileoverview Agent Capability Entity
 * 
 * Detailed capability tracking for AI agents with proficiency levels,
 * learning progress, and performance metrics per capability.
 */
import 'reflect-metadata';

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index
} from 'typeorm';

import {
  CapabilityType,
  ProficiencyLevel,
  LearningStatus
} from '@imagine-creator/shared';

import { AIAgent } from './ai-agent.entity';

@Entity('agent_capabilities')
@Index(['agentId', 'capabilityType'])
@Index(['capabilityType', 'proficiencyLevel'])
@Index(['isActive', 'proficiencyScore'])
export class AgentCapability {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'agent_id', type: 'uuid' })
  agentId!: string;

  // Capability Definition
  @Column({ type: 'enum', enum: CapabilityType, name: 'capability_type' })
  capabilityType!: CapabilityType;

  @Column({ type: 'varchar', length: 100, name: 'capability_name' })
  capabilityName!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  category?: string;

  // Proficiency and Performance
  @Column({ type: 'enum', enum: ProficiencyLevel, name: 'proficiency_level' })
  proficiencyLevel!: ProficiencyLevel;

  @Column({ type: 'decimal', precision: 4, scale: 3, name: 'proficiency_score' })
  proficiencyScore!: number; // 0.0 to 1.0

  @Column({ type: 'decimal', precision: 4, scale: 3, name: 'confidence_score' })
  confidenceScore!: number; // How confident the agent is in this capability

  @Column({ type: 'jsonb', name: 'performance_history', default: '[]' })
  performanceHistory!: Array<{
    timestamp: Date;
    score: number;
    taskType: string;
    context?: Record<string, any>;
  }>;

  // Usage Statistics
  @Column({ type: 'int', name: 'times_used', default: 0 })
  timesUsed!: number;

  @Column({ type: 'int', name: 'success_count', default: 0 })
  successCount!: number;

  @Column({ type: 'int', name: 'failure_count', default: 0 })
  failureCount!: number;

  @Column({ type: 'int', name: 'average_execution_time', default: 0 })
  averageExecutionTime!: number; // milliseconds

  @Column({ type: 'decimal', precision: 4, scale: 3, name: 'best_performance_score', default: 0 })
  bestPerformanceScore!: number;

  @Column({ type: 'decimal', precision: 4, scale: 3, name: 'worst_performance_score', default: 1 })
  worstPerformanceScore!: number;

  // Learning and Improvement
  @Column('enum', { name: 'learning_status', enum: LearningStatus, enumName: 'LearningStatus', default: LearningStatus.STABLE })
  learningStatus!: LearningStatus;

  @Column('decimal', { name: 'learning_progress', precision: 4, scale: 3, default: 0 })
  learningProgress!: number; // Progress towards next proficiency level

  @Column('int', { name: 'training_examples_count', default: 0 })
  trainingExamplesCount!: number;

  @Column('timestamp', { name: 'last_training_date', nullable: true })
  lastTrainingDate?: Date;

  @Column('decimal', { name: 'improvement_rate', precision: 6, scale: 5, default: 0 })
  improvementRate!: number; // Rate of score improvement per training session

  // Capability Configuration
  @Column('jsonb', { name: 'parameters', default: '{}' })
  parameters!: {
    qualityThreshold?: number;
    timeoutMs?: number;
    retryAttempts?: number;
    fallbackStrategies?: string[];
    optimizationLevel?: 'speed' | 'quality' | 'balanced';
    resourceRequirements?: {
      memoryMb: number;
      cpuCores: number;
      gpuRequired: boolean;
    };
  };

  @Column('jsonb', { name: 'constraints', default: '{}' })
  constraints!: {
    maxInputSize?: number;
    supportedFormats?: string[];
    minQualityScore?: number;
    maxProcessingTime?: number;
    requiredModels?: string[];
    incompatibleCapabilities?: string[];
  };

  // Dependencies and Prerequisites
  @Column('jsonb', { name: 'prerequisite_capabilities', default: '[]' })
  prerequisiteCapabilities!: Array<{
    capabilityType: CapabilityType;
    minimumLevel: ProficiencyLevel;
    required: boolean;
  }>;

  @Column('jsonb', { name: 'dependent_capabilities', default: '[]' })
  dependentCapabilities!: CapabilityType[];

  @Column('jsonb', { name: 'synergistic_capabilities', default: '[]' })
  synergisticCapabilities!: Array<{
    capabilityType: CapabilityType;
    synergyScore: number; // How much this capability enhances the other
  }>;

  // Quality and Validation
  @Column('jsonb', { name: 'quality_metrics', default: '{}' })
  qualityMetrics!: {
    accuracy?: number;
    precision?: number;
    recall?: number;
    f1Score?: number;
    userSatisfaction?: number;
    technicalQuality?: number;
    creativityScore?: number;
    consistencyScore?: number;
  };

  @Column('jsonb', { name: 'validation_results', default: '{}' })
  validationResults!: {
    lastValidated?: Date;
    testsPassed?: number;
    testsTotal?: number;
    benchmarkScore?: number;
    validationStatus: 'passed' | 'failed' | 'pending' | 'not_tested';
    issues?: Array<{
      type: string;
      severity: 'low' | 'medium' | 'high';
      description: string;
    }>;
  };

  // Availability and Status
  @Column('boolean', { name: 'is_active', default: true })
  isActive!: boolean;

  @Column('boolean', { name: 'is_experimental', default: false })
  isExperimental!: boolean;

  @Column('boolean', { name: 'requires_human_approval', default: false })
  requiresHumanApproval!: boolean;

  @Column('boolean', { name: 'auto_improvement_enabled', default: true })
  autoImprovementEnabled!: boolean;

  // Context and Environment
  @Column('jsonb', { name: 'supported_contexts', default: '[]' })
  supportedContexts!: Array<{
    context: string;
    proficiencyMultiplier: number;
    notes?: string;
  }>;

  @Column('jsonb', { name: 'optimal_conditions', default: '{}' })
  optimalConditions!: {
    dataSize?: { min: number; max: number };
    complexity?: 'low' | 'medium' | 'high';
    timeOfDay?: string[];
    systemLoad?: 'low' | 'medium' | 'high';
    userExperience?: 'beginner' | 'intermediate' | 'expert';
  };

  // Cost and Resource Information
  @Column('jsonb', { name: 'resource_cost', default: '{}' })
  resourceCost!: {
    computeUnitsPerUse: number;
    memoryMbPerUse: number;
    estimatedCostUsd: number;
    energyConsumptionWh?: number;
  };

  @Column('jsonb', { name: 'roi_metrics', default: '{}' })
  roiMetrics!: {
    valueGenerated?: number;
    costSavings?: number;
    userRetentionImpact?: number;
    revenueImpact?: number;
  };

  // Metadata and Tracking
  @Column('varchar', { name: 'version', length: 20, default: '1.0.0' })
  version!: string;

  @Column('boolean', { name: 'created_by_training', default: false })
  createdByTraining!: boolean;

  @Column('varchar', { name: 'source_model', length: 100, nullable: true })
  sourceModel?: string;

  @Column('jsonb', { default: '{}' })
  metadata!: {
    trainingDataset?: string;
    modelArchitecture?: string;
    hyperparameters?: Record<string, any>;
    benchmarkComparisons?: Record<string, number>;
    expertAssessments?: Array<{
      expert: string;
      score: number;
      notes: string;
      date: Date;
    }>;
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @ManyToOne(() => AIAgent, agent => agent.capabilities, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'agent_id' })
  agent!: AIAgent;

  // Business Logic Methods
  getSuccessRate(): number {
    return this.timesUsed > 0 ? (this.successCount / this.timesUsed) * 100 : 0;
  }

  updatePerformance(success: boolean, executionTime: number, score?: number): void {
    this.timesUsed++;
    
    if (success) {
      this.successCount++;
      if (score !== undefined) {
        this.addPerformanceRecord(score, 'execution');
        this.updateProficiencyScore(score);
      }
    } else {
      this.failureCount++;
    }
    
    // Update average execution time
    this.averageExecutionTime = Math.round(
      (this.averageExecutionTime * (this.timesUsed - 1) + executionTime) / this.timesUsed
    );
  }

  addPerformanceRecord(score: number, taskType: string, context?: Record<string, any>): void {
    this.performanceHistory.push({
      timestamp: new Date(),
      score,
      taskType,
      context
    });
    
    // Keep only last 100 records
    if (this.performanceHistory.length > 100) {
      this.performanceHistory = this.performanceHistory.slice(-100);
    }
    
    // Update best/worst scores
    if (score > this.bestPerformanceScore) {
      this.bestPerformanceScore = score;
    }
    if (score < this.worstPerformanceScore) {
      this.worstPerformanceScore = score;
    }
  }

  updateProficiencyScore(newScore: number): void {
    // Weighted average with recent performance having more influence
    const alpha = 0.1; // Learning rate
    this.proficiencyScore = this.proficiencyScore * (1 - alpha) + newScore * alpha;
    
    // Update proficiency level based on score
    this.updateProficiencyLevel();
    
    // Update learning progress
    this.calculateLearningProgress();
  }

  private updateProficiencyLevel(): void {
    const score = this.proficiencyScore;
    
    if (score >= 0.95) {
      this.proficiencyLevel = ProficiencyLevel.MASTER;
    } else if (score >= 0.8) {
      this.proficiencyLevel = ProficiencyLevel.EXPERT;
    } else if (score >= 0.65) {
      this.proficiencyLevel = ProficiencyLevel.ADVANCED;
    } else if (score >= 0.5) {
      this.proficiencyLevel = ProficiencyLevel.INTERMEDIATE;
    } else if (score >= 0.35) {
      this.proficiencyLevel = ProficiencyLevel.BEGINNER;
    } else if (score >= 0.2) {
      this.proficiencyLevel = ProficiencyLevel.BASIC;
    } else {
      this.proficiencyLevel = ProficiencyLevel.NOVICE;
    }
  }

  private calculateLearningProgress(): void {
    const levelThresholds = {
      [ProficiencyLevel.NOVICE]: 0.2,
      [ProficiencyLevel.BASIC]: 0.35,
      [ProficiencyLevel.BEGINNER]: 0.5,
      [ProficiencyLevel.INTERMEDIATE]: 0.65,
      [ProficiencyLevel.ADVANCED]: 0.8,
      [ProficiencyLevel.EXPERT]: 0.95,
      [ProficiencyLevel.MASTER]: 1.0
    };
    
    const currentThreshold = levelThresholds[this.proficiencyLevel];
    const nextLevel = this.getNextProficiencyLevel();
    
    if (nextLevel) {
      const nextThreshold = levelThresholds[nextLevel];
      const progressRange = nextThreshold - currentThreshold;
      const currentProgress = this.proficiencyScore - currentThreshold;
      
      this.learningProgress = Math.max(0, Math.min(1, currentProgress / progressRange));
    } else {
      this.learningProgress = 1; // Already at maximum level
    }
  }

  private getNextProficiencyLevel(): ProficiencyLevel | null {
    switch (this.proficiencyLevel) {
      case ProficiencyLevel.NOVICE:
        return ProficiencyLevel.BASIC;
      case ProficiencyLevel.BASIC:
        return ProficiencyLevel.BEGINNER;
      case ProficiencyLevel.BEGINNER:
        return ProficiencyLevel.INTERMEDIATE;
      case ProficiencyLevel.INTERMEDIATE:
        return ProficiencyLevel.ADVANCED;
      case ProficiencyLevel.ADVANCED:
        return ProficiencyLevel.EXPERT;
      case ProficiencyLevel.EXPERT:
        return ProficiencyLevel.MASTER;
      case ProficiencyLevel.MASTER:
        return null;
      default:
        return null;
    }
  }

  needsImprovement(): boolean {
    const hasLowSuccess = this.getSuccessRate() < 70;
    const hasLowProficiency = this.proficiencyScore < 0.6;
    const hasHighFailureRate = this.failureCount / Math.max(1, this.timesUsed) > 0.3;
    
    return hasLowSuccess || hasLowProficiency || hasHighFailureRate;
  }

  canBeUsedFor(context: string): boolean {
    if (!this.isActive) return false;
    
    const supportedContext = this.supportedContexts.find(c => c.context === context);
    return supportedContext !== undefined || this.supportedContexts.length === 0;
  }

  getProficiencyMultiplier(context: string): number {
    const supportedContext = this.supportedContexts.find(c => c.context === context);
    return supportedContext?.proficiencyMultiplier || 1.0;
  }

  getEffectiveProficiency(context?: string): number {
    const baseScore = this.proficiencyScore;
    const multiplier = context ? this.getProficiencyMultiplier(context) : 1.0;
    const confidenceAdjustment = this.confidenceScore * 0.1; // Small boost for confidence
    
    return Math.min(1.0, baseScore * multiplier + confidenceAdjustment);
  }

  calculateROI(): number {
    const valueGenerated = this.roiMetrics.valueGenerated || 0;
    const costs = this.resourceCost.estimatedCostUsd * this.timesUsed;
    
    return costs > 0 ? ((valueGenerated - costs) / costs) * 100 : 0;
  }

  generateImprovementPlan(): Array<{
    action: string;
    priority: 'high' | 'medium' | 'low';
    expectedImprovement: number;
    estimatedCost: number;
    timeframe: string;
  }> {
    const plan: any[] = [];
    
    if (this.proficiencyScore < 0.6) {
      plan.push({
        action: 'Intensive training on weak areas',
        priority: 'high',
        expectedImprovement: 0.2,
        estimatedCost: 1000,
        timeframe: '2-4 weeks'
      });
    }
    
    if (this.getSuccessRate() < 80) {
      plan.push({
        action: 'Error analysis and parameter tuning',
        priority: 'high',
        expectedImprovement: 0.15,
        estimatedCost: 500,
        timeframe: '1-2 weeks'
      });
    }
    
    if (this.averageExecutionTime > 30000) { // 30 seconds
      plan.push({
        action: 'Performance optimization',
        priority: 'medium',
        expectedImprovement: 0.1,
        estimatedCost: 750,
        timeframe: '1-3 weeks'
      });
    }
    
    if (this.trainingExamplesCount < 1000) {
      plan.push({
        action: 'Expand training dataset',
        priority: 'medium',
        expectedImprovement: 0.12,
        estimatedCost: 2000,
        timeframe: '3-6 weeks'
      });
    }
    
    return plan;
  }

  updateQualityMetrics(metrics: Partial<typeof this.qualityMetrics>): void {
    this.qualityMetrics = {
      ...this.qualityMetrics,
      ...metrics
    };
  }

  runValidation(tests: Array<{ name: string; passed: boolean; score?: number }>): void {
    const passed = tests.filter(test => test.passed).length;
    const total = tests.length;
    const averageScore = tests
      .filter(test => test.score !== undefined)
      .reduce((sum, test) => sum + (test.score || 0), 0) / tests.length;
    
    this.validationResults = {
      ...this.validationResults,
      lastValidated: new Date(),
      testsPassed: passed,
      testsTotal: total,
      benchmarkScore: averageScore,
      validationStatus: passed === total ? 'passed' : 'failed'
    };
  }

  getCapabilitySummary(): {
    name: string;
    type: CapabilityType;
    level: ProficiencyLevel;
    score: number;
    successRate: number;
    usage: number;
    status: {
      active: boolean;
      experimental: boolean;
      needsImprovement: boolean;
    };
    performance: {
      avgExecutionTime: number;
      bestScore: number;
      roi: number;
    };
  } {
    return {
      name: this.capabilityName,
      type: this.capabilityType,
      level: this.proficiencyLevel,
      score: this.proficiencyScore,
      successRate: this.getSuccessRate(),
      usage: this.timesUsed,
      status: {
        active: this.isActive,
        experimental: this.isExperimental,
        needsImprovement: this.needsImprovement()
      },
      performance: {
        avgExecutionTime: this.averageExecutionTime,
        bestScore: this.bestPerformanceScore,
        roi: this.calculateROI()
      }
    };
  }

  hasSynergyWith(otherCapability: CapabilityType): number {
    const synergy = this.synergisticCapabilities.find(s => s.capabilityType === otherCapability);
    return synergy ? synergy.synergyScore : 0;
  }

  meetsPrerequisites(availableCapabilities: CapabilityType[]): boolean {
    return this.prerequisiteCapabilities.every(prereq => {
      if (!prereq.required) return true;
      return availableCapabilities.includes(prereq.capabilityType);
    });
  }
}