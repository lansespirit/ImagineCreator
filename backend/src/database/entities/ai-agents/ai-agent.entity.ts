/**
 * @fileoverview AI Agent Core Entity (MVP Version)
 *
 * Simplified AI Agent entity focused on core MVP functionality:
 * - Basic agent identification and management
 * - Availability and status tracking
 * - Essential performance metrics
 * - User ownership and permissions
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';

import { AgentType, AgentStatus, AgentRole } from '../../../common';

import { LLMProvider } from './llm-provider.entity';

@Entity('ai_agents')
@Index(['type', 'status', 'isAvailable']) // Agent selection optimization - PRIMARY
@Index(['createdBy', 'status']) // User agent management
@Index(['llmProviderId', 'isAvailable']) // Provider availability
@Index(['specialization', 'isAvailable']) // Specialization filtering - NEW
@Index(['type', 'isAvailable', 'averageResponseTime']) // Performance optimization - NEW
@Index(['isSystemAgent', 'isShared', 'isAvailable']) // Public agent filtering - NEW
export class AIAgent {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  // === Core Identity ===
  @Column({ type: 'varchar', length: 100 })
  name!: string;

  @Column({ type: 'varchar', length: 120, unique: true })
  identifier!: string;

  @Column({ type: 'text' })
  description!: string;

  // === Classification ===
  @Column({ type: 'enum', enum: AgentType })
  type!: AgentType;

  @Column({ type: 'enum', enum: AgentRole })
  role!: AgentRole;

  @Column({ type: 'enum', enum: AgentStatus, default: AgentStatus.INITIALIZING })
  status!: AgentStatus;

  // === Specialization ===
  @Column({ type: 'varchar', length: 100 })
  specialization!: string; // e.g., "portrait_generation", "style_transfer"

  @Column({ name: 'supported_formats', type: 'jsonb', default: '["png", "jpg", "webp"]' })
  supportedFormats!: string[];

  // === Availability Management ===
  @Column({ name: 'is_available', type: 'boolean', default: true })
  isAvailable!: boolean;

  @Column({ name: 'current_load', type: 'int', default: 0 })
  currentLoad!: number;

  @Column({ name: 'max_concurrent_requests', type: 'int', default: 5 })
  maxConcurrentRequests!: number;

  // === Basic Performance Metrics ===
  @Column({ name: 'total_requests', type: 'int', default: 0 })
  totalRequests!: number;

  @Column({ name: 'successful_requests', type: 'int', default: 0 })
  successfulRequests!: number;

  @Column({ name: 'average_response_time', type: 'int', default: 0 })
  averageResponseTime!: number; // milliseconds

  // === User Management ===
  @Column({ name: 'created_by', type: 'uuid' })
  createdBy!: string; // References user-service.users.id (NO foreign key for microservice independence)

  @Column({ name: 'is_system_agent', type: 'boolean', default: false })
  isSystemAgent!: boolean;

  @Column({ name: 'is_shared', type: 'boolean', default: false })
  isShared!: boolean;

  // === LLM Provider Association ===
  @Column({ name: 'llm_provider_id', type: 'uuid' })
  llmProviderId!: string;

  // === Simple Configuration ===
  @Column({ name: 'custom_prompt_prefix', type: 'text', nullable: true })
  customPromptPrefix?: string;

  @Column({ name: 'default_style', type: 'varchar', length: 50, nullable: true })
  defaultStyle?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // === Relationships ===
  @ManyToOne(() => LLMProvider, provider => provider.agents, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'llm_provider_id' })
  llmProvider!: LLMProvider;

  // === Cross-entity relationships (placeholder for tests) ===
  // Note: These are not actual TypeORM relationships to maintain microservice independence
  capabilities?: any[]; // Reference to agent-capability entities
  configuration?: any[]; // Reference to agent-configuration entities  
  learning?: any[]; // Reference to agent-learning entities
  sessions?: any[]; // Reference to agent-session entities

  // === Core Business Logic ===

  /**
   * Check if agent can accept a new request
   */
  canAcceptRequest(): boolean {
    const providerAvailable = this.llmProvider ? this.llmProvider.isAvailable() : true;

    return (
      this.isAvailable &&
      this.status === AgentStatus.ACTIVE &&
      this.currentLoad < this.maxConcurrentRequests &&
      providerAvailable
    );
  }

  /**
   * Accept a new request (increment load)
   */
  acceptRequest(): void {
    if (!this.canAcceptRequest()) {
      const reasons: string[] = [];

      if (!this.isAvailable) reasons.push('agent not available');
      if (this.status !== AgentStatus.ACTIVE) reasons.push(`agent status is ${this.status}`);
      if (this.currentLoad >= this.maxConcurrentRequests)
        reasons.push('at maximum concurrent requests');
      if (this.llmProvider && !this.llmProvider.isAvailable())
        reasons.push('LLM provider not available');

      throw new Error(`Agent cannot accept request: ${reasons.join(', ')}`);
    }

    this.currentLoad++;
    this.totalRequests++;
  }

  /**
   * Complete a request and update metrics
   */
  completeRequest(success: boolean, responseTime: number): void {
    this.currentLoad = Math.max(0, this.currentLoad - 1);

    if (success) {
      this.successfulRequests++;
    }

    // Update average response time
    if (this.totalRequests > 0) {
      this.averageResponseTime = Math.round(
        (this.averageResponseTime * (this.totalRequests - 1) + responseTime) / this.totalRequests
      );
    }
  }

  /**
   * Get success rate as percentage
   */
  getSuccessRate(): number {
    if (this.totalRequests === 0) return 0;
    return Math.round((this.successfulRequests / this.totalRequests) * 100);
  }

  /**
   * Toggle availability
   */
  toggleAvailability(): void {
    this.isAvailable = !this.isAvailable;
  }

  /**
   * Activate agent
   */
  activate(): void {
    this.status = AgentStatus.ACTIVE;
    this.isAvailable = true;
  }

  /**
   * Deactivate agent
   */
  deactivate(): void {
    this.status = AgentStatus.INACTIVE;
    this.isAvailable = false;
  }

  /**
   * Check if user can access this agent
   */
  canUserAccess(userId: string): boolean {
    // System agents and shared agents are accessible to all
    if (this.isSystemAgent || this.isShared) {
      return true;
    }

    // Private agents only accessible to creator
    return this.createdBy === userId;
  }

  /**
   * Get agent summary for API responses
   */
  getSummary(): {
    id: string;
    name: string;
    type: AgentType;
    role: AgentRole;
    specialization: string;
    isAvailable: boolean;
    successRate: number;
    averageResponseTime: number;
    isShared: boolean;
  } {
    return {
      id: this.id,
      name: this.name,
      type: this.type,
      role: this.role,
      specialization: this.specialization,
      isAvailable: this.isAvailable,
      successRate: this.getSuccessRate(),
      averageResponseTime: this.averageResponseTime,
      isShared: this.isShared,
    };
  }

  /**
   * Update configuration parameters
   */
  updateConfig(promptPrefix?: string, defaultStyle?: string): void {
    if (promptPrefix !== undefined) {
      this.customPromptPrefix = promptPrefix;
    }
    if (defaultStyle !== undefined) {
      this.defaultStyle = defaultStyle;
    }
  }
}
