/**
 * @fileoverview Generation Cost Tracking Entity
 *
 * Comprehensive cost tracking for generation tasks with detailed breakdowns,
 * optimization insights, and budget management capabilities.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
  Index,
} from 'typeorm';

import { Currency } from '@imagine-creator/shared';
import { GenerationTask } from './generation-task.entity';

@Entity('generation_cost_tracking')
@Index(['taskId'], { unique: true })
@Index(['totalCost', 'createdAt'])
@Index(['currency', 'totalCost'])
export class GenerationCostTracking {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'task_id', type: 'uuid', unique: true })
  taskId!: string;

  // Cost Summary
  @Column({ name: 'total_cost', type: 'decimal', precision: 12, scale: 6 })
  totalCost!: number;

  @Column({ type: 'enum', enum: Currency, default: Currency.USD })
  currency!: Currency;

  @Column({ name: 'cost_breakdown', type: 'jsonb' })
  costBreakdown!: {
    aiModelCost: number;
    computeCost: number;
    storageCost: number;
    networkCost: number;
    enhancementCost: number;
    moderationCost: number;
    overheadCost: number;
  };

  // AI Model Costs
  @Column({ name: 'ai_model_costs', type: 'jsonb' })
  aiModelCosts!: {
    provider: string;
    model: string;
    requestCost: number;
    tokenCost?: number;
    timeCost?: number;
    totalTokens?: number;
    processingTimeSeconds?: number;
    requestCount: number;
  };

  // Infrastructure Costs
  @Column({ name: 'compute_costs', type: 'jsonb', default: '{}' })
  computeCosts!: {
    cpuTimeSeconds?: number;
    cpuCostPerSecond?: number;
    gpuTimeSeconds?: number;
    gpuCostPerSecond?: number;
    memoryUsageGB?: number;
    memoryCostPerGB?: number;
    totalComputeCost: number;
  };

  @Column({ name: 'storage_costs', type: 'jsonb', default: '{}' })
  storageCosts!: {
    originalImageSize: number;
    thumbnailSizes: number[];
    totalStorageBytes: number;
    storageCostPerGB: number;
    transferCostPerGB: number;
    totalTransferBytes: number;
    totalStorageCost: number;
  };

  // Enhancement and Processing Costs
  @Column({ name: 'enhancement_costs', type: 'jsonb', default: '{}' })
  enhancementCosts!: {
    qualityAssessmentCost: number;
    imageEnhancementCost: number;
    formatConversionCost: number;
    thumbnailGenerationCost: number;
    totalEnhancementCost: number;
  };

  // Quality and Moderation Costs
  @Column({ name: 'moderation_costs', type: 'jsonb', default: '{}' })
  moderationCosts!: {
    contentModerationCost: number;
    safetyCheckCost: number;
    qualityReviewCost: number;
    humanReviewCost: number;
    totalModerationCost: number;
  };

  // Cost Optimization Data
  @Column({ name: 'optimization_data', type: 'jsonb', default: '{}' })
  optimizationData!: {
    potentialSavings: number;
    alternativeModelCosts: Record<string, number>;
    optimizationSuggestions: Array<{
      type: string;
      description: string;
      potentialSaving: number;
      feasibility: 'high' | 'medium' | 'low';
    }>;
    efficiency_score: number;
  };

  // Budget and Limits
  @Column({ name: 'budget_info', type: 'jsonb', default: '{}' })
  budgetInfo!: {
    userBudgetLimit?: number;
    organizationBudgetLimit?: number;
    monthlySpend?: number;
    dailySpend?: number;
    isWithinBudget: boolean;
    budgetUtilization?: number;
  };

  // Timing Information
  @Column({ name: 'cost_calculation_time', type: 'timestamp' })
  costCalculationTime!: Date;

  @Column({ name: 'billing_period', type: 'varchar', length: 20 })
  billingPeriod!: string; // e.g., "2024-01", "daily"

  @Column({ name: 'invoice_id', type: 'varchar', length: 100, nullable: true })
  invoiceId?: string;

  // Accuracy and Validation
  @Column({ name: 'is_estimated', type: 'boolean', default: false })
  isEstimated!: boolean;

  @Column({ name: 'accuracy_confidence', type: 'decimal', precision: 4, scale: 3, default: 1 })
  accuracyConfidence!: number;

  @Column({ name: 'last_updated_by', type: 'varchar', length: 100 })
  lastUpdatedBy!: string;

  // Metadata
  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    costModelVersion: string;
    exchangeRates?: Record<string, number>;
    discounts?: Array<{
      type: string;
      amount: number;
      description: string;
    }>;
    promotions?: Array<{
      code: string;
      discount: number;
      description: string;
    }>;
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @OneToOne(() => GenerationTask, task => task.costTracking)
  @JoinColumn({ name: 'task_id' })
  task!: GenerationTask;

  // Business Logic Methods
  calculateTotalCost(): number {
    return (
      this.costBreakdown.aiModelCost +
      this.costBreakdown.computeCost +
      this.costBreakdown.storageCost +
      this.costBreakdown.networkCost +
      this.costBreakdown.enhancementCost +
      this.costBreakdown.moderationCost +
      this.costBreakdown.overheadCost
    );
  }

  updateTotalCost(): void {
    this.totalCost = this.calculateTotalCost();
    this.costCalculationTime = new Date();
  }

  addAIModelCost(
    provider: string,
    model: string,
    requestCost: number,
    additionalData?: {
      tokenCost?: number;
      timeCost?: number;
      totalTokens?: number;
      processingTimeSeconds?: number;
    }
  ): void {
    const modelCost =
      requestCost + (additionalData?.tokenCost || 0) + (additionalData?.timeCost || 0);

    this.aiModelCosts = {
      provider,
      model,
      requestCost,
      tokenCost: additionalData?.tokenCost,
      timeCost: additionalData?.timeCost,
      totalTokens: additionalData?.totalTokens,
      processingTimeSeconds: additionalData?.processingTimeSeconds,
      requestCount: (this.aiModelCosts.requestCount || 0) + 1,
    };

    this.costBreakdown.aiModelCost += modelCost;
    this.updateTotalCost();
  }

  addComputeCost(
    cpuTimeSeconds: number,
    cpuCostPerSecond: number,
    gpuTimeSeconds?: number,
    gpuCostPerSecond?: number,
    memoryUsageGB?: number,
    memoryCostPerGB?: number
  ): void {
    const cpuCost = cpuTimeSeconds * cpuCostPerSecond;
    const gpuCost = (gpuTimeSeconds || 0) * (gpuCostPerSecond || 0);
    const memoryCost = (memoryUsageGB || 0) * (memoryCostPerGB || 0);
    const totalComputeCost = cpuCost + gpuCost + memoryCost;

    this.computeCosts = {
      cpuTimeSeconds,
      cpuCostPerSecond,
      gpuTimeSeconds,
      gpuCostPerSecond,
      memoryUsageGB,
      memoryCostPerGB,
      totalComputeCost,
    };

    this.costBreakdown.computeCost += totalComputeCost;
    this.updateTotalCost();
  }

  addStorageCost(
    originalImageSize: number,
    thumbnailSizes: number[],
    storageCostPerGB: number,
    transferCostPerGB: number,
    transferBytes: number = 0
  ): void {
    const totalStorageBytes =
      originalImageSize + thumbnailSizes.reduce((sum, size) => sum + size, 0);
    const storageCost = (totalStorageBytes / (1024 * 1024 * 1024)) * storageCostPerGB;
    const transferCost = (transferBytes / (1024 * 1024 * 1024)) * transferCostPerGB;
    const totalStorageCost = storageCost + transferCost;

    this.storageCosts = {
      originalImageSize,
      thumbnailSizes,
      totalStorageBytes,
      storageCostPerGB,
      transferCostPerGB,
      totalTransferBytes: transferBytes,
      totalStorageCost,
    };

    this.costBreakdown.storageCost += totalStorageCost;
    this.updateTotalCost();
  }

  addEnhancementCost(costs: Partial<typeof this.enhancementCosts>): void {
    const totalEnhancementCost = Object.values(costs).reduce((sum, cost) => sum + (cost || 0), 0);

    this.enhancementCosts = {
      qualityAssessmentCost: costs.qualityAssessmentCost || 0,
      imageEnhancementCost: costs.imageEnhancementCost || 0,
      formatConversionCost: costs.formatConversionCost || 0,
      thumbnailGenerationCost: costs.thumbnailGenerationCost || 0,
      totalEnhancementCost,
    };

    this.costBreakdown.enhancementCost += totalEnhancementCost;
    this.updateTotalCost();
  }

  generateOptimizationSuggestions(): void {
    const suggestions: Array<{
      type: string;
      description: string;
      potentialSaving: number;
      feasibility: 'high' | 'medium' | 'low';
    }> = [];

    // Check if cheaper models could be used
    if (this.costBreakdown.aiModelCost > this.totalCost * 0.5) {
      suggestions.push({
        type: 'model_optimization',
        description: 'Consider using a more cost-effective AI model for similar quality',
        potentialSaving: this.costBreakdown.aiModelCost * 0.3,
        feasibility: 'high',
      });
    }

    // Check compute efficiency
    if (this.costBreakdown.computeCost > this.totalCost * 0.3) {
      suggestions.push({
        type: 'compute_optimization',
        description: 'Optimize batch size or processing parameters to reduce compute costs',
        potentialSaving: this.costBreakdown.computeCost * 0.2,
        feasibility: 'medium',
      });
    }

    // Check storage optimization
    if (this.costBreakdown.storageCost > this.totalCost * 0.1) {
      suggestions.push({
        type: 'storage_optimization',
        description: 'Implement aggressive compression or reduce thumbnail variants',
        potentialSaving: this.costBreakdown.storageCost * 0.4,
        feasibility: 'high',
      });
    }

    const potentialSavings = suggestions.reduce((sum, s) => sum + s.potentialSaving, 0);
    const efficiencyScore = Math.max(0, Math.min(1, 1 - potentialSavings / this.totalCost));

    this.optimizationData = {
      potentialSavings,
      alternativeModelCosts: {}, // Would be populated with actual alternative costs
      optimizationSuggestions: suggestions,
      efficiency_score: efficiencyScore,
    };
  }

  checkBudgetCompliance(userBudgetLimit?: number, organizationBudgetLimit?: number): void {
    const effectiveLimit = Math.min(
      userBudgetLimit || Infinity,
      organizationBudgetLimit || Infinity
    );

    const isWithinBudget = effectiveLimit === Infinity || this.totalCost <= effectiveLimit;
    const budgetUtilization =
      effectiveLimit === Infinity ? 0 : (this.totalCost / effectiveLimit) * 100;

    this.budgetInfo = {
      userBudgetLimit,
      organizationBudgetLimit,
      isWithinBudget,
      budgetUtilization,
    };
  }

  getCostEfficiencyRating(): 'excellent' | 'good' | 'fair' | 'poor' {
    if (this.optimizationData.efficiency_score >= 0.9) return 'excellent';
    if (this.optimizationData.efficiency_score >= 0.75) return 'good';
    if (this.optimizationData.efficiency_score >= 0.6) return 'fair';
    return 'poor';
  }

  convertCurrency(targetCurrency: Currency, exchangeRate: number): number {
    if (this.currency === targetCurrency) return this.totalCost;
    return this.totalCost * exchangeRate;
  }

  generateCostReport(): {
    summary: {
      totalCost: number;
      currency: Currency;
      efficiency: string;
      withinBudget: boolean;
    };
    breakdown: typeof this.costBreakdown;
    optimization: {
      potentialSavings: number;
      topSuggestions: Array<{ description: string; saving: number }>;
    };
    trends: {
      costPerImage: number;
      estimatedMonthlyCost: number;
    };
  } {
    const topSuggestions = this.optimizationData.optimizationSuggestions
      .sort((a, b) => b.potentialSaving - a.potentialSaving)
      .slice(0, 3)
      .map(s => ({ description: s.description, saving: s.potentialSaving }));

    return {
      summary: {
        totalCost: this.totalCost,
        currency: this.currency,
        efficiency: this.getCostEfficiencyRating(),
        withinBudget: this.budgetInfo.isWithinBudget,
      },
      breakdown: this.costBreakdown,
      optimization: {
        potentialSavings: this.optimizationData.potentialSavings,
        topSuggestions,
      },
      trends: {
        costPerImage: this.totalCost, // For single image
        estimatedMonthlyCost: this.totalCost * 30, // Rough estimate
      },
    };
  }
}
