/**
 * @fileoverview Agent Learning Entity
 * 
 * Machine learning and adaptation tracking for AI agents with
 * performance analysis, model updates, and knowledge management.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
  Index
} from 'typeorm';

import {
  LearningMode,
  LearningStatus,
  ModelUpdateType
} from '@imagine-creator/shared';

import { AIAgent } from './ai-agent.entity';

@Entity('agent_learning')
@Index(['agentId'], { unique: true })
@Index(['learningStatus', 'updatedAt'])
export class AgentLearning {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'agent_id', type: 'uuid', unique: true })
  agentId!: string;

  // Learning Configuration
  @Column({ name: 'learning_mode', type: 'enum', enum: LearningMode })
  learningMode!: LearningMode;

  @Column({ name: 'learning_status', type: 'enum', enum: LearningStatus })
  learningStatus!: LearningStatus;

  @Column({ name: 'learning_rate', type: 'decimal', precision: 6, scale: 5 })
  learningRate!: number;

  @Column({ name: 'adaptation_threshold', type: 'decimal', precision: 4, scale: 3 })
  adaptationThreshold!: number;

  @Column({ name: 'learning_frequency', type: 'varchar', length: 20 })
  learningFrequency!: string; // 'continuous', 'daily', 'weekly', 'monthly'

  // Performance Tracking
  @Column({ name: 'baseline_performance', type: 'decimal', precision: 4, scale: 3 })
  baselinePerformance!: number;

  @Column({ name: 'current_performance', type: 'decimal', precision: 4, scale: 3 })
  currentPerformance!: number;

  @Column({ name: 'performance_history', type: 'jsonb', default: '[]' })
  performanceHistory!: Array<{
    timestamp: Date;
    performance: number;
    context: string;
    sampleSize: number;
    confidence: number;
  }>;

  @Column({ name: 'performance_trend', type: 'varchar', length: 20 })
  performanceTrend!: 'improving' | 'stable' | 'declining' | 'volatile';

  // Learning Data Management
  @Column({ name: 'training_examples_count', type: 'int', default: 0 })
  trainingExamplesCount!: number;

  @Column({ name: 'positive_examples', type: 'int', default: 0 })
  positiveExamples!: number;

  @Column({ name: 'negative_examples', type: 'int', default: 0 })
  negativeExamples!: number;

  @Column({ name: 'data_quality_score', type: 'decimal', precision: 4, scale: 3, default: 0.5 })
  dataQualityScore!: number;

  @Column({ name: 'data_diversity_score', type: 'decimal', precision: 4, scale: 3, default: 0.5 })
  dataDiversityScore!: number;

  // Model Updates and Versions
  @Column({ name: 'model_version', type: 'varchar', length: 50 })
  modelVersion!: string;

  @Column({ name: 'last_model_update', type: 'timestamp', nullable: true })
  lastModelUpdate?: Date;

  @Column({ name: 'update_history', type: 'jsonb', default: '[]' })
  updateHistory!: Array<{
    version: string;
    updateType: ModelUpdateType;
    timestamp: Date;
    performanceBefore: number;
    performanceAfter: number;
    dataUsed: number;
    improvements: string[];
    issues: string[];
    rollbackAvailable: boolean;
  }>;

  @Column({ name: 'pending_updates', type: 'jsonb', default: '[]' })
  pendingUpdates!: Array<{
    updateType: ModelUpdateType;
    priority: 'low' | 'medium' | 'high';
    scheduledFor: Date;
    estimatedDuration: number;
    expectedImprovement: number;
    riskLevel: 'low' | 'medium' | 'high';
  }>;

  // Learning Insights and Patterns
  @Column({ name: 'learned_patterns', type: 'jsonb', default: '[]' })
  learnedPatterns!: Array<{
    pattern: string;
    confidence: number;
    occurrences: number;
    context: string;
    utility: number;
    lastSeen: Date;
  }>;

  @Column({ name: 'knowledge_gaps', type: 'jsonb', default: '[]' })
  knowledgeGaps!: Array<{
    area: string;
    severity: 'low' | 'medium' | 'high';
    impact: number;
    examples: string[];
    suggestedTraining: string;
    priority: number;
  }>;

  @Column({ name: 'learning_insights', type: 'jsonb', default: '[]' })
  learningInsights!: Array<{
    insight: string;
    category: string;
    confidence: number;
    actionable: boolean;
    timestamp: Date;
    source: 'performance_analysis' | 'user_feedback' | 'error_analysis' | 'pattern_recognition';
  }>;

  // Feedback and Corrections
  @Column({ name: 'feedback_received', type: 'int', default: 0 })
  feedbackReceived!: number;

  @Column({ name: 'corrections_applied', type: 'int', default: 0 })
  correctionsApplied!: number;

  @Column({ name: 'feedback_categories', type: 'jsonb', default: '{}' })
  feedbackCategories!: {
    quality_issues: number;
    accuracy_problems: number;
    style_preferences: number;
    usability_feedback: number;
    performance_concerns: number;
    feature_requests: number;
  };

  @Column({ name: 'correction_success_rate', type: 'decimal', precision: 4, scale: 3, default: 0 })
  correctionSuccessRate!: number;

  // Adaptation Strategies
  @Column({ name: 'active_strategies', type: 'jsonb', default: '[]' })
  activeStrategies!: Array<{
    strategy: string;
    description: string;
    effectiveness: number;
    activeSince: Date;
    parameters: Record<string, any>;
    outcomes: Array<{
      metric: string;
      beforeValue: number;
      afterValue: number;
      improvement: number;
    }>;
  }>;

  @Column({ name: 'strategy_experiments', type: 'jsonb', default: '[]' })
  strategyExperiments!: Array<{
    experimentId: string;
    strategy: string;
    hypothesis: string;
    startDate: Date;
    endDate?: Date;
    status: 'running' | 'completed' | 'cancelled';
    results?: {
      successful: boolean;
      improvement: number;
      sideEffects: string[];
      recommendation: 'adopt' | 'modify' | 'reject';
    };
  }>;

  // Continuous Learning Metrics
  @Column({ name: 'learning_velocity', type: 'decimal', precision: 6, scale: 5, default: 0 })
  learningVelocity!: number; // Rate of performance improvement per training cycle

  @Column({ name: 'adaptation_speed', type: 'decimal', precision: 6, scale: 5, default: 0 })
  adaptationSpeed!: number; // How quickly agent adapts to new patterns

  @Column({ name: 'knowledge_retention', type: 'decimal', precision: 4, scale: 3, default: 1 })
  knowledgeRetention!: number; // How well agent retains learned knowledge

  @Column({ name: 'transfer_learning_score', type: 'decimal', precision: 4, scale: 3, default: 0 })
  transferLearningScore!: number; // Ability to apply learning across domains

  // Resource and Cost Tracking
  @Column({ name: 'training_cost_total', type: 'decimal', precision: 12, scale: 6, default: 0 })
  trainingCostTotal!: number;

  @Column({ name: 'training_cost_current_cycle', type: 'decimal', precision: 10, scale: 6, default: 0 })
  trainingCostCurrentCycle!: number;

  @Column({ name: 'compute_hours_used', type: 'decimal', precision: 10, scale: 3, default: 0 })
  computeHoursUsed!: number;

  @Column({ name: 'training_efficiency', type: 'decimal', precision: 6, scale: 5, default: 0 })
  trainingEfficiency!: number; // Performance improvement per dollar spent

  // Quality Assurance
  @Column({ name: 'validation_scores', type: 'jsonb', default: '{}' })
  validationScores!: {
    accuracy?: number;
    precision?: number;
    recall?: number;
    f1Score?: number;
    robustness?: number;
    consistency?: number;
    generalization?: number;
  };

  @Column({ name: 'test_results', type: 'jsonb', default: '[]' })
  testResults!: Array<{
    testType: string;
    timestamp: Date;
    score: number;
    passed: boolean;
    details: Record<string, any>;
    recommendations: string[];
  }>;

  @Column({ name: 'overfitting_risk', type: 'decimal', precision: 4, scale: 3, default: 0 })
  overfittingRisk!: number;

  @Column({ name: 'generalization_ability', type: 'decimal', precision: 4, scale: 3, default: 0.5 })
  generalizationAbility!: number;

  // Learning Schedule and Planning
  @Column({ name: 'next_training_scheduled', type: 'timestamp', nullable: true })
  nextTrainingScheduled?: Date;

  @Column({ name: 'training_duration_estimate', type: 'int', nullable: true })
  trainingDurationEstimate?: number; // minutes

  @Column({ name: 'learning_goals', type: 'jsonb', default: '[]' })
  learningGoals!: Array<{
    goal: string;
    priority: 'low' | 'medium' | 'high';
    targetValue: number;
    currentValue: number;
    deadline?: Date;
    strategy: string;
    progress: number;
  }>;

  // Metadata and Configuration
  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    learningFramework?: string;
    hyperparameters?: Record<string, any>;
    dataSourceConfiguration?: Record<string, any>;
    optimizationSettings?: Record<string, any>;
    experimentalFeatures?: string[];
    expertAnnotations?: Array<{
      expert: string;
      annotation: string;
      confidence: number;
      date: Date;
    }>;
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @OneToOne(() => AIAgent, agent => agent.learning, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'agent_id' })
  agent!: AIAgent;

  // Business Logic Methods
  updatePerformance(newPerformance: number, context: string, sampleSize: number): void {
    // Add to history
    this.performanceHistory.push({
      timestamp: new Date(),
      performance: newPerformance,
      context,
      sampleSize,
      confidence: this.calculateConfidence(sampleSize)
    });

    // Keep only last 100 records
    if (this.performanceHistory.length > 100) {
      this.performanceHistory = this.performanceHistory.slice(-100);
    }

    // Update current performance
    this.currentPerformance = newPerformance;

    // Update trend
    this.updatePerformanceTrend();

    // Calculate learning velocity
    this.calculateLearningVelocity();
  }

  private calculateConfidence(sampleSize: number): number {
    // Simple confidence calculation based on sample size
    return Math.min(1, Math.log(sampleSize + 1) / Math.log(1000));
  }

  private updatePerformanceTrend(): void {
    if (this.performanceHistory.length < 5) {
      this.performanceTrend = 'stable';
      return;
    }

    const recent = this.performanceHistory.slice(-5);
    const scores = recent.map(r => r.performance);
    
    // Calculate linear trend
    const n = scores.length;
    const sumX = (n * (n - 1)) / 2;
    const sumY = scores.reduce((sum, score) => sum + score, 0);
    const sumXY = scores.reduce((sum, score, i) => sum + (i * score), 0);
    const sumX2 = (n * (n - 1) * (2 * n - 1)) / 6;
    
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const variance = scores.reduce((sum, score) => {
      const mean = sumY / n;
      return sum + Math.pow(score - mean, 2);
    }, 0) / n;

    if (Math.abs(slope) < 0.01) {
      this.performanceTrend = 'stable';
    } else if (slope > 0.01) {
      this.performanceTrend = variance > 0.05 ? 'volatile' : 'improving';
    } else {
      this.performanceTrend = variance > 0.05 ? 'volatile' : 'declining';
    }
  }

  private calculateLearningVelocity(): void {
    if (this.performanceHistory.length < 2) {
      this.learningVelocity = 0;
      return;
    }

    const recent = this.performanceHistory.slice(-10);
    if (recent.length < 2) return;

    const firstPerf = recent[0].performance;
    const lastPerf = recent[recent.length - 1].performance;
    const timeSpan = recent[recent.length - 1].timestamp.getTime() - recent[0].timestamp.getTime();
    const timeSpanHours = timeSpan / (1000 * 60 * 60);

    this.learningVelocity = timeSpanHours > 0 ? (lastPerf - firstPerf) / timeSpanHours : 0;
  }

  addTrainingData(positive: number, negative: number, qualityScore: number): void {
    this.positiveExamples += positive;
    this.negativeExamples += negative;
    this.trainingExamplesCount += (positive + negative);
    
    // Update data quality score (weighted average)
    const totalData = this.trainingExamplesCount;
    const newDataWeight = (positive + negative) / totalData;
    this.dataQualityScore = this.dataQualityScore * (1 - newDataWeight) + qualityScore * newDataWeight;
  }

  addFeedback(category: keyof typeof this.feedbackCategories, successful: boolean = true): void {
    this.feedbackReceived++;
    this.feedbackCategories[category]++;
    
    if (successful) {
      this.correctionsApplied++;
    }
    
    this.correctionSuccessRate = this.correctionsApplied / this.feedbackReceived;
  }

  shouldTriggerLearning(): boolean {
    if (this.learningMode === LearningMode.DISABLED) return false;
    
    // Performance-based trigger
    const performanceGap = this.baselinePerformance - this.currentPerformance;
    if (performanceGap > this.adaptationThreshold) return true;
    
    // Time-based trigger
    const timeSinceLastUpdate = this.lastModelUpdate ? 
      Date.now() - this.lastModelUpdate.getTime() : Infinity;
    
    const updateIntervals = {
      'continuous': 24 * 60 * 60 * 1000, // 1 day
      'daily': 24 * 60 * 60 * 1000,
      'weekly': 7 * 24 * 60 * 60 * 1000,
      'monthly': 30 * 24 * 60 * 60 * 1000
    };
    
    const interval = updateIntervals[this.learningFrequency as keyof typeof updateIntervals] || updateIntervals.weekly;
    
    return timeSinceLastUpdate > interval;
  }

  addLearningInsight(
    insight: string,
    category: string,
    confidence: number,
    actionable: boolean,
    source: 'performance_analysis' | 'user_feedback' | 'error_analysis' | 'pattern_recognition'
  ): void {
    this.learningInsights.push({
      insight,
      category,
      confidence,
      actionable,
      timestamp: new Date(),
      source
    });

    // Keep only most recent 50 insights
    if (this.learningInsights.length > 50) {
      this.learningInsights = this.learningInsights.slice(-50);
    }
  }

  addKnowledgeGap(
    area: string,
    severity: 'low' | 'medium' | 'high',
    impact: number,
    examples: string[],
    suggestedTraining: string
  ): void {
    const priority = severity === 'high' ? 3 : severity === 'medium' ? 2 : 1;
    
    this.knowledgeGaps.push({
      area,
      severity,
      impact,
      examples,
      suggestedTraining,
      priority: priority * impact
    });

    // Sort by priority
    this.knowledgeGaps.sort((a, b) => b.priority - a.priority);
    
    // Keep only top 20 gaps
    if (this.knowledgeGaps.length > 20) {
      this.knowledgeGaps = this.knowledgeGaps.slice(0, 20);
    }
  }

  startLearningCycle(updateType: ModelUpdateType, estimatedDuration: number): void {
    this.learningStatus = LearningStatus.LEARNING;
    this.trainingCostCurrentCycle = 0;
    
    // Schedule next training
    const now = new Date();
    this.nextTrainingScheduled = new Date(now.getTime() + estimatedDuration * 60 * 1000);
  }

  completeLearningCycle(
    newVersion: string,
    performanceAfter: number,
    improvements: string[],
    issues: string[],
    costIncurred: number
  ): void {
    const performanceBefore = this.currentPerformance;
    
    // Update performance
    this.currentPerformance = performanceAfter;
    
    // Add to update history
    this.updateHistory.push({
      version: newVersion,
      updateType: ModelUpdateType.INCREMENTAL, // Default, should be passed as parameter
      timestamp: new Date(),
      performanceBefore,
      performanceAfter,
      dataUsed: this.trainingExamplesCount,
      improvements,
      issues,
      rollbackAvailable: true
    });

    // Update costs
    this.trainingCostTotal += costIncurred;
    this.trainingCostCurrentCycle = costIncurred;
    
    // Update model version
    this.modelVersion = newVersion;
    this.lastModelUpdate = new Date();
    
    // Update status
    this.learningStatus = LearningStatus.STABLE;
    
    // Calculate training efficiency
    const performanceImprovement = performanceAfter - performanceBefore;
    this.trainingEfficiency = costIncurred > 0 ? performanceImprovement / costIncurred : 0;
  }

  addValidationResults(scores: Partial<typeof this.validationScores>): void {
    this.validationScores = {
      ...this.validationScores,
      ...scores
    };
    
    // Update overfitting risk based on validation scores
    this.calculateOverfittingRisk();
    
    // Update generalization ability
    this.generalizationAbility = this.validationScores.generalization || 0.5;
  }

  private calculateOverfittingRisk(): void {
    const { accuracy, generalization } = this.validationScores;
    
    if (accuracy && generalization) {
      // High accuracy but low generalization indicates overfitting
      const gap = accuracy - generalization;
      this.overfittingRisk = Math.max(0, Math.min(1, gap));
    }
  }

  generateLearningReport(): {
    performance: {
      current: number;
      trend: string;
      improvement: number;
      velocity: number;
    };
    data: {
      totalExamples: number;
      quality: number;
      diversity: number;
      balance: number;
    };
    learning: {
      status: LearningStatus;
      mode: LearningMode;
      efficiency: number;
      retention: number;
    };
    insights: {
      patterns: number;
      gaps: number;
      actionableInsights: number;
      topRecommendations: string[];
    };
    costs: {
      total: number;
      efficiency: number;
      roi: number;
    };
  } {
    const performanceImprovement = this.currentPerformance - this.baselinePerformance;
    const dataBalance = this.trainingExamplesCount > 0 ? 
      Math.min(this.positiveExamples, this.negativeExamples) / this.trainingExamplesCount : 0;
    
    const actionableInsights = this.learningInsights.filter(i => i.actionable).length;
    const topRecommendations = this.knowledgeGaps
      .slice(0, 3)
      .map(gap => gap.suggestedTraining);
    
    const roi = this.trainingCostTotal > 0 ? 
      (performanceImprovement * 1000) / this.trainingCostTotal : 0; // Assuming $1000 value per 1.0 performance

    return {
      performance: {
        current: this.currentPerformance,
        trend: this.performanceTrend,
        improvement: performanceImprovement,
        velocity: this.learningVelocity
      },
      data: {
        totalExamples: this.trainingExamplesCount,
        quality: this.dataQualityScore,
        diversity: this.dataDiversityScore,
        balance: dataBalance
      },
      learning: {
        status: this.learningStatus,
        mode: this.learningMode,
        efficiency: this.trainingEfficiency,
        retention: this.knowledgeRetention
      },
      insights: {
        patterns: this.learnedPatterns.length,
        gaps: this.knowledgeGaps.length,
        actionableInsights,
        topRecommendations
      },
      costs: {
        total: this.trainingCostTotal,
        efficiency: this.trainingEfficiency,
        roi
      }
    };
  }

  getTopLearningPriorities(): Array<{
    priority: string;
    urgency: 'low' | 'medium' | 'high';
    expectedImprovement: number;
    estimatedCost: number;
    timeframe: string;
  }> {
    const priorities: any[] = [];
    
    // Performance improvement priority
    if (this.performanceTrend === 'declining') {
      priorities.push({
        priority: 'Address performance decline',
        urgency: 'high',
        expectedImprovement: 0.1,
        estimatedCost: 500,
        timeframe: '1-2 weeks'
      });
    }
    
    // Knowledge gaps priority
    const highPriorityGaps = this.knowledgeGaps.filter(g => g.severity === 'high');
    if (highPriorityGaps.length > 0) {
      priorities.push({
        priority: `Address ${highPriorityGaps.length} critical knowledge gaps`,
        urgency: 'high',
        expectedImprovement: 0.15,
        estimatedCost: 1000,
        timeframe: '2-4 weeks'
      });
    }
    
    // Data quality improvement
    if (this.dataQualityScore < 0.7) {
      priorities.push({
        priority: 'Improve training data quality',
        urgency: 'medium',
        expectedImprovement: 0.08,
        estimatedCost: 750,
        timeframe: '1-3 weeks'
      });
    }
    
    // Overfitting mitigation
    if (this.overfittingRisk > 0.3) {
      priorities.push({
        priority: 'Mitigate overfitting risk',
        urgency: 'medium',
        expectedImprovement: 0.05,
        estimatedCost: 300,
        timeframe: '1 week'
      });
    }
    
    return priorities.sort((a, b) => {
      const urgencyWeight = { high: 3, medium: 2, low: 1 };
      return urgencyWeight[b.urgency] - urgencyWeight[a.urgency];
    });
  }

  isHealthy(): boolean {
    return this.performanceTrend !== 'declining' &&
           this.overfittingRisk < 0.5 &&
           this.learningStatus !== LearningStatus.ERROR &&
           this.dataQualityScore > 0.6;
  }

  needsAttention(): boolean {
    return this.performanceTrend === 'declining' ||
           this.overfittingRisk > 0.7 ||
           this.knowledgeGaps.filter(g => g.severity === 'high').length > 3 ||
           this.correctionSuccessRate < 0.5;
  }
}