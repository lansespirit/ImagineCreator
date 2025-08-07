# User Management System - Data Models

## Overview

This document defines the complete data model structure for the User Management
System, including TypeScript interfaces, entity definitions, and database
relationships. All models follow strict TypeScript typing and NestJS best
practices.

## Core Entities

### User Entity

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  OneToMany,
  Index,
} from 'typeorm';
import { UserMembership } from './user-membership.entity';
import { UserSession } from './user-session.entity';
import { UserPreferences } from './user-preferences.entity';

@Entity('users')
@Index(['email'], { unique: true })
@Index(['status'])
@Index(['role'])
@Index(['createdAt'])
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  @Index('idx_user_email')
  email: string;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  @Column({ type: 'varchar', length: 100 })
  firstName: string;

  @Column({ type: 'varchar', length: 100 })
  lastName: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  avatar?: string;

  @Column({
    type: 'enum',
    enum: UserStatus,
    default: UserStatus.Pending,
  })
  status: UserStatus;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.User,
  })
  role: UserRole;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastLoginAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  emailVerifiedAt?: Date;

  @Column({ type: 'varchar', length: 255, nullable: true })
  emailVerificationToken?: string;

  @Column({ type: 'timestamp', nullable: true })
  emailVerificationExpires?: Date;

  @Column({ type: 'varchar', length: 255, nullable: true })
  passwordResetToken?: string;

  @Column({ type: 'timestamp', nullable: true })
  passwordResetExpires?: Date;

  @Column({ type: 'int', default: 0 })
  failedLoginAttempts: number;

  @Column({ type: 'timestamp', nullable: true })
  lockedUntil?: Date;

  // Relationships
  @OneToOne(() => UserMembership, membership => membership.user, {
    cascade: true,
  })
  membership: UserMembership;

  @OneToOne(() => UserPreferences, preferences => preferences.user, {
    cascade: true,
  })
  preferences: UserPreferences;

  @OneToMany(() => UserSession, session => session.user, { cascade: true })
  sessions: UserSession[];

  // Virtual properties
  get fullName(): string {
    return `${this.firstName} ${this.lastName}`.trim();
  }

  get isEmailVerified(): boolean {
    return !!this.emailVerifiedAt;
  }

  get isLocked(): boolean {
    return !!this.lockedUntil && this.lockedUntil > new Date();
  }

  get isActive(): boolean {
    return (
      this.status === UserStatus.Active &&
      this.isEmailVerified &&
      !this.isLocked
    );
  }
}
```

### User Status Enumeration

```typescript
export enum UserStatus {
  Pending = 'PENDING', // Email verification pending
  Active = 'ACTIVE', // Fully active account
  Inactive = 'INACTIVE', // Temporarily deactivated
  Suspended = 'SUSPENDED', // Suspended for policy violation
  Deleted = 'DELETED', // Soft deleted account
}
```

### User Role Enumeration

```typescript
export enum UserRole {
  User = 'USER', // Standard user permissions
  Moderator = 'MODERATOR', // Content moderation permissions
  Admin = 'ADMIN', // System administration
  SuperAdmin = 'SUPER_ADMIN', // Full system access
}
```

### User Membership Entity

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { User } from './user.entity';
import { UserSubscription } from './user-subscription.entity';
import { UsageMetrics } from './usage-metrics.entity';

@Entity('user_memberships')
export class UserMembership {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({
    type: 'enum',
    enum: MembershipTier,
    default: MembershipTier.Free,
  })
  tier: MembershipTier;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  tierStartDate: Date;

  @Column({ type: 'timestamp', nullable: true })
  tierEndDate?: Date;

  @Column({ type: 'jsonb', default: '{}' })
  customLimits: ResourceLimits;

  @Column({ type: 'boolean', default: true })
  autoRenew: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relationships
  @OneToOne(() => User, user => user.membership)
  @JoinColumn({ name: 'userId' })
  user: User;

  @OneToMany(() => UserSubscription, subscription => subscription.membership)
  subscriptions: UserSubscription[];

  @OneToOne(() => UsageMetrics, metrics => metrics.membership, {
    cascade: true,
  })
  currentUsage: UsageMetrics;

  // Helper methods
  get effectiveLimits(): ResourceLimits {
    const tierLimits = MEMBERSHIP_TIER_LIMITS[this.tier];
    return { ...tierLimits, ...this.customLimits };
  }

  get isActive(): boolean {
    return !this.tierEndDate || this.tierEndDate > new Date();
  }
}
```

### Membership Tier Enumeration

```typescript
export enum MembershipTier {
  Free = 'FREE',
  Starter = 'STARTER',
  Professional = 'PROFESSIONAL',
  Business = 'BUSINESS',
  Enterprise = 'ENTERPRISE',
}
```

### Resource Limits Interface

```typescript
export interface ResourceLimits {
  // Image Generation Limits
  imagesPerMonth: number;
  concurrentGenerations: number;
  maxImageResolution: string; // e.g., "1024x1024"

  // Template Limits
  templatesPerMonth: number;
  privateTemplates: number;
  templateCollections: number;

  // Storage Limits
  storageGB: number;
  imageRetentionDays: number;

  // API Limits
  apiCallsPerDay: number;
  apiCallsPerMinute: number;

  // Session Limits
  maxConcurrentSessions: number;
  sessionTimeoutMinutes: number;

  // Feature Access
  advancedFeatures: string[];
  prioritySupport: boolean;
  customIntegrations: boolean;
}

// Predefined tier limits
export const MEMBERSHIP_TIER_LIMITS: Record<MembershipTier, ResourceLimits> = {
  [MembershipTier.Free]: {
    imagesPerMonth: 5,
    concurrentGenerations: 1,
    maxImageResolution: '512x512',
    templatesPerMonth: 2,
    privateTemplates: 0,
    templateCollections: 1,
    storageGB: 0.1,
    imageRetentionDays: 7,
    apiCallsPerDay: 100,
    apiCallsPerMinute: 10,
    maxConcurrentSessions: 1,
    sessionTimeoutMinutes: 60,
    advancedFeatures: [],
    prioritySupport: false,
    customIntegrations: false,
  },
  [MembershipTier.Starter]: {
    imagesPerMonth: 50,
    concurrentGenerations: 2,
    maxImageResolution: '1024x1024',
    templatesPerMonth: 10,
    privateTemplates: 5,
    templateCollections: 3,
    storageGB: 1,
    imageRetentionDays: 30,
    apiCallsPerDay: 1000,
    apiCallsPerMinute: 50,
    maxConcurrentSessions: 2,
    sessionTimeoutMinutes: 120,
    advancedFeatures: ['basic_editing'],
    prioritySupport: false,
    customIntegrations: false,
  },
  [MembershipTier.Professional]: {
    imagesPerMonth: 500,
    concurrentGenerations: 5,
    maxImageResolution: '2048x2048',
    templatesPerMonth: 50,
    privateTemplates: 25,
    templateCollections: 10,
    storageGB: 10,
    imageRetentionDays: 90,
    apiCallsPerDay: 10000,
    apiCallsPerMinute: 200,
    maxConcurrentSessions: 5,
    sessionTimeoutMinutes: 240,
    advancedFeatures: ['advanced_editing', 'batch_processing'],
    prioritySupport: true,
    customIntegrations: false,
  },
  [MembershipTier.Business]: {
    imagesPerMonth: 2000,
    concurrentGenerations: 10,
    maxImageResolution: '4096x4096',
    templatesPerMonth: 200,
    privateTemplates: 100,
    templateCollections: 25,
    storageGB: 50,
    imageRetentionDays: 365,
    apiCallsPerDay: 50000,
    apiCallsPerMinute: 500,
    maxConcurrentSessions: 10,
    sessionTimeoutMinutes: 480,
    advancedFeatures: ['team_collaboration', 'api_access', 'white_labeling'],
    prioritySupport: true,
    customIntegrations: true,
  },
  [MembershipTier.Enterprise]: {
    imagesPerMonth: -1, // Unlimited
    concurrentGenerations: 25,
    maxImageResolution: '8192x8192',
    templatesPerMonth: -1, // Unlimited
    privateTemplates: -1, // Unlimited
    templateCollections: -1, // Unlimited
    storageGB: -1, // Unlimited
    imageRetentionDays: -1, // Unlimited
    apiCallsPerDay: -1, // Unlimited
    apiCallsPerMinute: 1000,
    maxConcurrentSessions: -1, // Unlimited
    sessionTimeoutMinutes: 1440, // 24 hours
    advancedFeatures: ['all'],
    prioritySupport: true,
    customIntegrations: true,
  },
};
```

### User Subscription Entity

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserMembership } from './user-membership.entity';

@Entity('user_subscriptions')
@Index(['status'])
@Index(['providerId'])
@Index(['currentPeriodEnd'])
export class UserSubscription {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  membershipId: string;

  @Column({ type: 'varchar', length: 100 })
  planId: string;

  @Column({
    type: 'enum',
    enum: SubscriptionStatus,
    default: SubscriptionStatus.Active,
  })
  status: SubscriptionStatus;

  @Column({
    type: 'enum',
    enum: PaymentProvider,
  })
  provider: PaymentProvider;

  @Column({ type: 'varchar', length: 255 })
  providerId: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  providerCustomerId?: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  amount: number;

  @Column({ type: 'varchar', length: 3, default: 'USD' })
  currency: string;

  @Column({
    type: 'enum',
    enum: BillingInterval,
    default: BillingInterval.Monthly,
  })
  interval: BillingInterval;

  @Column({ type: 'timestamp' })
  currentPeriodStart: Date;

  @Column({ type: 'timestamp' })
  currentPeriodEnd: Date;

  @Column({ type: 'boolean', default: false })
  cancelAtPeriodEnd: boolean;

  @Column({ type: 'timestamp', nullable: true })
  canceledAt?: Date;

  @Column({ type: 'timestamp', nullable: true })
  trialStart?: Date;

  @Column({ type: 'timestamp', nullable: true })
  trialEnd?: Date;

  @Column({ type: 'jsonb', nullable: true })
  paymentMethod?: PaymentMethodDetails;

  @Column({ type: 'jsonb', default: '{}' })
  metadata: Record<string, any>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relationships
  @ManyToOne(() => UserMembership, membership => membership.subscriptions)
  @JoinColumn({ name: 'membershipId' })
  membership: UserMembership;

  // Helper methods
  get isActive(): boolean {
    return (
      this.status === SubscriptionStatus.Active &&
      this.currentPeriodEnd > new Date() &&
      !this.cancelAtPeriodEnd
    );
  }

  get daysUntilRenewal(): number {
    const now = new Date();
    const renewal = new Date(this.currentPeriodEnd);
    return Math.ceil(
      (renewal.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );
  }

  get isInTrial(): boolean {
    const now = new Date();
    return (
      !!this.trialStart &&
      !!this.trialEnd &&
      now >= this.trialStart &&
      now <= this.trialEnd
    );
  }
}
```

### Subscription Related Enumerations

```typescript
export enum SubscriptionStatus {
  Active = 'ACTIVE',
  PastDue = 'PAST_DUE',
  Canceled = 'CANCELED',
  Unpaid = 'UNPAID',
  Trialing = 'TRIALING',
  Incomplete = 'INCOMPLETE',
  IncompleteExpired = 'INCOMPLETE_EXPIRED',
}

export enum PaymentProvider {
  Stripe = 'STRIPE',
  PayPal = 'PAYPAL',
}

export enum BillingInterval {
  Monthly = 'MONTHLY',
  Annual = 'ANNUAL',
}

export interface PaymentMethodDetails {
  type: 'card' | 'paypal' | 'bank_account';
  brand?: string;
  last4?: string;
  expiryMonth?: number;
  expiryYear?: number;
  country?: string;
}
```

### User Session Entity

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';

@Entity('user_sessions')
@Index(['userId'])
@Index(['isActive'])
@Index(['expiresAt'])
@Index(['lastActivityAt'])
export class UserSession {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  refreshToken: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  deviceId?: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  userAgent?: string;

  @Column({ type: 'inet', nullable: true })
  ipAddress?: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  location?: string;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'timestamp' })
  expiresAt: Date;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  lastActivityAt: Date;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ type: 'jsonb', default: '{}' })
  metadata: SessionMetadata;

  // Relationships
  @ManyToOne(() => User, user => user.sessions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User;

  // Helper methods
  get isExpired(): boolean {
    return this.expiresAt < new Date();
  }

  get isValid(): boolean {
    return this.isActive && !this.isExpired;
  }

  get deviceInfo(): string {
    if (this.userAgent) {
      // Parse user agent for device information
      return this.parseUserAgent(this.userAgent);
    }
    return 'Unknown Device';
  }

  private parseUserAgent(userAgent: string): string {
    // Simple user agent parsing - in production, use a library like ua-parser-js
    if (userAgent.includes('Mobile')) return 'Mobile Device';
    if (userAgent.includes('Tablet')) return 'Tablet';
    if (userAgent.includes('Windows')) return 'Windows PC';
    if (userAgent.includes('Mac')) return 'Mac';
    if (userAgent.includes('Linux')) return 'Linux';
    return 'Unknown Device';
  }
}

export interface SessionMetadata {
  loginMethod?: 'password' | 'sso' | 'magic_link';
  twoFactorUsed?: boolean;
  rememberMe?: boolean;
  sessionType?: 'web' | 'mobile' | 'api';
  clientVersion?: string;
}
```

### User Preferences Entity

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity('user_preferences')
export class UserPreferences {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  userId: string;

  // Localization Preferences
  @Column({ type: 'varchar', length: 10, default: 'en' })
  language: string;

  @Column({ type: 'varchar', length: 50, default: 'UTC' })
  timezone: string;

  @Column({ type: 'varchar', length: 10, default: 'USD' })
  currency: string;

  @Column({
    type: 'enum',
    enum: DateFormat,
    default: DateFormat.ISO,
  })
  dateFormat: DateFormat;

  // UI Preferences
  @Column({
    type: 'enum',
    enum: Theme,
    default: Theme.Auto,
  })
  theme: Theme;

  @Column({ type: 'boolean', default: true })
  compactMode: boolean;

  @Column({ type: 'boolean', default: true })
  showTutorials: boolean;

  @Column({ type: 'jsonb', default: '{}' })
  dashboardLayout: DashboardLayoutConfig;

  // Notification Preferences
  @Column({ type: 'jsonb', default: '{}' })
  notifications: NotificationSettings;

  // Privacy Preferences
  @Column({ type: 'jsonb', default: '{}' })
  privacy: PrivacySettings;

  // Content Preferences
  @Column({ type: 'jsonb', default: '[]' })
  favoriteTemplateCategories: string[];

  @Column({ type: 'jsonb', default: '{}' })
  defaultImageSettings: DefaultImageSettings;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relationships
  @OneToOne(() => User, user => user.preferences)
  @JoinColumn({ name: 'userId' })
  user: User;
}

export enum Theme {
  Light = 'LIGHT',
  Dark = 'DARK',
  Auto = 'AUTO',
}

export enum DateFormat {
  ISO = 'YYYY-MM-DD',
  US = 'MM/DD/YYYY',
  EU = 'DD/MM/YYYY',
  Relative = 'RELATIVE',
}

export interface NotificationSettings {
  email: {
    marketing: boolean;
    productUpdates: boolean;
    securityAlerts: boolean;
    billing: boolean;
    socialActivity: boolean;
  };
  push: {
    enabled: boolean;
    generationComplete: boolean;
    collaborationInvites: boolean;
    systemMaintenance: boolean;
  };
  inApp: {
    enabled: boolean;
    tips: boolean;
    achievements: boolean;
    milestones: boolean;
  };
}

export interface PrivacySettings {
  profileVisibility: 'public' | 'private' | 'friends';
  showOnlineStatus: boolean;
  allowDirectMessages: boolean;
  shareUsageData: boolean;
  allowDataProcessing: boolean;
  marketingOptIn: boolean;
}

export interface DashboardLayoutConfig {
  widgets: {
    id: string;
    position: { x: number; y: number };
    size: { width: number; height: number };
    visible: boolean;
  }[];
  layout: 'grid' | 'list' | 'card';
  itemsPerPage: number;
}

export interface DefaultImageSettings {
  resolution: string;
  format: 'png' | 'jpg' | 'webp';
  quality: number;
  style: string;
  aspectRatio: string;
}
```

### Usage Metrics Entity

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { UserMembership } from './user-membership.entity';

@Entity('usage_metrics')
@Index(['membershipId'])
@Index(['resetDate'])
export class UsageMetrics {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  membershipId: string;

  // Current Period Usage
  @Column({ type: 'int', default: 0 })
  imagesGenerated: number;

  @Column({ type: 'int', default: 0 })
  templatesCreated: number;

  @Column({ type: 'decimal', precision: 10, scale: 3, default: 0 })
  storageUsedGB: number;

  @Column({ type: 'int', default: 0 })
  apiCallsToday: number;

  @Column({ type: 'int', default: 0 })
  concurrentGenerations: number;

  // Reset Tracking
  @Column({ type: 'timestamp' })
  resetDate: Date;

  @Column({ type: 'timestamp' })
  lastApiCallReset: Date;

  // Historical Data
  @Column({ type: 'jsonb', default: '{}' })
  dailyUsage: Record<string, DailyUsage>;

  @Column({ type: 'jsonb', default: '{}' })
  monthlyUsage: Record<string, MonthlyUsage>;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Relationships
  @OneToOne(() => UserMembership, membership => membership.currentUsage)
  @JoinColumn({ name: 'membershipId' })
  membership: UserMembership;

  // Helper methods
  checkLimit(resource: keyof ResourceLimits, amount: number = 1): boolean {
    const limits = this.membership.effectiveLimits;
    const limit = limits[resource] as number;

    if (limit === -1) return true; // Unlimited

    switch (resource) {
      case 'imagesPerMonth':
        return this.imagesGenerated + amount <= limit;
      case 'templatesPerMonth':
        return this.templatesCreated + amount <= limit;
      case 'apiCallsPerDay':
        return this.apiCallsToday + amount <= limit;
      case 'storageGB':
        return this.storageUsedGB + amount <= limit;
      case 'concurrentGenerations':
        return this.concurrentGenerations + amount <= limit;
      default:
        return true;
    }
  }

  incrementUsage(resource: keyof ResourceLimits, amount: number = 1): void {
    switch (resource) {
      case 'imagesPerMonth':
        this.imagesGenerated += amount;
        break;
      case 'templatesPerMonth':
        this.templatesCreated += amount;
        break;
      case 'apiCallsPerDay':
        this.apiCallsToday += amount;
        break;
      case 'storageGB':
        this.storageUsedGB += amount;
        break;
      case 'concurrentGenerations':
        this.concurrentGenerations += amount;
        break;
    }
  }
}

export interface DailyUsage {
  date: string;
  imagesGenerated: number;
  templatesCreated: number;
  apiCalls: number;
  storageUsed: number;
}

export interface MonthlyUsage {
  month: string;
  totalImages: number;
  totalTemplates: number;
  totalApiCalls: number;
  peakStorageUsed: number;
  averageDailyUsage: number;
}
```

## Permission System

### Permission Enumeration

```typescript
export enum Permission {
  // User Management Permissions
  CreateUser = 'CREATE_USER',
  ReadUser = 'READ_USER',
  UpdateUser = 'UPDATE_USER',
  DeleteUser = 'DELETE_USER',
  ManageUserRoles = 'MANAGE_USER_ROLES',
  ViewUserAnalytics = 'VIEW_USER_ANALYTICS',

  // Template Management Permissions
  CreateTemplate = 'CREATE_TEMPLATE',
  ReadTemplate = 'READ_TEMPLATE',
  UpdateTemplate = 'UPDATE_TEMPLATE',
  DeleteTemplate = 'DELETE_TEMPLATE',
  PublishTemplate = 'PUBLISH_TEMPLATE',
  ModerateTemplate = 'MODERATE_TEMPLATE',

  // Image Generation Permissions
  GenerateImage = 'GENERATE_IMAGE',
  DownloadImage = 'DOWNLOAD_IMAGE',
  ShareImage = 'SHARE_IMAGE',
  BulkGenerate = 'BULK_GENERATE',

  // Analytics Permissions
  ViewOwnAnalytics = 'VIEW_OWN_ANALYTICS',
  ViewAllAnalytics = 'VIEW_ALL_ANALYTICS',
  ExportAnalytics = 'EXPORT_ANALYTICS',
  ConfigureAnalytics = 'CONFIGURE_ANALYTICS',

  // System Administration Permissions
  ManageSystem = 'MANAGE_SYSTEM',
  ViewSystemLogs = 'VIEW_SYSTEM_LOGS',
  ConfigureSystem = 'CONFIGURE_SYSTEM',
  ManageBackups = 'MANAGE_BACKUPS',

  // Billing and Subscription Permissions
  ViewBilling = 'VIEW_BILLING',
  ManageBilling = 'MANAGE_BILLING',
  ProcessRefunds = 'PROCESS_REFUNDS',
  ViewAllBilling = 'VIEW_ALL_BILLING',
}
```

### Role Permission Matrix

```typescript
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  [UserRole.User]: [
    Permission.ReadUser,
    Permission.UpdateUser,
    Permission.CreateTemplate,
    Permission.ReadTemplate,
    Permission.UpdateTemplate,
    Permission.DeleteTemplate,
    Permission.GenerateImage,
    Permission.DownloadImage,
    Permission.ShareImage,
    Permission.ViewOwnAnalytics,
    Permission.ViewBilling,
    Permission.ManageBilling,
  ],

  [UserRole.Moderator]: [
    ...ROLE_PERMISSIONS[UserRole.User],
    Permission.ModerateTemplate,
    Permission.ViewUserAnalytics,
    Permission.PublishTemplate,
  ],

  [UserRole.Admin]: [
    ...ROLE_PERMISSIONS[UserRole.Moderator],
    Permission.CreateUser,
    Permission.DeleteUser,
    Permission.ManageUserRoles,
    Permission.ViewAllAnalytics,
    Permission.ExportAnalytics,
    Permission.ConfigureAnalytics,
    Permission.ViewSystemLogs,
    Permission.ViewAllBilling,
    Permission.ProcessRefunds,
  ],

  [UserRole.SuperAdmin]: [...Object.values(Permission)],
};
```

## Database Relationships

```sql
-- User Management System Database Schema

-- Users table (primary entity)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  avatar VARCHAR(500),
  status user_status_enum DEFAULT 'PENDING',
  role user_role_enum DEFAULT 'USER',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login_at TIMESTAMP,
  email_verified_at TIMESTAMP,
  email_verification_token VARCHAR(255),
  email_verification_expires TIMESTAMP,
  password_reset_token VARCHAR(255),
  password_reset_expires TIMESTAMP,
  failed_login_attempts INTEGER DEFAULT 0,
  locked_until TIMESTAMP
);

-- User memberships (one-to-one with users)
CREATE TABLE user_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tier membership_tier_enum DEFAULT 'FREE',
  tier_start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  tier_end_date TIMESTAMP,
  custom_limits JSONB DEFAULT '{}',
  auto_renew BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User subscriptions (many-to-one with memberships)
CREATE TABLE user_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id UUID NOT NULL REFERENCES user_memberships(id) ON DELETE CASCADE,
  plan_id VARCHAR(100) NOT NULL,
  status subscription_status_enum DEFAULT 'ACTIVE',
  provider payment_provider_enum NOT NULL,
  provider_id VARCHAR(255) NOT NULL,
  provider_customer_id VARCHAR(255),
  amount DECIMAL(10,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  interval billing_interval_enum DEFAULT 'MONTHLY',
  current_period_start TIMESTAMP NOT NULL,
  current_period_end TIMESTAMP NOT NULL,
  cancel_at_period_end BOOLEAN DEFAULT false,
  canceled_at TIMESTAMP,
  trial_start TIMESTAMP,
  trial_end TIMESTAMP,
  payment_method JSONB,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- User sessions (many-to-one with users)
CREATE TABLE user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  refresh_token VARCHAR(255) UNIQUE NOT NULL,
  device_id VARCHAR(255),
  user_agent VARCHAR(500),
  ip_address INET,
  location VARCHAR(100),
  is_active BOOLEAN DEFAULT true,
  expires_at TIMESTAMP NOT NULL,
  last_activity_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  metadata JSONB DEFAULT '{}'
);

-- User preferences (one-to-one with users)
CREATE TABLE user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  language VARCHAR(10) DEFAULT 'en',
  timezone VARCHAR(50) DEFAULT 'UTC',
  currency VARCHAR(10) DEFAULT 'USD',
  date_format date_format_enum DEFAULT 'YYYY-MM-DD',
  theme theme_enum DEFAULT 'AUTO',
  compact_mode BOOLEAN DEFAULT true,
  show_tutorials BOOLEAN DEFAULT true,
  dashboard_layout JSONB DEFAULT '{}',
  notifications JSONB DEFAULT '{}',
  privacy JSONB DEFAULT '{}',
  favorite_template_categories JSONB DEFAULT '[]',
  default_image_settings JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Usage metrics (one-to-one with memberships)
CREATE TABLE usage_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  membership_id UUID NOT NULL REFERENCES user_memberships(id) ON DELETE CASCADE,
  images_generated INTEGER DEFAULT 0,
  templates_created INTEGER DEFAULT 0,
  storage_used_gb DECIMAL(10,3) DEFAULT 0,
  api_calls_today INTEGER DEFAULT 0,
  concurrent_generations INTEGER DEFAULT 0,
  reset_date TIMESTAMP NOT NULL,
  last_api_call_reset TIMESTAMP NOT NULL,
  daily_usage JSONB DEFAULT '{}',
  monthly_usage JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_created_at ON users(created_at);

CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_is_active ON user_sessions(is_active);
CREATE INDEX idx_user_sessions_expires_at ON user_sessions(expires_at);

CREATE INDEX idx_user_subscriptions_status ON user_subscriptions(status);
CREATE INDEX idx_user_subscriptions_provider_id ON user_subscriptions(provider_id);
CREATE INDEX idx_user_subscriptions_current_period_end ON user_subscriptions(current_period_end);

CREATE INDEX idx_usage_metrics_membership_id ON usage_metrics(membership_id);
CREATE INDEX idx_usage_metrics_reset_date ON usage_metrics(reset_date);
```

## Data Transfer Objects (DTOs)

### User DTOs

```typescript
import {
  IsEmail,
  IsString,
  MinLength,
  Matches,
  IsOptional,
  IsEnum,
  IsBoolean,
  ValidateNested,
  IsUUID,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({
    example: 'user@example.com',
    description: 'User email address',
  })
  @IsEmail({}, { message: 'Please provide a valid email address' })
  email: string;

  @ApiProperty({
    example: 'SecurePass123!',
    description: 'Password (8+ chars, uppercase, lowercase, number)',
    minLength: 8,
  })
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters long' })
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message:
      'Password must contain uppercase, lowercase, number and special character',
  })
  password: string;

  @ApiProperty({
    example: 'John',
    description: 'User first name',
    maxLength: 100,
  })
  @IsString()
  @MinLength(1, { message: 'First name is required' })
  firstName: string;

  @ApiProperty({
    example: 'Doe',
    description: 'User last name',
    maxLength: 100,
  })
  @IsString()
  @MinLength(1, { message: 'Last name is required' })
  lastName: string;

  @ApiProperty({
    example: true,
    description: 'Terms and conditions acceptance',
  })
  @IsBoolean()
  acceptTerms: boolean;

  @ApiPropertyOptional({
    example: false,
    description: 'Marketing emails consent',
  })
  @IsOptional()
  @IsBoolean()
  marketingConsent?: boolean;

  @ApiPropertyOptional({
    example: MembershipTier.Free,
    enum: MembershipTier,
    description: 'Initial membership tier',
  })
  @IsOptional()
  @IsEnum(MembershipTier)
  initialTier?: MembershipTier;
}

export class UpdateUserDto {
  @ApiPropertyOptional({ example: 'John', description: 'User first name' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  firstName?: string;

  @ApiPropertyOptional({ example: 'Doe', description: 'User last name' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  lastName?: string;

  @ApiPropertyOptional({
    example: 'https://example.com/avatar.jpg',
    description: 'Avatar URL',
  })
  @IsOptional()
  @IsString()
  avatar?: string;

  @ApiPropertyOptional({
    type: 'object',
    description: 'User preferences object',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => UpdateUserPreferencesDto)
  preferences?: UpdateUserPreferencesDto;
}

export class UpdateUserPreferencesDto {
  @ApiPropertyOptional({ example: 'en', description: 'Language code' })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiPropertyOptional({ example: 'UTC', description: 'Timezone' })
  @IsOptional()
  @IsString()
  timezone?: string;

  @ApiPropertyOptional({
    example: Theme.Dark,
    enum: Theme,
    description: 'UI theme preference',
  })
  @IsOptional()
  @IsEnum(Theme)
  theme?: Theme;

  @ApiPropertyOptional({
    type: 'object',
    description: 'Notification settings',
  })
  @IsOptional()
  notifications?: Partial<NotificationSettings>;

  @ApiPropertyOptional({
    type: 'object',
    description: 'Privacy settings',
  })
  @IsOptional()
  privacy?: Partial<PrivacySettings>;
}

export class UserResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ example: 'user@example.com' })
  email: string;

  @ApiProperty({ example: 'John' })
  firstName: string;

  @ApiProperty({ example: 'Doe' })
  lastName: string;

  @ApiProperty({ example: 'John Doe' })
  fullName: string;

  @ApiPropertyOptional({ example: 'https://example.com/avatar.jpg' })
  avatar?: string;

  @ApiProperty({ enum: UserStatus, example: UserStatus.Active })
  status: UserStatus;

  @ApiProperty({ enum: UserRole, example: UserRole.User })
  role: UserRole;

  @ApiProperty({ example: true })
  isEmailVerified: boolean;

  @ApiProperty({ example: '2024-01-15T10:30:00Z' })
  createdAt: Date;

  @ApiPropertyOptional({ example: '2024-01-20T15:45:00Z' })
  lastLoginAt?: Date;

  @ApiProperty({ type: 'object' })
  membership: UserMembershipResponseDto;

  @ApiProperty({ type: 'object' })
  preferences: UserPreferences;
}

export class UserMembershipResponseDto {
  @ApiProperty({ enum: MembershipTier, example: MembershipTier.Professional })
  tier: MembershipTier;

  @ApiProperty({ example: '2024-01-15T10:30:00Z' })
  tierStartDate: Date;

  @ApiPropertyOptional({ example: '2024-02-15T10:30:00Z' })
  tierEndDate?: Date;

  @ApiProperty({ type: 'object' })
  limits: ResourceLimits;

  @ApiProperty({ type: 'object' })
  usage: UsageMetrics;

  @ApiPropertyOptional({ type: 'object' })
  subscription?: UserSubscriptionResponseDto;
}

export class UserSubscriptionResponseDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  id: string;

  @ApiProperty({ example: 'pro_monthly' })
  planId: string;

  @ApiProperty({ enum: SubscriptionStatus, example: SubscriptionStatus.Active })
  status: SubscriptionStatus;

  @ApiProperty({ enum: PaymentProvider, example: PaymentProvider.Stripe })
  provider: PaymentProvider;

  @ApiProperty({ example: 29.99 })
  amount: number;

  @ApiProperty({ example: 'USD' })
  currency: string;

  @ApiProperty({ enum: BillingInterval, example: BillingInterval.Monthly })
  interval: BillingInterval;

  @ApiProperty({ example: '2024-01-15T10:30:00Z' })
  currentPeriodStart: Date;

  @ApiProperty({ example: '2024-02-15T10:30:00Z' })
  currentPeriodEnd: Date;

  @ApiProperty({ example: false })
  cancelAtPeriodEnd: boolean;

  @ApiProperty({ example: 15 })
  daysUntilRenewal: number;

  @ApiPropertyOptional({ type: 'object' })
  paymentMethod?: PaymentMethodDetails;
}
```

### Authentication DTOs

```typescript
export class LoginDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'SecurePass123!' })
  @IsString()
  @MinLength(1)
  password: string;

  @ApiPropertyOptional({
    example: false,
    description: 'Keep user logged in for extended period',
  })
  @IsOptional()
  @IsBoolean()
  rememberMe?: boolean;

  @ApiPropertyOptional({
    example: 'web_app_v1.2.0',
    description: 'Client application identifier',
  })
  @IsOptional()
  @IsString()
  clientId?: string;
}

export class RefreshTokenDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  @IsString()
  refreshToken: string;
}

export class ChangePasswordDto {
  @ApiProperty({ example: 'CurrentPass123!' })
  @IsString()
  currentPassword: string;

  @ApiProperty({ example: 'NewSecurePass123!' })
  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message:
      'Password must contain uppercase, lowercase, number and special character',
  })
  newPassword: string;
}

export class ForgotPasswordDto {
  @ApiProperty({ example: 'user@example.com' })
  @IsEmail()
  email: string;
}

export class ResetPasswordDto {
  @ApiProperty({ example: 'reset_token_here' })
  @IsString()
  token: string;

  @ApiProperty({ example: 'NewSecurePass123!' })
  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
    message:
      'Password must contain uppercase, lowercase, number and special character',
  })
  newPassword: string;
}

export class AuthResponseDto {
  @ApiProperty({ type: UserResponseDto })
  user: UserResponseDto;

  @ApiProperty({ type: 'object' })
  tokens: AuthTokensDto;

  @ApiPropertyOptional({ type: 'object' })
  sessionInfo?: SessionInfoDto;

  @ApiPropertyOptional({ example: false })
  requiresEmailVerification?: boolean;
}

export class AuthTokensDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  accessToken: string;

  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  refreshToken: string;

  @ApiProperty({ example: 900 })
  expiresIn: number;

  @ApiProperty({ example: 'Bearer' })
  tokenType: string;
}

export class SessionInfoDto {
  @ApiProperty({ example: '123e4567-e89b-12d3-a456-426614174000' })
  sessionId: string;

  @ApiProperty({ example: 'Chrome on Windows' })
  deviceInfo: string;

  @ApiProperty({ example: '192.168.1.1' })
  ipAddress: string;

  @ApiPropertyOptional({ example: 'New York, US' })
  location?: string;

  @ApiProperty({ example: '2024-01-22T10:30:00Z' })
  expiresAt: Date;
}
```

This comprehensive data model provides the foundation for the User Management
System with proper TypeScript typing, database relationships, and validation
rules. All entities follow NestJS best practices and include proper indexing for
performance optimization.
