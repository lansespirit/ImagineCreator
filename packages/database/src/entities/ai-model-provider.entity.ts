/**
 * @fileoverview AI Model Provider Entity
 * 
 * Manages AI model providers and their configurations for image generation.
 * Supports multiple providers with different capabilities and pricing models.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index
} from 'typeorm';

import {
  AIModelProvider,
  EntityStatus,
  Currency
} from '@imagine-creator/shared';

import { AIModelConfiguration } from './ai-model-configuration.entity';

@Entity('ai_model_providers')
@Index(['name'], { unique: true })
@Index(['provider', 'status'])
@Index(['status', 'isActive'])
export class AIModelProviderEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'enum', enum: AIModelProvider })
  provider!: AIModelProvider;

  @Column({ type: 'varchar', length: 100, unique: true })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  apiEndpoint?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  apiVersion?: string;

  @Column({ type: 'jsonb', default: '{}' })
  authConfig!: {
    type: 'api_key' | 'oauth' | 'jwt';
    keyField?: string;
    additionalHeaders?: Record<string, string>;
  };

  @Column({ type: 'jsonb', default: '{}' })
  rateLimits!: {
    requestsPerMinute: number;
    requestsPerHour: number;
    requestsPerDay: number;
    concurrentRequests: number;
  };

  @Column({ type: 'jsonb', default: '{}' })
  pricing!: {
    currency: Currency;
    costPerRequest: number;
    costPerToken?: number;
    costPerSecond?: number;
    freeQuota?: number;
  };

  @Column({ type: 'jsonb', default: '[]' })
  supportedFeatures!: string[];

  @Column({ type: 'jsonb', default: '{}' })
  defaultParameters!: Record<string, any>;

  @Column({ type: 'int', default: 5 })
  priority!: number;

  @Column({ type: 'enum', enum: EntityStatus, default: EntityStatus.ACTIVE })
  status!: EntityStatus;

  @Column({ type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ type: 'int', default: 30000 })
  timeoutMs!: number;

  @Column({ type: 'int', default: 3 })
  maxRetries!: number;

  @Column({ type: 'jsonb', default: '{}' })
  metadata!: Record<string, any>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastHealthCheck?: Date;

  @Column({ type: 'boolean', default: true })
  isHealthy!: boolean;

  // Relationships
  @OneToMany(() => AIModelConfiguration, config => config.provider)
  modelConfigurations!: AIModelConfiguration[];

  // Business logic methods
  calculateCost(requestCount: number, additionalData?: any): number {
    let cost = this.pricing.costPerRequest * requestCount;
    
    if (this.pricing.costPerToken && additionalData?.tokens) {
      cost += this.pricing.costPerToken * additionalData.tokens;
    }
    
    if (this.pricing.costPerSecond && additionalData?.processingTime) {
      cost += this.pricing.costPerSecond * (additionalData.processingTime / 1000);
    }
    
    return cost;
  }

  canHandleRequest(): boolean {
    return this.isActive && 
           this.isHealthy && 
           this.status === EntityStatus.ACTIVE;
  }

  supportsFeature(feature: string): boolean {
    return this.supportedFeatures.includes(feature);
  }

  updateHealthStatus(isHealthy: boolean): void {
    this.isHealthy = isHealthy;
    this.lastHealthCheck = new Date();
  }
}