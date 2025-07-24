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

// Import enums and types from shared package
import { 
  PaymentProvider,
  SubscriptionStatus,
  BillingInterval,
} from '@imagine-creator/shared';

import { User } from './user.entity';
import { UserMembership } from './user-membership.entity';

@Entity('user_subscriptions')
@Index(['userId', 'status'])
@Index(['provider', 'providerSubscriptionId'])
@Index(['userId']) // Index for userId
export class UserSubscription {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ name: 'membership_id', type: 'uuid' })
  membershipId!: string;

  @Column({
    type: 'enum',
    enum: PaymentProvider,
  })
  provider!: PaymentProvider;

  @Column({ name: 'provider_subscription_id' })
  providerSubscriptionId!: string;

  @Column({ name: 'provider_customer_id' })
  providerCustomerId!: string;

  @Column({ name: 'plan_id' })
  planId!: string;

  @Column({
    type: 'enum',
    enum: SubscriptionStatus,
    default: SubscriptionStatus.ACTIVE,
  })
  status!: SubscriptionStatus;

  @Column({ type: 'decimal', precision: 10, scale: 4 })
  amount!: number;

  @Column({ length: 3, default: 'USD' })
  currency!: string;

  @Column({
    name: 'billing_interval',
    type: 'enum',
    enum: BillingInterval,
    default: BillingInterval.MONTHLY,
  })
  billingInterval!: BillingInterval;

  @Column({ name: 'current_period_start', type: 'timestamp' })
  currentPeriodStart!: Date;

  @Column({ name: 'current_period_end', type: 'timestamp' })
  currentPeriodEnd!: Date;

  @Column({ name: 'cancel_at_period_end', default: false })
  cancelAtPeriodEnd!: boolean;

  @Column({ name: 'canceled_at', type: 'timestamp', nullable: true })
  canceledAt?: Date;

  @Column({ name: 'trial_start', type: 'timestamp', nullable: true })
  trialStart?: Date;

  @Column({ name: 'trial_end', type: 'timestamp', nullable: true })
  trialEnd?: Date;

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
  get isActive(): boolean {
    return this.status === SubscriptionStatus.ACTIVE;
  }

  get isTrialing(): boolean {
    if (!this.trialStart || !this.trialEnd) return false;
    const now = new Date();
    return now >= this.trialStart && now <= this.trialEnd;
  }

  get daysUntilRenewal(): number {
    const now = new Date();
    const diffTime = this.currentPeriodEnd.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  get isExpiring(): boolean {
    return this.daysUntilRenewal <= 3;
  }

  get isPastDue(): boolean {
    return this.status === SubscriptionStatus.PAST_DUE;
  }

  get isCanceled(): boolean {
    return this.status === SubscriptionStatus.CANCELED;
  }

  get totalAmount(): number {
    // Calculate total based on billing interval
    switch (this.billingInterval) {
      case BillingInterval.YEARLY:
        return this.amount * 12;
      case BillingInterval.QUARTERLY:
        return this.amount * 3;
      default:
        return this.amount;
    }
  }
}