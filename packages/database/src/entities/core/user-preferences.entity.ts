import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
  Index,
  BeforeInsert,
} from 'typeorm';
import {
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsString,
  IsBoolean,
  Length,
  IsIn,
  IsISO31661Alpha3,
  IsTimeZone,
} from 'class-validator';

// Import enums and types from shared package
import { Theme, NotificationChannel, NotificationType } from '@imagine-creator/shared/src/enums';

import {
  NotificationSettings,
  PrivacySettings,
  BrandSettings,
  WorkflowSettings,
} from '@imagine-creator/shared/src/types/preferences.types';

import { User } from './user.entity';

@Entity('user_preferences')
@Index(['userId'], { unique: true })
export class UserPreferences {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid', unique: true })
  @IsNotEmpty({ message: 'User ID is required' })
  userId!: string;

  // Localization preferences
  @Column({ type: 'varchar', default: 'en' })
  @IsString({ message: 'Language must be a string' })
  @Length(2, 5, { message: 'Language code must be between 2 and 5 characters' })
  language!: string;

  @Column({ type: 'varchar', default: 'UTC' })
  @IsString({ message: 'Timezone must be a string' })
  timezone!: string;

  @Column({ type: 'varchar', default: 'USD' })
  @IsString({ message: 'Currency must be a string' })
  @Length(3, 3, { message: 'Currency must be a 3-letter ISO code' })
  currency!: string;

  @Column({ name: 'date_format', type: 'varchar', default: 'MM/DD/YYYY' })
  @IsString({ message: 'Date format must be a string' })
  @IsIn(['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD'], { message: 'Invalid date format' })
  dateFormat!: string;

  @Column({ name: 'time_format', type: 'varchar', default: '12h' })
  @IsIn(['12h', '24h'], { message: 'Time format must be either 12h or 24h' })
  timeFormat!: '12h' | '24h';

  // UI/UX preferences
  @Column({
    type: 'enum',
    enum: Theme,
    default: Theme.LIGHT,
  })
  @IsEnum(Theme, { message: 'Invalid theme selection' })
  theme!: Theme;

  @Column({ name: 'compact_mode', type: 'boolean', default: false })
  @IsBoolean({ message: 'Compact mode must be a boolean value' })
  compactMode!: boolean;

  @Column({ name: 'animations_enabled', type: 'boolean', default: true })
  @IsBoolean({ message: 'Animations enabled must be a boolean value' })
  animationsEnabled!: boolean;

  @Column({ name: 'tooltips_enabled', type: 'boolean', default: true })
  @IsBoolean({ message: 'Tooltips enabled must be a boolean value' })
  tooltipsEnabled!: boolean;

  // Notification preferences (stored as JSON)
  @Column({ name: 'email_notifications', type: 'jsonb' })
  emailNotifications!: NotificationSettings;

  @Column({ name: 'push_notifications', type: 'jsonb' })
  pushNotifications!: NotificationSettings;

  @Column({ name: 'in_app_notifications', type: 'jsonb' })
  inAppNotifications!: NotificationSettings;

  // Privacy settings (stored as JSON)
  @Column({ name: 'privacy_settings', type: 'jsonb' })
  privacySettings!: PrivacySettings;

  // Brand and creative preferences (stored as JSON)
  @Column({ name: 'brand_settings', type: 'jsonb' })
  brandSettings!: BrandSettings;

  // Workflow preferences (stored as JSON)
  @Column({ name: 'workflow_settings', type: 'jsonb' })
  workflowSettings!: WorkflowSettings;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @BeforeInsert()
  setDefaults(): void {
    if (!this.emailNotifications) {
      this.emailNotifications = this.getDefaultNotificationSettings();
    }

    if (!this.pushNotifications) {
      this.pushNotifications = this.getDefaultNotificationSettings();
    }

    if (!this.inAppNotifications) {
      this.inAppNotifications = this.getDefaultNotificationSettings();
    }

    if (!this.privacySettings) {
      this.privacySettings = this.getDefaultPrivacySettings();
    }

    if (!this.brandSettings) {
      this.brandSettings = this.getDefaultBrandSettings();
    }

    if (!this.workflowSettings) {
      this.workflowSettings = this.getDefaultWorkflowSettings();
    }
  }

  // Business logic methods
  updateNotificationPreference(
    channel: 'email' | 'push' | 'inApp',
    type: NotificationType,
    enabled: boolean
  ): void {
    const channelMap = {
      email: 'emailNotifications',
      push: 'pushNotifications',
      inApp: 'inAppNotifications',
    } as const;

    const settingsKey = channelMap[channel];
    this[settingsKey] = {
      ...this[settingsKey],
      types: {
        ...this[settingsKey].types,
        [type]: enabled,
      },
    };
  }

  isNotificationEnabled(channel: 'email' | 'push' | 'inApp', type: NotificationType): boolean {
    const channelMap = {
      email: 'emailNotifications',
      push: 'pushNotifications',
      inApp: 'inAppNotifications',
    } as const;

    const settings = this[channelMap[channel]];
    return settings.enabled && settings.types[type];
  }

  updatePrivacyConsent(
    consentType: keyof PrivacySettings['dataProcessingConsent'],
    enabled: boolean
  ): void {
    this.privacySettings = {
      ...this.privacySettings,
      dataProcessingConsent: {
        ...this.privacySettings.dataProcessingConsent,
        [consentType]: enabled,
      },
    };
  }

  updateCookieConsent(cookieType: keyof PrivacySettings['cookieConsent'], enabled: boolean): void {
    this.privacySettings = {
      ...this.privacySettings,
      cookieConsent: {
        ...this.privacySettings.cookieConsent,
        [cookieType]: enabled,
      },
    };
  }

  addBrandColor(type: 'primary' | 'secondary' | 'accent', color: string): void {
    const colorKey = `${type}Colors` as keyof Pick<
      BrandSettings,
      'primaryColors' | 'secondaryColors' | 'accentColors'
    >;
    const currentColors = this.brandSettings[colorKey] as string[];

    this.brandSettings = {
      ...this.brandSettings,
      [colorKey]: [...currentColors, color],
    };
  }

  removeBrandColor(type: 'primary' | 'secondary' | 'accent', color: string): void {
    const colorKey = `${type}Colors` as keyof Pick<
      BrandSettings,
      'primaryColors' | 'secondaryColors' | 'accentColors'
    >;
    const currentColors = this.brandSettings[colorKey] as string[];

    this.brandSettings = {
      ...this.brandSettings,
      [colorKey]: currentColors.filter(c => c !== color),
    };
  }

  updateWorkflowDefaults(defaults: Partial<WorkflowSettings>): void {
    this.workflowSettings = {
      ...this.workflowSettings,
      ...defaults,
    };
  }

  // Localization helpers
  get effectiveTimezone(): string {
    return this.timezone || 'UTC';
  }

  get effectiveLanguage(): string {
    return this.language || 'en';
  }

  formatDate(date: Date): string {
    return new Intl.DateTimeFormat(this.effectiveLanguage, {
      timeZone: this.effectiveTimezone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  }

  formatTime(date: Date): string {
    const hour12 = this.timeFormat === '12h';
    return new Intl.DateTimeFormat(this.effectiveLanguage, {
      timeZone: this.effectiveTimezone,
      hour: '2-digit',
      minute: '2-digit',
      hour12,
    }).format(date);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat(this.effectiveLanguage, {
      style: 'currency',
      currency: this.currency,
    }).format(amount);
  }

  // Privacy compliance helpers
  get hasMarketingConsent(): boolean {
    return this.privacySettings.dataProcessingConsent.marketing;
  }

  get hasAnalyticsConsent(): boolean {
    return this.privacySettings.dataProcessingConsent.analytics;
  }

  get hasPersonalizationConsent(): boolean {
    return this.privacySettings.dataProcessingConsent.personalizedContent;
  }

  // Default settings generators
  private getDefaultNotificationSettings(): NotificationSettings {
    return {
      enabled: true,
      channels: [NotificationChannel.EMAIL, NotificationChannel.IN_APP],
      types: {
        // Security notifications (mostly enabled by default)
        [NotificationType.SECURITY]: true,
        [NotificationType.LOGIN_NOTIFICATION]: true,
        [NotificationType.PASSWORD_CHANGE]: true,
        [NotificationType.ACCOUNT_LOCK]: true,
        [NotificationType.NEW_DEVICE]: true,
        [NotificationType.SUSPICIOUS_ACTIVITY]: true,
        [NotificationType.DATA_EXPORT]: true,
        [NotificationType.ACCOUNT_DELETION]: true,

        // Billing notifications (enabled by default)
        [NotificationType.BILLING]: true,
        [NotificationType.PAYMENT_SUCCESS]: true,
        [NotificationType.PAYMENT_FAILED]: true,
        [NotificationType.SUBSCRIPTION_RENEWAL]: true,
        [NotificationType.SUBSCRIPTION_CANCELLED]: true,
        [NotificationType.INVOICE_AVAILABLE]: true,
        [NotificationType.USAGE_LIMIT_REACHED]: true,

        // Product notifications (selective defaults)
        [NotificationType.PRODUCT_UPDATES]: false,
        [NotificationType.FEATURE_ANNOUNCEMENT]: false,
        [NotificationType.SYSTEM_MAINTENANCE]: true,
        [NotificationType.DOWNTIME_NOTIFICATION]: true,

        // Marketing notifications (disabled by default)
        [NotificationType.MARKETING]: false,
        [NotificationType.NEWSLETTER]: false,
        [NotificationType.PROMOTIONAL_OFFER]: false,
        [NotificationType.EDUCATIONAL_CONTENT]: false,

        // Workflow notifications (enabled by default)
        [NotificationType.GENERATION_COMPLETE]: true,
        [NotificationType.GENERATION_FAILED]: true,
        [NotificationType.COLLABORATION]: true,
        [NotificationType.PROJECT_SHARED]: true,
        [NotificationType.COMMENT_RECEIVED]: true,
        [NotificationType.MENTION_RECEIVED]: true,

        // Usage notifications (selective defaults)
        [NotificationType.USAGE_ALERTS]: true,
        [NotificationType.QUOTA_WARNING]: true,
        [NotificationType.MONTHLY_REPORT]: false,
        [NotificationType.ACHIEVEMENT_UNLOCKED]: false,
      },
      frequency: 'IMMEDIATE',
    };
  }

  private getDefaultPrivacySettings(): PrivacySettings {
    return {
      profileVisible: false,
      showOnlineStatus: false,
      allowDirectMessages: false,
      analyticsSharing: false,
      usageDataSharing: false,
      crashReportSharing: true,
      marketingEmails: false,
      productUpdates: true,
      partnerOffers: false,
      dataProcessingConsent: {
        essential: true,
        analytics: false,
        marketing: false,
        personalizedContent: false,
        thirdPartyIntegrations: false,
      },
      cookieConsent: {
        essential: true,
        functional: true,
        analytics: false,
        advertising: false,
      },
      dataRetentionPreferences: {
        deleteInactiveAccount: false,
        monthsBeforeDelete: 24,
        deleteGeneratedImages: false,
        deleteUsageHistory: false,
      },
    };
  }

  private getDefaultBrandSettings(): BrandSettings {
    return {
      primaryColors: ['#3B82F6'], // Blue
      secondaryColors: ['#6B7280'], // Gray
      accentColors: ['#10B981'], // Green
      fontWeights: ['400', '600'],
      favoriteTemplateCategories: [],
      defaultImageStyles: {
        preferredAspectRatios: ['16:9', '1:1'],
        defaultResolution: 'HD',
        preferredFormats: ['PNG', 'JPEG'],
        styleKeywords: [],
        avoidKeywords: [],
      },
      logoVariations: [],
      imageAssets: [],
      colorPalettes: [],
    };
  }

  private getDefaultWorkflowSettings(): WorkflowSettings {
    return {
      defaultImageSize: '1024x1024',
      defaultImageFormat: 'PNG',
      defaultQuality: 'HIGH',
      autoSaveEnabled: true,
      autoSaveInterval: 5,
      autoBackupEnabled: false,
      defaultSharingPermissions: 'PRIVATE',
      allowComments: true,
      allowSuggestions: true,
      defaultProjectStructure: 'FLAT',
      autoTagging: false,
      customTags: [],
      enableAdvancedFeatures: false,
      experimentalFeatures: false,
      developerMode: false,
    };
  }

  // Static helper methods
  static createForUser(userId: string): UserPreferences {
    const preferences = new UserPreferences();
    preferences.userId = userId;
    preferences.setDefaults();
    return preferences;
  }

  static getMinimalDefaults(): Partial<UserPreferences> {
    return {
      language: 'en',
      timezone: 'UTC',
      currency: 'USD',
      theme: Theme.LIGHT,
      compactMode: false,
    };
  }
}
