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
  MembershipTier,
  ResourceLimits,
} from '@imagine-creator/shared';

import { User } from './user.entity';

@Entity('user_memberships')
@Index(['userId', 'tierStartDate'])
@Index(['userId']) // Index for userId
export class UserMembership {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({
    type: 'enum',
    enum: MembershipTier,
    default: MembershipTier.FREE,
  })
  tier!: MembershipTier;

  @Column({ name: 'tier_start_date', type: 'timestamp' })
  tierStartDate!: Date;

  @Column({ name: 'tier_end_date', type: 'timestamp', nullable: true })
  tierEndDate?: Date;

  // Custom limits override default tier limits
  @Column({ name: 'custom_limits', type: 'jsonb', nullable: true })
  customLimits?: Partial<ResourceLimits>;

  @Column({ name: 'auto_renew', default: true })
  autoRenew!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  // Business logic methods
  get isActive(): boolean {
    const now = new Date();
    return now >= this.tierStartDate && (!this.tierEndDate || now <= this.tierEndDate);
  }

  get daysRemaining(): number | null {
    if (!this.tierEndDate) return null;
    const now = new Date();
    const diffTime = this.tierEndDate.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  get isExpiringSoon(): boolean {
    const remaining = this.daysRemaining;
    return remaining !== null && remaining <= 7;
  }
}