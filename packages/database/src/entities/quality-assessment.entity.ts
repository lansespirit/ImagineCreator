/**
 * @fileoverview Quality Assessment Entity
 * 
 * Multi-dimensional quality assessment for generated images with AI-powered
 * analysis and configurable quality thresholds.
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

import { QualityDimension } from '@imagine-creator/shared';
import { GenerationTask } from './generation-task.entity';

@Entity('quality_assessments')
@Index(['taskId'], { unique: true })
@Index(['overallScore', 'createdAt'])
@Index(['passedThreshold', 'overallScore'])
export class QualityAssessment {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'task_id', type: 'uuid', unique: true })
  taskId!: string;

  // Overall Quality Metrics
  @Column({ name: 'overall_score', type: 'decimal', precision: 4, scale: 3 })
  overallScore!: number;

  @Column({ name: 'confidence_score', type: 'decimal', precision: 4, scale: 3 })
  confidenceScore!: number;

  @Column({ name: 'passed_threshold', type: 'boolean' })
  passedThreshold!: boolean;

  @Column({ name: 'threshold_used', type: 'decimal', precision: 4, scale: 3 })
  thresholdUsed!: number;

  // Dimensional Quality Scores
  @Column({ type: 'jsonb' })
  dimensionScores!: {
    [QualityDimension.TECHNICAL]: number;
    [QualityDimension.ARTISTIC]: number;
    [QualityDimension.COMPOSITION]: number;
    [QualityDimension.COLOR_HARMONY]: number;
    [QualityDimension.CLARITY]: number;
    [QualityDimension.CREATIVITY]: number;
    [QualityDimension.PROMPT_ADHERENCE]: number;
  };

  // Detailed Analysis Results
  @Column({ type: 'jsonb', default: '{}' })
  technicalAnalysis!: {
    resolution: number;
    sharpness: number;
    noise: number;
    artifacts: number;
    exposure: number;
    contrast: number;
    saturation: number;
    colorBalance: number;
  };

  @Column({ type: 'jsonb', default: '{}' })
  artisticAnalysis!: {
    styleConsistency: number;
    aestheticAppeal: number;
    originalityScore: number;
    emotionalImpact: number;
    visualBalance: number;
    ruleOfThirds: number;
    colorTheory: number;
  };

  @Column({ type: 'jsonb', default: '{}' })
  contentAnalysis!: {
    promptAdherence: number;
    objectRecognition: number;
    sceneCoherence: number;
    anatomyAccuracy: number;
    perspectiveCorrectness: number;
    lightingConsistency: number;
    shadowRealism: number;
  };

  // Issues and Improvements
  @Column({ type: 'jsonb', default: '[]' })
  detectedIssues!: Array<{
    type: string;
    severity: 'low' | 'medium' | 'high';
    dimension: QualityDimension;
    description: string;
    confidence: number;
    suggestedFix?: string;
  }>;

  @Column({ type: 'jsonb', default: '[]' })
  improvementSuggestions!: Array<{
    category: string;
    suggestion: string;
    expectedImprovement: number;
    difficulty: 'easy' | 'medium' | 'hard';
    parameters?: Record<string, any>;
  }>;

  // AI Model Information
  @Column({ name: 'assessment_model', type: 'varchar', length: 100 })
  assessmentModel!: string;

  @Column({ name: 'model_version', type: 'varchar', length: 50 })
  modelVersion!: string;

  @Column({ name: 'processing_time_ms', type: 'int' })
  processingTimeMs!: number;

  // Comparative Analysis
  @Column({ type: 'jsonb', default: '{}' })
  benchmarkComparison!: {
    percentileRank: number;
    similarImages?: number;
    averageInCategory?: number;
    bestInCategory?: number;
    improvementPotential?: number;
  };

  // Human Feedback Integration
  @Column({ name: 'human_ratings_count', type: 'int', default: 0 })
  humanRatingsCount!: number;

  @Column({ name: 'human_average_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  humanAverageScore?: number;

  @Column({ name: 'ai_human_correlation', type: 'decimal', precision: 4, scale: 3, nullable: true })
  aiHumanCorrelation?: number;

  // Metadata
  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    imageSize: string;
    colorSpace: string;
    bitDepth: number;
    compressionRatio?: number;
    aiModel: string;
    generationParameters?: Record<string, any>;
    enhancementsApplied?: string[];
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @OneToOne(() => GenerationTask, task => task.qualityAssessment)
  @JoinColumn({ name: 'task_id' })
  task!: GenerationTask;

  // Business Logic Methods
  calculateOverallScore(): number {
    const dimensions = Object.values(this.dimensionScores);
    const weights = {
      [QualityDimension.TECHNICAL]: 0.15,
      [QualityDimension.ARTISTIC]: 0.20,
      [QualityDimension.COMPOSITION]: 0.15,
      [QualityDimension.COLOR_HARMONY]: 0.10,
      [QualityDimension.CLARITY]: 0.15,
      [QualityDimension.CREATIVITY]: 0.10,
      [QualityDimension.PROMPT_ADHERENCE]: 0.15
    };

    let weightedSum = 0;
    let totalWeight = 0;

    Object.entries(this.dimensionScores).forEach(([dimension, score]) => {
      const weight = weights[dimension as QualityDimension] || 0.1;
      weightedSum += score * weight;
      totalWeight += weight;
    });

    return totalWeight > 0 ? weightedSum / totalWeight : 0;
  }

  updateOverallScore(): void {
    this.overallScore = this.calculateOverallScore();
    this.passedThreshold = this.overallScore >= this.thresholdUsed;
  }

  addIssue(
    type: string,
    severity: 'low' | 'medium' | 'high',
    dimension: QualityDimension,
    description: string,
    confidence: number,
    suggestedFix?: string
  ): void {
    this.detectedIssues.push({
      type,
      severity,
      dimension,
      description,
      confidence,
      suggestedFix
    });
  }

  addImprovement(
    category: string,
    suggestion: string,
    expectedImprovement: number,
    difficulty: 'easy' | 'medium' | 'hard',
    parameters?: Record<string, any>
  ): void {
    this.improvementSuggestions.push({
      category,
      suggestion,
      expectedImprovement,
      difficulty,
      parameters
    });
  }

  getHighPriorityIssues(): typeof this.detectedIssues {
    return this.detectedIssues
      .filter(issue => issue.severity === 'high' && issue.confidence > 0.7)
      .sort((a, b) => b.confidence - a.confidence);
  }

  getTopImprovements(limit: number = 5): typeof this.improvementSuggestions {
    return this.improvementSuggestions
      .sort((a, b) => b.expectedImprovement - a.expectedImprovement)
      .slice(0, limit);
  }

  getWeakestDimensions(limit: number = 3): Array<{
    dimension: QualityDimension;
    score: number;
    improvementNeeded: number;
  }> {
    return Object.entries(this.dimensionScores)
      .map(([dimension, score]) => ({
        dimension: dimension as QualityDimension,
        score,
        improvementNeeded: Math.max(0, this.thresholdUsed - score)
      }))
      .sort((a, b) => b.improvementNeeded - a.improvementNeeded)
      .slice(0, limit);
  }

  addHumanRating(rating: number): void {
    if (this.humanRatingsCount === 0) {
      this.humanAverageScore = rating;
    } else {
      const totalScore = (this.humanAverageScore || 0) * this.humanRatingsCount + rating;
      this.humanAverageScore = totalScore / (this.humanRatingsCount + 1);
    }
    
    this.humanRatingsCount++;
    
    // Calculate correlation if we have enough data
    if (this.humanRatingsCount >= 5) {
      this.calculateAIHumanCorrelation();
    }
  }

  private calculateAIHumanCorrelation(): void {
    // Simplified correlation calculation
    // In practice, this would use historical data
    if (this.humanAverageScore !== undefined) {
      const difference = Math.abs(this.overallScore - this.humanAverageScore);
      this.aiHumanCorrelation = Math.max(0, 1 - (difference / 1));
    }
  }

  needsImprovement(): boolean {
    return !this.passedThreshold || 
           this.getHighPriorityIssues().length > 0 ||
           this.overallScore < 0.7;
  }

  isHighQuality(): boolean {
    return this.passedThreshold && 
           this.overallScore >= 0.8 && 
           this.confidenceScore >= 0.8 &&
           this.getHighPriorityIssues().length === 0;
  }

  canBeEnhanced(): boolean {
    const topImprovements = this.getTopImprovements(3);
    return topImprovements.some(improvement => 
      improvement.expectedImprovement > 0.1 && 
      improvement.difficulty !== 'hard'
    );
  }

  generateQualityReport(): {
    summary: {
      score: number;
      grade: string;
      passed: boolean;
      confidence: number;
    };
    strengths: string[];
    weaknesses: string[];
    recommendations: string[];
    technicalDetails: Record<string, number>;
  } {
    const getGrade = (score: number): string => {
      if (score >= 0.9) return 'A';
      if (score >= 0.8) return 'B';
      if (score >= 0.7) return 'C';
      if (score >= 0.6) return 'D';
      return 'F';
    };

    const strengths: string[] = [];
    const weaknesses: string[] = [];

    Object.entries(this.dimensionScores).forEach(([dimension, score]) => {
      if (score >= 0.8) {
        strengths.push(`Excellent ${dimension.replace('_', ' ').toLowerCase()}`);
      } else if (score < 0.6) {
        weaknesses.push(`Needs improvement in ${dimension.replace('_', ' ').toLowerCase()}`);
      }
    });

    const recommendations = this.getTopImprovements(3).map(imp => imp.suggestion);

    return {
      summary: {
        score: this.overallScore,
        grade: getGrade(this.overallScore),
        passed: this.passedThreshold,
        confidence: this.confidenceScore
      },
      strengths,
      weaknesses,
      recommendations,
      technicalDetails: {
        ...this.technicalAnalysis,
        processingTime: this.processingTimeMs
      }
    };
  }
}