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

// Import types from shared package
import { UsageMetrics as IUsageMetrics, ResourceLimits } from '@imagine-creator/shared';

import { User } from './user.entity';
import { UserMembership } from './user-membership.entity';

@Entity('usage_metrics')
@Index(['userId', 'currentPeriodStart', 'currentPeriodEnd'])
@Index(['currentPeriodStart', 'currentPeriodEnd'])
@Index(['userId'])
export class UsageMetrics implements IUsageMetrics {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ name: 'membership_id', type: 'uuid' })
  membershipId!: string;

  // Current billing period
  @Column({ name: 'current_period_start', type: 'timestamp' })
  currentPeriodStart!: Date;

  @Column({ name: 'current_period_end', type: 'timestamp' })
  currentPeriodEnd!: Date;

  // Current usage counters
  @Column({ name: 'images_generated', default: 0 })
  imagesGenerated!: number;

  @Column({ name: 'templates_created', default: 0 })
  templatesCreated!: number;

  @Column({ name: 'storage_used_bytes', type: 'bigint', default: 0 })
  storageUsedBytes!: number;

  @Column({ name: 'api_calls_today', default: 0 })
  apiCallsToday!: number;

  @Column({ name: 'concurrent_generations', default: 0 })
  concurrentGenerations!: number;

  // Historical data (JSON for flexibility)
  @Column({ name: 'last_30_days_usage', type: 'jsonb' })
  last30DaysUsage!: {
    images: number;
    storage: number;
    apiCalls: number;
  };

  // Utilization percentages (JSON for flexibility)
  @Column({ name: 'utilization_percentage', type: 'jsonb' })
  utilizationPercentage!: {
    images: number;
    storage: number;
    apiCalls: number;
    sessions: number;
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @ManyToOne(() => UserMembership, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'membership_id' })
  membership!: UserMembership;

  // Business logic methods
  isInCurrentPeriod(): boolean {
    const now = new Date();
    return now >= this.currentPeriodStart && now <= this.currentPeriodEnd;
  }

  calculateUtilization(limits: ResourceLimits): void {
    this.utilizationPercentage = {
      images: limits.imagesPerMonth > 0 ? (this.imagesGenerated / limits.imagesPerMonth) * 100 : 0,
      storage:
        limits.storageQuotaGB > 0
          ? (this.storageUsedBytes / (limits.storageQuotaGB * 1024 * 1024 * 1024)) * 100
          : 0,
      apiCalls: limits.apiCallsPerDay > 0 ? (this.apiCallsToday / limits.apiCallsPerDay) * 100 : 0,
      sessions:
        limits.maxConcurrentSessions > 0
          ? (this.concurrentGenerations / limits.maxConcurrentSessions) * 100
          : 0,
    };
  }

  isNearLimit(limits: ResourceLimits, threshold: number = 80): boolean {
    this.calculateUtilization(limits);
    return Object.values(this.utilizationPercentage).some(percentage => percentage >= threshold);
  }

  hasExceededLimit(limits: ResourceLimits): boolean {
    return (
      this.imagesGenerated >= limits.imagesPerMonth ||
      this.templatesCreated >= limits.templatesPerMonth ||
      this.storageUsedBytes >= limits.storageQuotaGB * 1024 * 1024 * 1024 ||
      this.apiCallsToday >= limits.apiCallsPerDay ||
      this.concurrentGenerations >= limits.maxConcurrentSessions
    );
  }

  getRemainingQuota(limits: ResourceLimits): {
    images: number;
    templates: number;
    storageGB: number;
    apiCalls: number;
    sessions: number;
  } {
    return {
      images: Math.max(0, limits.imagesPerMonth - this.imagesGenerated),
      templates: Math.max(0, limits.templatesPerMonth - this.templatesCreated),
      storageGB: Math.max(0, limits.storageQuotaGB - this.storageUsedBytes / (1024 * 1024 * 1024)),
      apiCalls: Math.max(0, limits.apiCallsPerDay - this.apiCallsToday),
      sessions: Math.max(0, limits.maxConcurrentSessions - this.concurrentGenerations),
    };
  }

  incrementImageGeneration(count: number = 1): void {
    this.imagesGenerated += count;
  }

  incrementTemplateCreation(count: number = 1): void {
    this.templatesCreated += count;
  }

  incrementStorageUsage(bytes: number): void {
    this.storageUsedBytes += bytes;
  }

  incrementApiCalls(count: number = 1): void {
    this.apiCallsToday += count;
  }

  updateConcurrentGenerations(count: number): void {
    this.concurrentGenerations = Math.max(0, count);
  }

  resetDailyCounters(): void {
    this.apiCallsToday = 0;
    this.concurrentGenerations = 0;
  }

  resetPeriodCounters(): void {
    this.imagesGenerated = 0;
    this.templatesCreated = 0;
    this.storageUsedBytes = 0;
    this.apiCallsToday = 0;
    this.concurrentGenerations = 0;

    // Update historical data
    this.last30DaysUsage = {
      images: 0,
      storage: 0,
      apiCalls: 0,
    };
  }
}
