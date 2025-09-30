/**
 * @fileoverview AI Model Configuration Entity
 *
 * Defines specific AI model configurations with parameters and capabilities.
 * Links providers to their available models with detailed settings.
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
  Index,
} from 'typeorm';

import {
  AIModel,
  ImageSize,
  ImageStyle,
  ImageQuality,
  EntityStatus,
} from '../../../common';

import { AIModelProviderEntity } from './ai-model-provider.entity';
import { GenerationTask } from '../generation/generation-task.entity';

@Entity('ai_model_configurations')
@Index(['providerId', 'model'])
@Index(['model', 'isActive'])
@Index(['status', 'isActive'])
export class AIModelConfiguration {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'provider_id', type: 'uuid' })
  providerId!: string;

  @Column({ type: 'enum', enum: AIModel })
  model!: AIModel;

  @Column({ type: 'varchar', length: 100 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'varchar', length: 50 })
  version!: string;

  @Column({ type: 'jsonb', default: '[]' })
  supportedSizes!: ImageSize[];

  @Column({ type: 'jsonb', default: '[]' })
  supportedStyles!: ImageStyle[];

  @Column({ type: 'jsonb', default: '[]' })
  supportedQualities!: ImageQuality[];

  @Column({ type: 'jsonb', default: '{}' })
  parameterSchema!: {
    properties: Record<
      string,
      {
        type: string;
        minimum?: number;
        maximum?: number;
        default?: any;
        enum?: any[];
        description?: string;
      }
    >;
    required: string[];
  };

  @Column({ type: 'jsonb', default: '{}' })
  defaultParameters!: Record<string, any>;

  @Column({ type: 'jsonb', default: '{}' })
  constraints!: {
    maxPromptLength: number;
    maxImageSize: string;
    maxBatchSize: number;
    minProcessingTime: number;
    maxProcessingTime: number;
  };

  @Column({ type: 'jsonb', default: '{}' })
  performance!: {
    averageProcessingTime: number;
    successRate: number;
    qualityScore: number;
    costEfficiency: number;
  };

  @Column({ type: 'int', default: 5 })
  priority!: number;

  @Column({ type: 'enum', enum: EntityStatus, default: EntityStatus.ACTIVE })
  status!: EntityStatus;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ type: 'boolean', default: false })
  isExperimental!: boolean;

  @Column({ type: 'jsonb', default: '{}' })
  capabilities!: {
    supportsNegativePrompt: boolean;
    supportsControlNet: boolean;
    supportsInpainting: boolean;
    supportsUpscaling: boolean;
    supportsStyleTransfer: boolean;
    supportsSeeds: boolean;
    supportsBatchGeneration: boolean;
  };

  @Column({ type: 'jsonb', default: '{}' })
  metadata!: Record<string, any>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastUsed?: Date;

  @Column({ type: 'int', default: 0 })
  totalUsageCount!: number;

  // Relationships
  @ManyToOne(() => AIModelProviderEntity, provider => provider.modelConfigurations)
  @JoinColumn({ name: 'provider_id' })
  provider!: AIModelProviderEntity;

  @OneToMany(() => GenerationTask, task => task.modelConfiguration)
  generationTasks!: GenerationTask[];

  // Business logic methods
  validateParameters(parameters: Record<string, any>): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    const schema = this.parameterSchema;

    // Check required parameters
    for (const required of schema.required) {
      if (!(required in parameters)) {
        errors.push(`Missing required parameter: ${required}`);
      }
    }

    // Validate parameter types and constraints
    for (const [key, value] of Object.entries(parameters)) {
      const property = schema.properties[key];
      if (!property) {
        errors.push(`Unknown parameter: ${key}`);
        continue;
      }

      // Type validation
      if (property.type === 'number' && typeof value !== 'number') {
        errors.push(`Parameter ${key} must be a number`);
        continue;
      }

      // Range validation
      if (property.type === 'number') {
        if (property.minimum !== undefined && value < property.minimum) {
          errors.push(`Parameter ${key} must be >= ${property.minimum}`);
        }
        if (property.maximum !== undefined && value > property.maximum) {
          errors.push(`Parameter ${key} must be <= ${property.maximum}`);
        }
      }

      // Enum validation
      if (property.enum && !property.enum.includes(value)) {
        errors.push(`Parameter ${key} must be one of: ${property.enum.join(', ')}`);
      }
    }

    return { isValid: errors.length === 0, errors };
  }

  mergeWithDefaults(parameters: Record<string, any>): Record<string, any> {
    return { ...this.defaultParameters, ...parameters };
  }

  supportsSize(size: ImageSize): boolean {
    return this.supportedSizes.includes(size);
  }

  supportsStyle(style: ImageStyle): boolean {
    return this.supportedStyles.includes(style);
  }

  supportsQuality(quality: ImageQuality): boolean {
    return this.supportedQualities.includes(quality);
  }

  estimateProcessingTime(parameters: Record<string, any>): number {
    let baseTime = this.performance.averageProcessingTime;

    // Adjust based on image size
    const size = parameters.size as ImageSize;
    if (size?.includes('2048')) {
      baseTime *= 2;
    } else if (size?.includes('1024')) {
      baseTime *= 1.5;
    }

    // Adjust based on quality
    const quality = parameters.quality as ImageQuality;
    if (quality === ImageQuality.PROFESSIONAL) {
      baseTime *= 1.8;
    } else if (quality === ImageQuality.ULTRA_HIGH) {
      baseTime *= 1.4;
    }

    return Math.round(baseTime);
  }

  updatePerformanceMetrics(processingTime: number, success: boolean, qualityScore?: number): void {
    // Update average processing time
    const totalTime =
      this.performance.averageProcessingTime * this.totalUsageCount + processingTime;
    this.performance.averageProcessingTime = totalTime / (this.totalUsageCount + 1);

    // Update success rate
    const totalSuccess = this.performance.successRate * this.totalUsageCount + (success ? 1 : 0);
    this.performance.successRate = totalSuccess / (this.totalUsageCount + 1);

    // Update quality score if provided
    if (qualityScore !== undefined) {
      const totalQuality = this.performance.qualityScore * this.totalUsageCount + qualityScore;
      this.performance.qualityScore = totalQuality / (this.totalUsageCount + 1);
    }

    this.totalUsageCount++;
    this.lastUsed = new Date();
  }
}
