import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  BeforeInsert,
  BeforeUpdate,
  Index,
  OneToMany,
  OneToOne,
} from 'typeorm';
import * as bcrypt from 'bcrypt';

// Import enums from shared package
import { UserRole, UserStatus, MembershipTier } from '@imagine-creator/shared';

// Import related entities for reverse relationships
import { GenerationTask } from './generation-task.entity';
import { UserSession } from './user-session.entity';
import { UserPreferences } from './user-preferences.entity';
import { UserSubscription } from './user-subscription.entity';
import { AIAgent } from './ai-agent.entity';
import { Category } from './category.entity';
import { AuditLog } from './audit-log.entity';

@Entity('users')
@Index(['email'], { unique: true })
@Index(['status', 'emailVerified'])
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  password!: string;

  @Column({ name: 'first_name' })
  firstName!: string;

  @Column({ name: 'last_name' })
  lastName!: string;

  @Column({ nullable: true })
  avatar?: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.USER,
  })
  role!: UserRole;

  @Column({
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.PENDING,
  })
  status!: UserStatus;

  @Column({ name: 'email_verified', default: false })
  emailVerified!: boolean;

  @Column({ name: 'email_verified_at', type: 'timestamp', nullable: true })
  emailVerifiedAt?: Date;

  // Current membership tier (denormalized for quick access)
  @Column({
    name: 'membership_tier',
    type: 'enum',
    enum: MembershipTier,
    default: MembershipTier.FREE,
  })
  membershipTier!: MembershipTier;

  // Security and session tracking
  @Column({ name: 'last_login_at', type: 'timestamp', nullable: true })
  lastLoginAt?: Date;

  @Column({ name: 'last_login_ip', nullable: true })
  lastLoginIp?: string;

  @Column({ name: 'failed_login_attempts', default: 0 })
  failedLoginAttempts!: number;

  @Column({ name: 'last_failed_login_at', type: 'timestamp', nullable: true })
  lastFailedLoginAt?: Date;

  @Column({ name: 'locked_until', type: 'timestamp', nullable: true })
  lockedUntil?: Date;

  @Column({ name: 'lock_reason', nullable: true })
  lockReason?: string;

  // Password security
  @Column({ name: 'password_last_changed', type: 'timestamp', nullable: true })
  passwordLastChanged?: Date;

  @Column({ name: 'password_expires_at', type: 'timestamp', nullable: true })
  passwordExpiresAt?: Date;

  // Two-factor authentication
  @Column({ name: 'two_factor_enabled', default: false })
  twoFactorEnabled!: boolean;

  @Column({ name: 'two_factor_secret', nullable: true })
  twoFactorSecret?: string;

  @Column({ name: 'backup_codes', type: 'text', array: true, nullable: true })
  backupCodes?: string[];

  @Column({ name: 'last_two_factor_used', type: 'timestamp', nullable: true })
  lastTwoFactorUsed?: Date;

  // GDPR and privacy compliance
  @Column({ name: 'data_processing_consent', default: false })
  dataProcessingConsent!: boolean;

  @Column({ name: 'marketing_consent', default: false })
  marketingConsent!: boolean;

  @Column({ name: 'terms_accepted_at', type: 'timestamp', nullable: true })
  termsAcceptedAt?: Date;

  @Column({ name: 'privacy_policy_accepted_at', type: 'timestamp', nullable: true })
  privacyPolicyAcceptedAt?: Date;

  // Recovery options
  @Column({ name: 'recovery_email', nullable: true })
  recoveryEmail?: string;

  @Column({ name: 'recovery_phone', nullable: true })
  recoveryPhone?: string;

  // Metadata
  @Column({ type: 'jsonb', nullable: true })
  metadata?: Record<string, any>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // === Core Relationships (High-frequency dashboard access) ===
  @OneToMany(() => GenerationTask, task => task.user)
  generationTasks!: GenerationTask[];

  @OneToMany(() => UserSession, session => session.user)
  sessions!: UserSession[];

  @OneToOne(() => UserPreferences, preferences => preferences.user)
  preferences?: UserPreferences;

  // === Extended Relationships (On-demand loading) ===
  @OneToMany(() => AIAgent, agent => agent.creator)
  createdAgents!: AIAgent[];

  @OneToMany(() => UserSubscription, subscription => subscription.user)
  subscriptions!: UserSubscription[];

  @OneToMany(() => Category, category => category.creator)
  createdCategories!: Category[];

  @OneToMany(() => AuditLog, log => log.user)
  auditLogs!: AuditLog[];

  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword(): Promise<void> {
    if (this.password) {
      const saltRounds = 10;
      this.password = await bcrypt.hash(this.password, saltRounds);
      this.passwordLastChanged = new Date();
    }
  }

  @BeforeInsert()
  setDefaults(): void {
    // Set default status to PENDING for new users (requires email verification)
    if (!this.status) {
      this.status = UserStatus.PENDING;
    }
    
    // Set default membership tier
    if (!this.membershipTier) {
      this.membershipTier = MembershipTier.FREE;
    }
  }

  // Business logic methods
  async validatePassword(plainPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, this.password);
  }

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

  get isLocked(): boolean {
    return !!this.lockedUntil && new Date() < this.lockedUntil;
  }

  get canLogin(): boolean {
    return this.isActive && this.emailVerified && !this.isLocked;
  }

  get requiresEmailVerification(): boolean {
    return !this.emailVerified && this.isPending;
  }

  get requiresTwoFactor(): boolean {
    return this.twoFactorEnabled;
  }

  markEmailAsVerified(): void {
    this.emailVerified = true;
    this.emailVerifiedAt = new Date();
    if (this.status === UserStatus.PENDING) {
      this.status = UserStatus.ACTIVE;
    }
  }

  recordSuccessfulLogin(ipAddress?: string): void {
    this.lastLoginAt = new Date();
    this.lastLoginIp = ipAddress;
    this.failedLoginAttempts = 0;
    this.lastFailedLoginAt = undefined;
  }

  recordFailedLogin(): void {
    this.failedLoginAttempts += 1;
    this.lastFailedLoginAt = new Date();
    
    // Lock account after 5 failed attempts
    if (this.failedLoginAttempts >= 5) {
      this.lockAccount('Too many failed login attempts');
    }
  }

  lockAccount(reason: string, durationMinutes: number = 30): void {
    this.lockedUntil = new Date(Date.now() + durationMinutes * 60 * 1000);
    this.lockReason = reason;
  }

  unlockAccount(): void {
    this.lockedUntil = undefined;
    this.lockReason = undefined;
    this.failedLoginAttempts = 0;
  }

  enableTwoFactor(secret: string, backupCodes: string[]): void {
    this.twoFactorEnabled = true;
    this.twoFactorSecret = secret;
    this.backupCodes = backupCodes;
  }

  disableTwoFactor(): void {
    this.twoFactorEnabled = false;
    this.twoFactorSecret = undefined;
    this.backupCodes = undefined;
    this.lastTwoFactorUsed = undefined;
  }

  recordTwoFactorUsage(): void {
    this.lastTwoFactorUsed = new Date();
  }

  updateMembershipTier(tier: MembershipTier): void {
    this.membershipTier = tier;
  }

  acceptTermsAndPrivacy(): void {
    const now = new Date();
    this.termsAcceptedAt = now;
    this.privacyPolicyAcceptedAt = now;
    this.dataProcessingConsent = true;
  }

  grantMarketingConsent(): void {
    this.marketingConsent = true;
  }

  revokeMarketingConsent(): void {
    this.marketingConsent = false;
  }

  // Static helper methods
  static generateBackupCodes(count: number = 8): string[] {
    const codes: string[] = [];
    for (let i = 0; i < count; i++) {
      const code = Math.random().toString(36).substring(2, 10).toUpperCase();
      codes.push(code);
    }
    return codes;
  }
}
