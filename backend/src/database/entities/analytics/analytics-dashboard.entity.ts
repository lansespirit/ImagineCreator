/**
 * @fileoverview Analytics Dashboard Entity
 *
 * Comprehensive dashboard management with widgets, filters, alerts,
 * and real-time data visualization capabilities.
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

import {
  DashboardType,
  DashboardStatus,
  VisibilityLevel,
  RefreshInterval,
} from '../../../common';

import { AnalyticsWidget } from './analytics-widget.entity';

@Entity('analytics_dashboards')
@Index(['createdBy', 'status'])
@Index(['type', 'isPublic'])
@Index(['slug'], { unique: true })
@Index(['updatedAt', 'status'])
export class AnalyticsDashboard {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  // Basic Information
  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'varchar', length: 220, unique: true })
  slug!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'enum', enum: DashboardType })
  type!: DashboardType;

  @Column({ type: 'enum', enum: DashboardStatus, default: DashboardStatus.ACTIVE })
  status!: DashboardStatus;

  // Visibility and Access
  @Column({ name: 'is_public', type: 'boolean', default: false })
  isPublic!: boolean;

  @Column({
    name: 'visibility_level',
    type: 'enum',
    enum: VisibilityLevel,
    default: VisibilityLevel.PRIVATE,
  })
  visibilityLevel!: VisibilityLevel;

  @Column({ name: 'allowed_users', type: 'jsonb', default: '[]' })
  allowedUsers!: string[]; // User IDs

  @Column({ name: 'allowed_roles', type: 'jsonb', default: '[]' })
  allowedRoles!: string[];

  @Column({ name: 'created_by', type: 'uuid' })
  createdBy!: string;

  // Dashboard Configuration
  @Column({ name: 'layout_config', type: 'jsonb' })
  layoutConfig!: {
    type: 'grid' | 'flex' | 'tabs' | 'accordion';
    columns: number;
    gridSize: { width: number; height: number };
    responsive: boolean;
    breakpoints: Record<string, { columns: number; margin: number }>;
    containerPadding: number;
    margin: number;
    compactType: 'vertical' | 'horizontal' | null;
  };

  @Column({ name: 'theme_config', type: 'jsonb', default: '{}' })
  themeConfig!: {
    primaryColor?: string;
    secondaryColor?: string;
    backgroundColor?: string;
    textColor?: string;
    borderColor?: string;
    fontFamily?: string;
    fontSize?: string;
    darkMode?: boolean;
    customCss?: string;
  };

  @Column({ name: 'global_filters', type: 'jsonb', default: '[]' })
  globalFilters!: Array<{
    id: string;
    name: string;
    type: 'date_range' | 'select' | 'multi_select' | 'text' | 'number_range';
    field: string;
    defaultValue?: any;
    options?: Array<{ label: string; value: any }>;
    required: boolean;
    visible: boolean;
    order: number;
  }>;

  // Data and Refresh Settings
  @Column({ name: 'data_sources', type: 'jsonb', default: '[]' })
  dataSources!: Array<{
    id: string;
    name: string;
    type: 'analytics_events' | 'user_metrics' | 'business_metrics' | 'system_metrics';
    connection: string;
    configuration: Record<string, any>;
    enabled: boolean;
  }>;

  @Column({
    name: 'refresh_interval',
    type: 'enum',
    enum: RefreshInterval,
    default: RefreshInterval.MANUAL,
  })
  refreshInterval!: RefreshInterval;

  @Column({ name: 'auto_refresh_enabled', type: 'boolean', default: false })
  autoRefreshEnabled!: boolean;

  @Column({ name: 'last_refreshed_at', type: 'timestamp', nullable: true })
  lastRefreshedAt?: Date;

  @Column({ name: 'refresh_in_progress', type: 'boolean', default: false })
  refreshInProgress!: boolean;

  // Performance and Caching
  @Column({ name: 'cache_enabled', type: 'boolean', default: true })
  cacheEnabled!: boolean;

  @Column({ name: 'cache_ttl_seconds', type: 'int', default: 300 })
  cacheTtlSeconds!: number;

  @Column({ name: 'performance_config', type: 'jsonb', default: '{}' })
  performanceConfig!: {
    lazy_loading: boolean;
    virtual_scrolling: boolean;
    data_sampling: {
      enabled: boolean;
      sample_size: number;
      strategy: 'random' | 'systematic' | 'stratified';
    };
    query_optimization: {
      enabled: boolean;
      batch_requests: boolean;
      parallel_loading: boolean;
      timeout_ms: number;
    };
  };

  // Analytics and Insights
  @Column({ name: 'view_count', type: 'int', default: 0 })
  viewCount!: number;

  @Column({ name: 'unique_viewers', type: 'int', default: 0 })
  uniqueViewers!: number;

  @Column({ name: 'last_viewed_at', type: 'timestamp', nullable: true })
  lastViewedAt?: Date;

  @Column({ name: 'average_session_duration', type: 'int', default: 0 })
  averageSessionDuration!: number; // seconds

  @Column({ name: 'bounce_rate', type: 'decimal', precision: 4, scale: 3, default: 0 })
  bounceRate!: number;

  @Column({ name: 'interaction_count', type: 'int', default: 0 })
  interactionCount!: number;

  // Alerts and Notifications
  @Column({ name: 'alerts_enabled', type: 'boolean', default: false })
  alertsEnabled!: boolean;

  @Column({ name: 'alert_rules', type: 'jsonb', default: '[]' })
  alertRules!: Array<{
    id: string;
    name: string;
    description: string;
    condition: {
      metric: string;
      operator: 'gt' | 'lt' | 'eq' | 'gte' | 'lte' | 'change_pct';
      threshold: number;
      timeWindow: string;
    };
    severity: 'low' | 'medium' | 'high' | 'critical';
    channels: Array<{
      type: 'email' | 'slack' | 'webhook' | 'sms';
      configuration: Record<string, any>;
    }>;
    enabled: boolean;
    throttle_minutes: number;
    last_triggered?: Date;
    trigger_count: number;
  }>;

  @Column({ name: 'notification_preferences', type: 'jsonb', default: '{}' })
  notificationPreferences!: {
    email_digest: {
      enabled: boolean;
      frequency: 'daily' | 'weekly' | 'monthly';
      time: string;
      include_charts: boolean;
    };
    real_time_alerts: boolean;
    performance_alerts: boolean;
    data_quality_alerts: boolean;
  };

  // Collaboration Features
  @Column({ name: 'comments_enabled', type: 'boolean', default: false })
  commentsEnabled!: boolean;

  @Column({ name: 'sharing_enabled', type: 'boolean', default: false })
  sharingEnabled!: boolean;

  @Column({ name: 'export_enabled', type: 'boolean', default: true })
  exportEnabled!: boolean;

  @Column({ name: 'collaboration_settings', type: 'jsonb', default: '{}' })
  collaborationSettings!: {
    allow_comments: boolean;
    allow_annotations: boolean;
    allow_widget_editing: boolean;
    require_approval_for_changes: boolean;
    moderators: string[];
    public_sharing_url?: string;
    embed_enabled: boolean;
    watermark_enabled: boolean;
  };

  // Version and History
  @Column({ type: 'int', default: 1 })
  version!: number;

  @Column({ name: 'version_notes', type: 'text', nullable: true })
  versionNotes?: string;

  @Column({ name: 'backup_enabled', type: 'boolean', default: true })
  backupEnabled!: boolean;

  @Column({ name: 'history_retention_days', type: 'int', default: 90 })
  historyRetentionDays!: number;

  // Tags and Categories
  @Column({ type: 'jsonb', default: '[]' })
  tags!: string[];

  @Column({ type: 'varchar', length: 100, nullable: true })
  category?: string;

  @Column({ name: 'business_unit', type: 'varchar', length: 100, nullable: true })
  businessUnit?: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  department?: string;

  // Quality and Maintenance
  @Column({ name: 'health_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  healthScore?: number;

  @Column({ name: 'data_freshness_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  dataFreshnessScore?: number;

  @Column({ name: 'performance_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  performanceScore?: number;

  @Column({ name: 'maintenance_mode', type: 'boolean', default: false })
  maintenanceMode!: boolean;

  @Column({ name: 'maintenance_message', type: 'text', nullable: true })
  maintenanceMessage?: string;

  // Metadata
  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    source_dashboard_id?: string;
    template_id?: string;
    industry_vertical?: string;
    use_case?: string;
    complexity_level?: 'basic' | 'intermediate' | 'advanced';
    maintenance_schedule?: {
      frequency: string;
      next_maintenance: Date;
      maintainer: string;
    };
    compliance?: {
      data_governance: boolean;
      privacy_compliant: boolean;
      audit_trail: boolean;
    };
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships - analytics widgets are in same service (analytics-service)
  @OneToMany(() => AnalyticsWidget, widget => widget.dashboard, { cascade: true })
  widgets!: AnalyticsWidget[];

  // NOTE: createdBy references user-service.users.id but NO foreign key constraint
  // This maintains microservice independence while preserving data relationships

  // Business Logic Methods
  canBeViewedBy(userId: string, userRoles: string[] = []): boolean {
    if (this.createdBy === userId) return true;
    if (this.isPublic) return true;

    if (this.allowedUsers.includes(userId)) return true;

    const hasAllowedRole = this.allowedRoles.some(role => userRoles.includes(role));
    if (hasAllowedRole) return true;

    return false;
  }

  canBeEditedBy(userId: string, userRoles: string[] = []): boolean {
    if (this.createdBy === userId) return true;

    const isModerator = this.collaborationSettings.moderators?.includes(userId);
    if (isModerator) return true;

    const isAdmin = userRoles.includes('admin') || userRoles.includes('dashboard_admin');
    return isAdmin;
  }

  incrementView(userId: string): void {
    this.viewCount++;
    this.lastViewedAt = new Date();

    // Track unique viewers (simplified - in production, use a proper set)
    if (!this.metadata.recent_viewers) {
      this.metadata.recent_viewers = [];
    }

    const recentViewers = this.metadata.recent_viewers as string[];
    if (!recentViewers.includes(userId)) {
      recentViewers.push(userId);
      this.uniqueViewers++;

      // Keep only last 1000 unique viewers
      if (recentViewers.length > 1000) {
        recentViewers.shift();
      }
    }
  }

  startRefresh(): void {
    this.refreshInProgress = true;
    this.lastRefreshedAt = new Date();
  }

  completeRefresh(success: boolean = true): void {
    this.refreshInProgress = false;

    if (success) {
      this.lastRefreshedAt = new Date();
      this.updateDataFreshnessScore();
    }
  }

  private updateDataFreshnessScore(): void {
    if (!this.lastRefreshedAt) {
      this.dataFreshnessScore = 0;
      return;
    }

    const timeSinceRefresh = Date.now() - this.lastRefreshedAt.getTime();
    const hoursOld = timeSinceRefresh / (1000 * 60 * 60);

    // Score decreases as data gets older
    if (hoursOld < 1) {
      this.dataFreshnessScore = 1.0;
    } else if (hoursOld < 24) {
      this.dataFreshnessScore = Math.max(0.8, 1.0 - (hoursOld / 24) * 0.2);
    } else if (hoursOld < 168) {
      // 1 week
      this.dataFreshnessScore = Math.max(0.5, 0.8 - ((hoursOld - 24) / 144) * 0.3);
    } else {
      this.dataFreshnessScore = Math.max(0.1, 0.5 - ((hoursOld - 168) / 168) * 0.4);
    }
  }

  addAlert(
    name: string,
    description: string,
    metric: string,
    operator: string,
    threshold: number,
    severity: 'low' | 'medium' | 'high' | 'critical',
    channels: Array<{ type: string; configuration: Record<string, any> }>
  ): void {
    const alertId = `alert_${Date.now()}`;

    this.alertRules.push({
      id: alertId,
      name,
      description,
      condition: {
        metric,
        operator: operator as any,
        threshold,
        timeWindow: '5m',
      },
      severity,
      channels,
      enabled: true,
      throttle_minutes: 30,
      trigger_count: 0,
    });
  }

  triggerAlert(alertId: string): void {
    const alert = this.alertRules.find(a => a.id === alertId);
    if (alert) {
      alert.last_triggered = new Date();
      alert.trigger_count++;
    }
  }

  addWidget(widgetConfig: {
    title: string;
    type: string;
    position: { x: number; y: number; w: number; h: number };
    dataConfig: Record<string, any>;
  }): string {
    // This would typically create a new AnalyticsWidget entity
    // For now, we'll just return a mock widget ID
    return `widget_${Date.now()}`;
  }

  removeWidget(widgetId: string): void {
    // This would remove the widget from the dashboard
    // Implementation would depend on the widget relationship setup
  }

  updateLayout(newLayout: typeof this.layoutConfig): void {
    this.layoutConfig = newLayout;
    this.version++;
  }

  clone(newTitle: string, newSlug: string, userId: string): Partial<AnalyticsDashboard> {
    return {
      title: newTitle,
      slug: newSlug,
      description: `Clone of ${this.title}`,
      type: this.type,
      layoutConfig: { ...this.layoutConfig },
      themeConfig: { ...this.themeConfig },
      globalFilters: [...this.globalFilters],
      dataSources: [...this.dataSources],
      refreshInterval: this.refreshInterval,
      cacheEnabled: this.cacheEnabled,
      cacheTtlSeconds: this.cacheTtlSeconds,
      performanceConfig: { ...this.performanceConfig },
      createdBy: userId,
      isPublic: false,
      visibilityLevel: VisibilityLevel.PRIVATE,
      tags: [...this.tags],
      category: this.category,
      metadata: {
        ...this.metadata,
        source_dashboard_id: this.id,
      },
    };
  }

  calculateHealthScore(): void {
    let score = 1.0;

    // Data freshness component (30%)
    const freshnessWeight = 0.3;
    score += (this.dataFreshnessScore || 0.5) * freshnessWeight;

    // Performance component (25%)
    const performanceWeight = 0.25;
    score += (this.performanceScore || 0.7) * performanceWeight;

    // Usage component (20%)
    const usageWeight = 0.2;
    const recentViews = this.getRecentViewCount(7); // Last 7 days
    const usageScore = Math.min(1, recentViews / 50); // 50 views = perfect score
    score += usageScore * usageWeight;

    // Error rate component (15%)
    const errorWeight = 0.15;
    const errorScore = this.calculateErrorScore();
    score += errorScore * errorWeight;

    // Maintenance component (10%)
    const maintenanceWeight = 0.1;
    const maintenanceScore = this.maintenanceMode ? 0.5 : 1.0;
    score += maintenanceScore * maintenanceWeight;

    this.healthScore = Math.max(0, Math.min(1, score));
  }

  private getRecentViewCount(days: number): number {
    // This would typically query view logs
    // For now, return a mock based on total views
    return Math.floor((this.viewCount / 30) * days);
  }

  private calculateErrorScore(): number {
    // This would calculate based on widget error rates
    // For now, return a default good score
    return 0.9;
  }

  shouldRefresh(): boolean {
    if (!this.autoRefreshEnabled || this.refreshInProgress) {
      return false;
    }

    if (!this.lastRefreshedAt) {
      return true;
    }

    const timeSinceRefresh = Date.now() - this.lastRefreshedAt.getTime();
    const refreshIntervalMs = this.getRefreshIntervalMs();

    return timeSinceRefresh >= refreshIntervalMs;
  }

  private getRefreshIntervalMs(): number {
    switch (this.refreshInterval) {
      case RefreshInterval.REAL_TIME:
        return 30 * 1000; // 30 seconds
      case RefreshInterval.EVERY_MINUTE:
        return 60 * 1000;
      case RefreshInterval.EVERY_5_MINUTES:
        return 5 * 60 * 1000;
      case RefreshInterval.EVERY_15_MINUTES:
        return 15 * 60 * 1000;
      case RefreshInterval.EVERY_HOUR:
        return 60 * 60 * 1000;
      case RefreshInterval.DAILY:
        return 24 * 60 * 60 * 1000;
      default:
        return Infinity; // Manual refresh
    }
  }

  exportConfiguration(): Record<string, any> {
    return {
      title: this.title,
      description: this.description,
      type: this.type,
      layoutConfig: this.layoutConfig,
      themeConfig: this.themeConfig,
      globalFilters: this.globalFilters,
      dataSources: this.dataSources,
      refreshInterval: this.refreshInterval,
      performanceConfig: this.performanceConfig,
      alertRules: this.alertRules,
      tags: this.tags,
      category: this.category,
      metadata: this.metadata,
      version: this.version,
      exportedAt: new Date(),
      exportedBy: 'system',
    };
  }

  getDashboardSummary(): {
    basic: {
      id: string;
      title: string;
      type: DashboardType;
      status: DashboardStatus;
      isPublic: boolean;
    };
    usage: {
      viewCount: number;
      uniqueViewers: number;
      lastViewed?: Date;
      averageSessionDuration: number;
    };
    health: {
      healthScore?: number;
      dataFreshness?: number;
      performance?: number;
      maintenanceMode: boolean;
    };
    configuration: {
      widgetCount: number;
      alertCount: number;
      refreshInterval: RefreshInterval;
      cacheEnabled: boolean;
    };
  } {
    return {
      basic: {
        id: this.id,
        title: this.title,
        type: this.type,
        status: this.status,
        isPublic: this.isPublic,
      },
      usage: {
        viewCount: this.viewCount,
        uniqueViewers: this.uniqueViewers,
        lastViewed: this.lastViewedAt,
        averageSessionDuration: this.averageSessionDuration,
      },
      health: {
        healthScore: this.healthScore,
        dataFreshness: this.dataFreshnessScore,
        performance: this.performanceScore,
        maintenanceMode: this.maintenanceMode,
      },
      configuration: {
        widgetCount: this.widgets?.length || 0,
        alertCount: this.alertRules.length,
        refreshInterval: this.refreshInterval,
        cacheEnabled: this.cacheEnabled,
      },
    };
  }

  isHealthy(): boolean {
    return (
      (this.healthScore || 0) > 0.7 &&
      !this.maintenanceMode &&
      this.status === DashboardStatus.ACTIVE
    );
  }

  needsMaintenance(): boolean {
    const lowHealth = (this.healthScore || 1) < 0.5;
    const oldData = (this.dataFreshnessScore || 1) < 0.3;
    const lowPerformance = (this.performanceScore || 1) < 0.4;

    return lowHealth || oldData || lowPerformance;
  }
}
