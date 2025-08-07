/**
 * @fileoverview User Core Entity - Microservice Independent Design
 *
 * Contains only essential user identification and profile information.
 * Only includes relationships within user-service boundaries.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  BeforeInsert,
  Index,
  OneToMany,
  OneToOne,
} from 'typeorm';
import { IsEmail, IsNotEmpty, Length, IsEnum, IsOptional, IsUrl, Matches } from 'class-validator';

// Import enums from shared package
import { UserRole, UserStatus, MembershipTier } from '../../common/src/enums';

// Import user-service entities for relationships
import { UserAuth } from './user-auth.entity';
import { UserSession } from './user-session.entity';
import { UserPreferences } from './user-preferences.entity';
import { EmailVerification } from './email-verification.entity';
import { UserSubscription } from '../subscription/user-subscription.entity';
import { UserMembership } from '../subscription/user-membership.entity';
import { PaymentMethod } from '../subscription/payment-method.entity';
import { Invoice } from '../subscription/invoice.entity';
import { UsageMetrics } from '../subscription/usage-metrics.entity';
import { AuditLog } from '../security/audit-log.entity';
import { SecurityAuditEvent } from '../security/security-audit-event.entity';

@Entity('users')
@Index(['email'], { unique: true })
@Index(['status', 'membershipTier'])
@Index(['createdAt'])
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', unique: true })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  email!: string;

  @Column({ type: 'boolean', default: false, name: 'email_verified' })
  emailVerified!: boolean;

  @Column({ type: 'varchar', name: 'first_name' })
  @IsNotEmpty({ message: 'First name is required' })
  @Length(1, 50, { message: 'First name must be between 1 and 50 characters' })
  @Matches(/^[a-zA-Z\s\-']+$/, {
    message: 'First name can only contain letters, spaces, hyphens, and apostrophes',
  })
  firstName!: string;

  @Column({ type: 'varchar', name: 'last_name' })
  @IsNotEmpty({ message: 'Last name is required' })
  @Length(1, 50, { message: 'Last name must be between 1 and 50 characters' })
  @Matches(/^[a-zA-Z\s\-']+$/, {
    message: 'Last name can only contain letters, spaces, hyphens, and apostrophes',
  })
  lastName!: string;

  @Column({ type: 'varchar', nullable: true })
  @IsOptional()
  @IsUrl({}, { message: 'Avatar must be a valid URL' })
  @Length(0, 500, { message: 'Avatar URL must not exceed 500 characters' })
  avatar?: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.USER,
  })
  @IsEnum(UserRole, { message: 'Invalid user role' })
  role!: UserRole;

  @Column({
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.PENDING,
  })
  @IsEnum(UserStatus, { message: 'Invalid user status' })
  status!: UserStatus;

  // Current membership tier (denormalized for quick access)
  @Column({
    name: 'membership_tier',
    type: 'enum',
    enum: MembershipTier,
    default: MembershipTier.FREE,
  })
  @IsEnum(MembershipTier, { message: 'Invalid membership tier' })
  membershipTier!: MembershipTier;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // === USER-SERVICE INTERNAL RELATIONSHIPS ===
  // Keep relationships within user-service boundaries
  
  // User authentication (same service)
  @OneToOne(() => UserAuth, auth => auth.user)
  auth?: UserAuth;

  // User sessions (same service)
  @OneToMany(() => UserSession, session => session.user)
  sessions!: UserSession[];

  // User preferences (same service)
  @OneToOne(() => UserPreferences, preferences => preferences.user)
  preferences?: UserPreferences;

  // Email verifications (same service)
  @OneToMany(() => EmailVerification, verification => verification.user)
  emailVerifications!: EmailVerification[];

  // Subscription data (same service)
  @OneToMany(() => UserSubscription, subscription => subscription.user)
  subscriptions!: UserSubscription[];

  // User memberships (same service)
  @OneToMany(() => UserMembership, membership => membership.user)
  memberships!: UserMembership[];

  // Payment methods (same service)
  @OneToMany(() => PaymentMethod, paymentMethod => paymentMethod.user)
  paymentMethods!: PaymentMethod[];

  // Invoices (same service)
  @OneToMany(() => Invoice, invoice => invoice.user)
  invoices!: Invoice[];

  // Usage metrics (same service)
  @OneToMany(() => UsageMetrics, usage => usage.user)
  usageMetrics!: UsageMetrics[];

  // Security audit logs (same service)
  @OneToMany(() => AuditLog, log => log.user)
  auditLogs!: AuditLog[];

  @OneToMany(() => SecurityAuditEvent, event => event.user)
  securityAuditEvents!: SecurityAuditEvent[];

  // === CROSS-SERVICE RELATIONSHIPS (Reference Only) ===
  // These are managed by other services and stored as string IDs only
  // Note: These are not TypeORM relationships, just property placeholders for tests
  generationTasks?: string[]; // IDs of tasks in generation-service

  // === CROSS-SERVICE RELATIONSHIPS REMOVED ===
  // These will be handled via service-to-service communication:
  // - GenerationTask (generation-service)
  // - AIAgent (ai-agent-service)
  // - Template relationships (template-service)
  // - Analytics data (analytics-service)

  @BeforeInsert()
  setDefaults(): void {
    // Set default status to PENDING for new users
    if (!this.status) {
      this.status = UserStatus.PENDING;
    }

    // Set default membership tier
    if (!this.membershipTier) {
      this.membershipTier = MembershipTier.FREE;
    }
  }

  // Business logic methods
  get fullName(): string {
    return `${this.firstName} ${this.lastName}`.trim();
  }

  get isActive(): boolean {
    return this.status === UserStatus.ACTIVE;
  }

  get isSuspended(): boolean {
    return this.status === UserStatus.SUSPENDED;
  }

  get isPending(): boolean {
    return this.status === UserStatus.PENDING;
  }

  updateMembershipTier(tier: MembershipTier): void {
    this.membershipTier = tier;
  }

  activate(): void {
    this.status = UserStatus.ACTIVE;
  }

  suspend(): void {
    this.status = UserStatus.SUSPENDED;
  }

  updateProfile(firstName?: string, lastName?: string, avatar?: string): void {
    if (firstName !== undefined) this.firstName = firstName;
    if (lastName !== undefined) this.lastName = lastName;
    if (avatar !== undefined) this.avatar = avatar;
  }
}
