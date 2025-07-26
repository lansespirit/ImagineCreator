/**
 * @fileoverview User Metrics Entity
 *
 * Comprehensive user behavior and engagement tracking with
 * lifecycle analysis, segmentation, and predictive scoring.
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

import {
  UserSegment,
  EngagementLevel,
  RiskLevel,
  UserLifecycleStage,
  ActivityType,
} from '@imagine-creator/shared';

import { User } from './user.entity';

@Entity('user_metrics')
@Index(['userId'], { unique: true })
@Index(['segment', 'engagementLevel'])
@Index(['lifecycleStage', 'updatedAt'])
@Index(['riskLevel', 'churnRisk'])
export class UserMetrics {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid', unique: true })
  userId!: string;

  // Basic Engagement Metrics
  @Column({ name: 'total_sessions', type: 'int', default: 0 })
  totalSessions!: number;

  @Column({ name: 'total_session_duration', type: 'int', default: 0 })
  totalSessionDuration!: number; // seconds

  @Column({ name: 'average_session_duration', type: 'decimal', precision: 8, scale: 2, default: 0 })
  averageSessionDuration!: number; // seconds

  @Column({ name: 'last_session_at', type: 'timestamp', nullable: true })
  lastSessionAt?: Date;

  @Column({ name: 'first_session_at', type: 'timestamp', nullable: true })
  firstSessionAt?: Date;

  @Column({ name: 'days_since_last_session', type: 'int', default: 0 })
  daysSinceLastSession!: number;

  // Activity Metrics
  @Column({ name: 'total_actions', type: 'int', default: 0 })
  totalActions!: number;

  @Column({ name: 'actions_per_session', type: 'decimal', precision: 6, scale: 2, default: 0 })
  actionsPerSession!: number;

  @Column({ name: 'activity_breakdown', type: 'jsonb', default: '{}' })
  activityBreakdown!: {
    [key in ActivityType]?: {
      count: number;
      lastPerformed: Date;
      averagePerSession: number;
      trend: 'increasing' | 'stable' | 'decreasing';
    };
  };

  @Column({ name: 'feature_adoption', type: 'jsonb', default: '{}' })
  featureAdoption!: {
    [featureName: string]: {
      adopted: boolean;
      firstUsed?: Date;
      lastUsed?: Date;
      usageCount: number;
      proficiencyLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
    };
  };

  // Generation and Creation Metrics
  @Column({ name: 'total_generations', type: 'int', default: 0 })
  totalGenerations!: number;

  @Column({ name: 'successful_generations', type: 'int', default: 0 })
  successfulGenerations!: number;

  @Column({ name: 'generation_success_rate', type: 'decimal', precision: 4, scale: 3, default: 0 })
  generationSuccessRate!: number;

  @Column({ name: 'average_generation_time', type: 'decimal', precision: 8, scale: 2, default: 0 })
  averageGenerationTime!: number; // seconds

  @Column({ name: 'favorite_styles', type: 'jsonb', default: '[]' })
  favoriteStyles!: Array<{
    style: string;
    usageCount: number;
    successRate: number;
    lastUsed: Date;
  }>;

  @Column({ name: 'preferred_dimensions', type: 'jsonb', default: '{}' })
  preferredDimensions!: {
    width?: number;
    height?: number;
    aspectRatio?: string;
    usageFrequency: number;
  };

  // Social and Collaboration Metrics
  @Column({ name: 'templates_created', type: 'int', default: 0 })
  templatesCreated!: number;

  @Column({ name: 'templates_shared', type: 'int', default: 0 })
  templatesShared!: number;

  @Column({ name: 'templates_forked', type: 'int', default: 0 })
  templatesForked!: number;

  @Column({ name: 'community_score', type: 'decimal', precision: 6, scale: 3, default: 0 })
  communityScore!: number;

  @Column({ name: 'sharing_frequency', type: 'decimal', precision: 4, scale: 3, default: 0 })
  sharingFrequency!: number;

  @Column({ name: 'collaboration_count', type: 'int', default: 0 })
  collaborationCount!: number;

  // User Segmentation and Classification
  @Column({ type: 'enum', enum: UserSegment, default: UserSegment.NEW_USER })
  segment!: UserSegment;

  @Column({
    name: 'engagement_level',
    type: 'enum',
    enum: EngagementLevel,
    default: EngagementLevel.LOW,
  })
  engagementLevel!: EngagementLevel;

  @Column({
    name: 'lifecycle_stage',
    type: 'enum',
    enum: UserLifecycleStage,
    default: UserLifecycleStage.ONBOARDING,
  })
  lifecycleStage!: UserLifecycleStage;

  @Column({ name: 'user_tier', type: 'varchar', length: 20, default: 'free' })
  userTier!: 'free' | 'basic' | 'premium' | 'enterprise';

  // Behavioral Patterns
  @Column({ name: 'usage_patterns', type: 'jsonb', default: '{}' })
  usagePatterns!: {
    peakHours: number[];
    peakDays: string[];
    seasonality: {
      quarter: number;
      month: number;
      dayOfWeek: number;
      hourOfDay: number;
    };
    batchBehavior: {
      averageBatchSize: number;
      batchFrequency: number;
      prefersBatching: boolean;
    };
    explorationTendency: number; // 0-1 scale
    experimentationRate: number; // new features per session
  };

  @Column({ name: 'learning_curve', type: 'jsonb', default: '{}' })
  learningCurve!: {
    onboardingCompleted: boolean;
    onboardingCompletionTime?: number; // seconds
    skillProgression: {
      basic: { completed: boolean; timeToComplete?: number };
      intermediate: { completed: boolean; timeToComplete?: number };
      advanced: { completed: boolean; timeToComplete?: number };
      expert: { completed: boolean; timeToComplete?: number };
    };
    learningVelocity: number; // features learned per week
    helpSeeking: {
      frequency: number;
      preferredChannels: string[];
      selfSufficiencyScore: number;
    };
  };

  // Predictive Metrics and Scoring
  @Column({ name: 'engagement_score', type: 'decimal', precision: 6, scale: 3, default: 0 })
  engagementScore!: number;

  @Column({ name: 'satisfaction_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  satisfactionScore?: number;

  @Column({ name: 'nps_score', type: 'int', nullable: true })
  npsScore?: number; // Net Promoter Score (-100 to 100)

  @Column({ name: 'churn_risk', type: 'decimal', precision: 4, scale: 3, default: 0 })
  churnRisk!: number;

  @Column({ name: 'risk_level', type: 'enum', enum: RiskLevel, default: RiskLevel.LOW })
  riskLevel!: RiskLevel;

  @Column({ name: 'ltv_estimate', type: 'decimal', precision: 10, scale: 2, default: 0 })
  ltvEstimate!: number; // Lifetime value estimate

  @Column({ name: 'conversion_probability', type: 'decimal', precision: 4, scale: 3, default: 0 })
  conversionProbability!: number; // Probability of upgrading

  // Quality and Performance Metrics
  @Column({ name: 'quality_rating', type: 'decimal', precision: 4, scale: 3, default: 0.5 })
  qualityRating!: number;

  @Column({ name: 'error_rate', type: 'decimal', precision: 4, scale: 3, default: 0 })
  errorRate!: number;

  @Column({ name: 'support_tickets', type: 'int', default: 0 })
  supportTickets!: number;

  @Column({ name: 'feedback_provided', type: 'int', default: 0 })
  feedbackProvided!: number;

  @Column({ name: 'bug_reports', type: 'int', default: 0 })
  bugReports!: number;

  @Column({ name: 'feature_requests', type: 'int', default: 0 })
  featureRequests!: number;

  // Financial Metrics
  @Column({ name: 'total_spent', type: 'decimal', precision: 10, scale: 2, default: 0 })
  totalSpent!: number;

  @Column({ name: 'monthly_spend', type: 'decimal', precision: 8, scale: 2, default: 0 })
  monthlySpend!: number;

  @Column({ name: 'spending_trend', type: 'varchar', length: 20, default: 'stable' })
  spendingTrend!: 'increasing' | 'stable' | 'decreasing';

  @Column({ name: 'payment_method_count', type: 'int', default: 0 })
  paymentMethodCount!: number;

  @Column({ name: 'subscription_history', type: 'jsonb', default: '[]' })
  subscriptionHistory!: Array<{
    plan: string;
    startDate: Date;
    endDate?: Date;
    status: 'active' | 'cancelled' | 'expired';
    revenue: number;
  }>;

  // Health and Status Indicators
  @Column({ name: 'health_score', type: 'decimal', precision: 4, scale: 3, default: 0.5 })
  healthScore!: number;

  @Column({ name: 'activity_score', type: 'decimal', precision: 4, scale: 3, default: 0 })
  activityScore!: number;

  @Column({ name: 'growth_score', type: 'decimal', precision: 4, scale: 3, default: 0 })
  growthScore!: number;

  @Column({ name: 'retention_probability', type: 'decimal', precision: 4, scale: 3, default: 0.5 })
  retentionProbability!: number;

  // Cohort and Comparative Analysis
  @Column({ name: 'cohort_month', type: 'varchar', length: 7, nullable: true })
  cohortMonth?: string; // YYYY-MM format

  @Column({ name: 'cohort_week', type: 'varchar', length: 10, nullable: true })
  cohortWeek?: string; // YYYY-WW format

  @Column({ name: 'days_active', type: 'int', default: 0 })
  daysActive!: number;

  @Column({ name: 'streak_current', type: 'int', default: 0 })
  streakCurrent!: number; // Current consecutive days active

  @Column({ name: 'streak_longest', type: 'int', default: 0 })
  streakLongest!: number; // Longest consecutive days active

  // Personalization and Preferences
  @Column({ name: 'preferences', type: 'jsonb', default: '{}' })
  preferences!: {
    themes: string[];
    styles: string[];
    complexity: 'simple' | 'moderate' | 'complex';
    speed_vs_quality: number; // 0 (speed) to 1 (quality)
    innovation_comfort: number; // 0 (conservative) to 1 (experimental)
    social_features: boolean;
    notifications: {
      email: boolean;
      push: boolean;
      inApp: boolean;
      frequency: 'immediate' | 'daily' | 'weekly' | 'never';
    };
  };

  @Column({ name: 'personalization_score', type: 'decimal', precision: 4, scale: 3, default: 0 })
  personalizationScore!: number;

  // Metadata and Tracking
  @Column({ name: 'last_calculated', type: 'timestamp', nullable: true })
  lastCalculated?: Date;

  @Column({ name: 'calculation_version', type: 'varchar', length: 10, default: '1.0' })
  calculationVersion!: string;

  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    dataSource?: string;
    calculationMethod?: string;
    confidenceLevel?: number;
    anomalies?: Array<{
      metric: string;
      value: number;
      expected: number;
      deviation: number;
      timestamp: Date;
    }>;
    benchmarks?: {
      industry?: Record<string, number>;
      tier?: Record<string, number>;
      cohort?: Record<string, number>;
    };
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  // Business Logic Methods
  updateEngagementScore(): void {
    // Engagement score calculation based on multiple factors
    let score = 0;

    // Session frequency component (30%)
    const sessionFrequency = this.totalSessions / Math.max(1, this.daysSinceFirstSession());
    score += Math.min(1, sessionFrequency / 0.5) * 0.3; // Target: 0.5 sessions/day

    // Session duration component (25%)
    const sessionDurationScore = Math.min(1, this.averageSessionDuration / 1800); // Target: 30 minutes
    score += sessionDurationScore * 0.25;

    // Activity level component (25%)
    const activityScore = Math.min(1, this.actionsPerSession / 20); // Target: 20 actions/session
    score += activityScore * 0.25;

    // Feature adoption component (20%)
    const adoptedFeatures = Object.values(this.featureAdoption).filter(f => f.adopted).length;
    const featureScore = Math.min(1, adoptedFeatures / 10); // Target: 10 features
    score += featureScore * 0.2;

    this.engagementScore = Math.min(1, score);
    this.updateEngagementLevel();
  }

  private updateEngagementLevel(): void {
    if (this.engagementScore >= 0.8) {
      this.engagementLevel = EngagementLevel.VERY_HIGH;
    } else if (this.engagementScore >= 0.6) {
      this.engagementLevel = EngagementLevel.HIGH;
    } else if (this.engagementScore >= 0.4) {
      this.engagementLevel = EngagementLevel.MEDIUM;
    } else if (this.engagementScore >= 0.2) {
      this.engagementLevel = EngagementLevel.LOW;
    } else {
      this.engagementLevel = EngagementLevel.VERY_LOW;
    }
  }

  calculateChurnRisk(): void {
    let risk = 0;

    // Recency factor (40%)
    const daysSinceLastSession = this.daysSinceLastSession;
    if (daysSinceLastSession > 30) risk += 0.4;
    else if (daysSinceLastSession > 14) risk += 0.3;
    else if (daysSinceLastSession > 7) risk += 0.15;

    // Engagement decline factor (30%)
    if (this.engagementScore < 0.2) risk += 0.3;
    else if (this.engagementScore < 0.4) risk += 0.15;

    // Support tickets factor (15%)
    if (this.supportTickets > 3) risk += 0.15;
    else if (this.supportTickets > 1) risk += 0.08;

    // Error rate factor (15%)
    if (this.errorRate > 0.1) risk += 0.15;
    else if (this.errorRate > 0.05) risk += 0.08;

    this.churnRisk = Math.min(1, risk);
    this.updateRiskLevel();
  }

  private updateRiskLevel(): void {
    if (this.churnRisk >= 0.8) {
      this.riskLevel = RiskLevel.CRITICAL;
    } else if (this.churnRisk >= 0.6) {
      this.riskLevel = RiskLevel.HIGH;
    } else if (this.churnRisk >= 0.4) {
      this.riskLevel = RiskLevel.MEDIUM;
    } else {
      this.riskLevel = RiskLevel.LOW;
    }
  }

  updateUserSegment(): void {
    // Segment logic based on engagement, value, and lifecycle stage
    if (this.lifecycleStage === UserLifecycleStage.ONBOARDING) {
      this.segment = UserSegment.NEW_USER;
    } else if (this.totalSpent > 1000 && this.engagementScore > 0.7) {
      this.segment = UserSegment.VIP;
    } else if (this.engagementScore > 0.6 && this.totalGenerations > 100) {
      this.segment = UserSegment.POWER_USER;
    } else if (this.churnRisk > 0.6) {
      this.segment = UserSegment.AT_RISK;
    } else if (this.daysSinceLastSession > 30) {
      this.segment = UserSegment.DORMANT;
    } else if (this.engagementScore > 0.4) {
      this.segment = UserSegment.ACTIVE;
    } else {
      this.segment = UserSegment.CASUAL;
    }
  }

  private daysSinceFirstSession(): number {
    if (!this.firstSessionAt) return 1;
    return Math.max(
      1,
      Math.floor((Date.now() - this.firstSessionAt.getTime()) / (1000 * 60 * 60 * 24))
    );
  }

  recordActivity(activityType: ActivityType, duration?: number): void {
    this.totalActions++;

    const activity = this.activityBreakdown[activityType] || {
      count: 0,
      lastPerformed: new Date(),
      averagePerSession: 0,
      trend: 'stable' as const,
    };

    activity.count++;
    activity.lastPerformed = new Date();
    activity.averagePerSession =
      this.totalSessions > 0 ? activity.count / this.totalSessions : activity.count;

    this.activityBreakdown[activityType] = activity;
    this.actionsPerSession =
      this.totalSessions > 0 ? this.totalActions / this.totalSessions : this.totalActions;
  }

  addFeatureUsage(featureName: string, isFirstTime: boolean = false): void {
    if (!this.featureAdoption[featureName]) {
      this.featureAdoption[featureName] = {
        adopted: true,
        firstUsed: new Date(),
        lastUsed: new Date(),
        usageCount: 1,
        proficiencyLevel: 'beginner',
      };
    } else {
      const feature = this.featureAdoption[featureName];
      feature.lastUsed = new Date();
      feature.usageCount++;
      feature.adopted = true;

      // Update proficiency level based on usage
      if (feature.usageCount > 50) {
        feature.proficiencyLevel = 'expert';
      } else if (feature.usageCount > 20) {
        feature.proficiencyLevel = 'advanced';
      } else if (feature.usageCount > 5) {
        feature.proficiencyLevel = 'intermediate';
      }
    }
  }

  calculateHealthScore(): void {
    let score = 0;

    // Engagement component (40%)
    score += this.engagementScore * 0.4;

    // Activity component (25%)
    const activityScore = Math.min(1, this.actionsPerSession / 15);
    score += activityScore * 0.25;

    // Quality component (20%)
    score += this.qualityRating * 0.2;

    // Satisfaction component (15%)
    const satisfactionScore = this.satisfactionScore || 0.5;
    score += satisfactionScore * 0.15;

    this.healthScore = Math.min(1, score);
  }

  getMetricsSummary(): {
    engagement: {
      score: number;
      level: EngagementLevel;
      trend: string;
    };
    activity: {
      totalSessions: number;
      averageDuration: number;
      actionsPerSession: number;
      lastActive: Date | null;
    };
    lifecycle: {
      stage: UserLifecycleStage;
      segment: UserSegment;
      daysSinceFirst: number;
      churnRisk: number;
    };
    performance: {
      generationSuccessRate: number;
      qualityRating: number;
      errorRate: number;
      supportTickets: number;
    };
    value: {
      totalSpent: number;
      ltvEstimate: number;
      conversionProbability: number;
      tier: string;
    };
  } {
    return {
      engagement: {
        score: this.engagementScore,
        level: this.engagementLevel,
        trend: this.getEngagementTrend(),
      },
      activity: {
        totalSessions: this.totalSessions,
        averageDuration: this.averageSessionDuration,
        actionsPerSession: this.actionsPerSession,
        lastActive: this.lastSessionAt,
      },
      lifecycle: {
        stage: this.lifecycleStage,
        segment: this.segment,
        daysSinceFirst: this.daysSinceFirstSession(),
        churnRisk: this.churnRisk,
      },
      performance: {
        generationSuccessRate: this.generationSuccessRate,
        qualityRating: this.qualityRating,
        errorRate: this.errorRate,
        supportTickets: this.supportTickets,
      },
      value: {
        totalSpent: this.totalSpent,
        ltvEstimate: this.ltvEstimate,
        conversionProbability: this.conversionProbability,
        tier: this.userTier,
      },
    };
  }

  private getEngagementTrend(): string {
    // This would typically compare recent vs historical engagement
    // For now, return based on current metrics
    if (this.daysSinceLastSession <= 1) return 'increasing';
    if (this.daysSinceLastSession <= 7) return 'stable';
    return 'decreasing';
  }

  isHighValue(): boolean {
    return (
      this.segment === UserSegment.VIP ||
      this.segment === UserSegment.POWER_USER ||
      this.totalSpent > 500 ||
      this.ltvEstimate > 1000
    );
  }

  needsAttention(): boolean {
    return (
      this.riskLevel === RiskLevel.HIGH ||
      this.riskLevel === RiskLevel.CRITICAL ||
      this.churnRisk > 0.6 ||
      this.healthScore < 0.3
    );
  }

  recalculateAllMetrics(): void {
    this.updateEngagementScore();
    this.calculateChurnRisk();
    this.updateUserSegment();
    this.calculateHealthScore();
    this.lastCalculated = new Date();
  }
}
