/**
 * @fileoverview LLM Provider Entity
 *
 * Manages large language model providers and their configurations
 * for AI image generation services.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';

import { AIAgent } from './ai-agent.entity';

@Entity('llm_providers')
@Index(['name'])
@Index(['isActive'])
@Index(['provider', 'modelName'])
export class LLMProvider {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  // === Provider Information ===
  @Column({ type: 'varchar', length: 100 })
  name!: string; // Display name: "DALL-E 3", "Midjourney v6", "Stable Diffusion XL"

  @Column({ type: 'varchar', length: 50 })
  provider!: string; // Provider company: "openai", "midjourney", "stability"

  @Column({ name: 'model_name', type: 'varchar', length: 100 })
  modelName!: string; // Technical model name: "dall-e-3", "midjourney-v6", "sdxl-1.0"

  @Column({ type: 'text', nullable: true })
  description?: string;

  // === Capabilities ===
  @Column({ name: 'max_resolution', type: 'varchar', length: 20, default: '1024x1024' })
  maxResolution!: string;

  @Column({ name: 'supported_formats', type: 'jsonb', default: '["png", "jpg"]' })
  supportedFormats!: string[];

  @Column({ name: 'supported_styles', type: 'jsonb', default: '[]' })
  supportedStyles!: string[]; // e.g., ["realistic", "artistic", "anime"]

  // === API Configuration ===
  @Column({ name: 'api_endpoint', type: 'varchar', length: 255, nullable: true })
  apiEndpoint?: string;

  @Column({ name: 'api_version', type: 'varchar', length: 20, nullable: true })
  apiVersion?: string;

  @Column({ name: 'api_key', type: 'text', nullable: true })
  apiKey?: string;

  @Column({ name: 'requires_api_key', type: 'boolean', default: true })
  requiresApiKey!: boolean;

  // === Pricing & Limits ===
  @Column({ name: 'cost_per_image', type: 'decimal', precision: 6, scale: 4, nullable: true })
  costPerImage?: number; // USD cost per image generation

  @Column({ name: 'rate_limit_per_minute', type: 'int', default: 10 })
  rateLimitPerMinute!: number;

  @Column({ name: 'max_batch_size', type: 'int', default: 1 })
  maxBatchSize!: number;

  // === Performance Characteristics ===
  @Column({ name: 'average_generation_time', type: 'int', default: 30000 })
  averageGenerationTime!: number; // milliseconds

  @Column({ name: 'quality_score', type: 'decimal', precision: 3, scale: 2, default: 0.8 })
  qualityScore!: number; // 0.0 to 1.0

  @Column({ name: 'reliability_score', type: 'decimal', precision: 3, scale: 2, default: 0.9 })
  reliabilityScore!: number; // 0.0 to 1.0

  // === Status & Management ===
  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ name: 'is_beta', type: 'boolean', default: false })
  isBeta!: boolean;

  @Column({ name: 'maintenance_mode', type: 'boolean', default: false })
  maintenanceMode!: boolean;

  // === Additional Configuration ===
  @Column({ name: 'config_schema', type: 'jsonb', default: '{}' })
  configSchema!: {
    parameters?: Array<{
      name: string;
      type: 'string' | 'number' | 'boolean' | 'select';
      default?: any;
      options?: any[];
      min?: number;
      max?: number;
      required?: boolean;
    }>;
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // === Relationships ===
  @OneToMany(() => AIAgent, agent => agent.llmProvider)
  agents!: AIAgent[];

  // === Business Logic Methods ===

  /**
   * Check if provider is available for use
   */
  isAvailable(): boolean {
    return this.isActive && !this.maintenanceMode && this.hasValidApiKey();
  }

  /**
   * Check if API key is configured when required
   */
  hasValidApiKey(): boolean {
    if (!this.requiresApiKey) return true;
    return !!this.apiKey && this.apiKey.trim().length > 0;
  }

  /**
   * Get estimated cost for a batch of images
   */
  estimateCost(imageCount: number): number {
    if (!this.costPerImage) return 0;
    return this.costPerImage * imageCount;
  }

  /**
   * Check if the provider supports a specific format
   */
  supportsFormat(format: string): boolean {
    return this.supportedFormats.includes(format.toLowerCase());
  }

  /**
   * Check if the provider supports a specific style
   */
  supportsStyle(style: string): boolean {
    return this.supportedStyles.includes(style.toLowerCase());
  }

  /**
   * Get provider summary for API responses
   */
  getSummary(): {
    id: string;
    name: string;
    provider: string;
    modelName: string;
    maxResolution: string;
    supportedFormats: string[];
    isActive: boolean;
    isBeta: boolean;
    costPerImage?: number;
    averageGenerationTime: number;
    qualityScore: number;
  } {
    return {
      id: this.id,
      name: this.name,
      provider: this.provider,
      modelName: this.modelName,
      maxResolution: this.maxResolution,
      supportedFormats: this.supportedFormats,
      isActive: this.isActive,
      isBeta: this.isBeta,
      costPerImage: this.costPerImage,
      averageGenerationTime: this.averageGenerationTime,
      qualityScore: this.qualityScore,
    };
  }

  /**
   * Toggle active status
   */
  toggleActive(): void {
    this.isActive = !this.isActive;
  }

  /**
   * Enter maintenance mode
   */
  enterMaintenance(): void {
    this.maintenanceMode = true;
  }

  /**
   * Exit maintenance mode
   */
  exitMaintenance(): void {
    this.maintenanceMode = false;
  }

  /**
   * Update API key securely
   */
  updateApiKey(newApiKey: string): void {
    this.apiKey = newApiKey?.trim() || undefined;
  }

  /**
   * Clear API key
   */
  clearApiKey(): void {
    this.apiKey = undefined;
  }

  /**
   * Get masked API key for display (security)
   */
  getMaskedApiKey(): string | undefined {
    if (!this.apiKey) return undefined;

    const key = this.apiKey.trim();
    if (key.length <= 8) {
      return '***masked***';
    }

    return key.substring(0, 4) + '***' + key.substring(key.length - 4);
  }
}
