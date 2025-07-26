/**
 * @fileoverview 现代化UserPreferences实体Seeder
 * 
 * 负责用户偏好设置数据的生成，包括本地化、UI、通知、隐私等设置
 */

import { UserPreferences } from '../../entities/core/user-preferences.entity';
import { User } from '../../entities/core/user.entity';
import { BaseSeeder } from '../base/base.seeder';
import { IDataFactory } from '../base/interfaces';
import { BaseDataFactory } from '../factories/data.factory';
import { 
  Theme, 
  NotificationChannel, 
  NotificationType,
  UserRole,
  MembershipTier 
} from '@imagine-creator/shared/src/enums';
import { 
  NotificationSettings,
  PrivacySettings,
  BrandSettings,
  WorkflowSettings 
} from '@imagine-creator/shared/src/types/preferences.types';

/**
 * UserPreferences数据工厂
 */
class UserPreferencesDataFactory extends BaseDataFactory<UserPreferences> {
  private users: User[] = [];

  setUsers(users: User[]): void {
    this.users = users;
  }

  createOne(overrides: Partial<UserPreferences> = {}): Partial<UserPreferences> {
    if (this.users.length === 0) {
      throw new Error('No users available for UserPreferences creation');
    }

    const user = overrides.userId ? 
      this.users.find(u => u.id === overrides.userId) || this.randomChoice(this.users) :
      this.randomChoice(this.users);

    // 根据用户特征生成个性化设置
    const localization = this.generateLocalizationSettings(user);
    const uiSettings = this.generateUISettings(user);
    const notifications = this.generateNotificationSettings(user);
    const privacy = this.generatePrivacySettings(user);
    const brand = this.generateBrandSettings(user);
    const workflow = this.generateWorkflowSettings(user);

    return {
      userId: user.id,
      
      // 本地化设置
      language: localization.language,
      timezone: localization.timezone,
      currency: localization.currency,
      dateFormat: localization.dateFormat,
      timeFormat: localization.timeFormat,
      
      // UI设置
      theme: uiSettings.theme,
      compactMode: uiSettings.compactMode,
      animationsEnabled: uiSettings.animationsEnabled,
      tooltipsEnabled: uiSettings.tooltipsEnabled,
      
      // 通知设置
      emailNotifications: notifications.email,
      pushNotifications: notifications.push,
      inAppNotifications: notifications.inApp,
      
      // 隐私设置
      privacySettings: privacy,
      
      // 品牌设置
      brandSettings: brand,
      
      // 工作流设置
      workflowSettings: workflow,
      
      ...overrides
    };
  }

  /**
   * 为所有用户创建偏好设置
   */
  createForAllUsers(users: User[]): Partial<UserPreferences>[] {
    this.setUsers(users);
    return users.map(user => this.createOne({ userId: user.id }));
  }

  /**
   * 生成本地化设置
   */
  private generateLocalizationSettings(user: User) {
    // 根据用户角色和等级决定语言多样性
    const isInternational = user.membershipTier === MembershipTier.ENTERPRISE || 
                           user.role === UserRole.ADMIN;
    
    const languages = isInternational ? 
      ['en', 'es', 'fr', 'de', 'ja', 'zh'] : 
      ['en', 'en', 'en', 'es', 'fr']; // 大部分还是英语
    
    const language = this.randomChoice(languages);
    
    // 根据语言选择合适的时区和货币
    const localeMap = {
      'en': { 
        timezones: ['UTC', 'America/New_York', 'America/Los_Angeles', 'America/Chicago'],
        currencies: ['USD', 'GBP', 'CAD', 'AUD']
      },
      'es': {
        timezones: ['Europe/Madrid', 'America/Mexico_City', 'America/Buenos_Aires'],
        currencies: ['EUR', 'MXN', 'ARS']
      },
      'fr': {
        timezones: ['Europe/Paris', 'America/Montreal'],
        currencies: ['EUR', 'CAD']
      },
      'de': {
        timezones: ['Europe/Berlin', 'Europe/Zurich'],
        currencies: ['EUR', 'CHF']
      },
      'ja': {
        timezones: ['Asia/Tokyo'],
        currencies: ['JPY']
      },
      'zh': {
        timezones: ['Asia/Shanghai', 'Asia/Hong_Kong'],
        currencies: ['CNY', 'HKD']
      }
    };

    const locale = localeMap[language as keyof typeof localeMap] || localeMap['en'];
    
    return {
      language,
      timezone: this.randomChoice(locale.timezones),
      currency: this.randomChoice(locale.currencies),
      dateFormat: this.randomChoice(['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD']),
      timeFormat: this.randomChoice(['12h', '24h']) as '12h' | '24h'
    };
  }

  /**
   * 生成UI设置
   */
  private generateUISettings(user: User) {
    // 专业用户更倾向于某些UI设置
    const isProfessional = user.membershipTier === MembershipTier.PROFESSIONAL || 
                          user.membershipTier === MembershipTier.BUSINESS ||
                          user.membershipTier === MembershipTier.ENTERPRISE;

    const themes = isProfessional ? 
      [Theme.LIGHT, Theme.DARK, Theme.AUTO] : // 专业用户不太用高对比度
      [Theme.LIGHT, Theme.LIGHT, Theme.DARK, Theme.AUTO, Theme.HIGH_CONTRAST];

    return {
      theme: this.randomChoice(themes),
      compactMode: this.randomBoolean(isProfessional ? 0.4 : 0.2), // 专业用户更可能用紧凑模式
      animationsEnabled: this.randomBoolean(0.8), // 大部分人喜欢动画
      tooltipsEnabled: this.randomBoolean(isProfessional ? 0.6 : 0.9) // 新用户更需要提示
    };
  }

  /**
   * 生成通知设置
   */
  private generateNotificationSettings(user: User) {
    // 获取默认设置作为基础
    const defaultSettings: NotificationSettings = {
      enabled: true,
      channels: [NotificationChannel.EMAIL, NotificationChannel.IN_APP],
      types: {
        // 安全通知 - 几乎所有人都启用
        [NotificationType.SECURITY]: this.randomBoolean(0.95),
        [NotificationType.LOGIN_NOTIFICATION]: this.randomBoolean(0.8),
        [NotificationType.PASSWORD_CHANGE]: this.randomBoolean(0.9),
        [NotificationType.ACCOUNT_LOCK]: this.randomBoolean(0.95),
        [NotificationType.NEW_DEVICE]: this.randomBoolean(0.85),
        [NotificationType.SUSPICIOUS_ACTIVITY]: this.randomBoolean(0.9),
        [NotificationType.DATA_EXPORT]: this.randomBoolean(0.7),
        [NotificationType.ACCOUNT_DELETION]: this.randomBoolean(0.95),

        // 计费通知 - 高采用率
        [NotificationType.BILLING]: this.randomBoolean(0.9),
        [NotificationType.PAYMENT_SUCCESS]: this.randomBoolean(0.8),
        [NotificationType.PAYMENT_FAILED]: this.randomBoolean(0.95),
        [NotificationType.SUBSCRIPTION_RENEWAL]: this.randomBoolean(0.85),
        [NotificationType.SUBSCRIPTION_CANCELLED]: this.randomBoolean(0.9),
        [NotificationType.INVOICE_AVAILABLE]: this.randomBoolean(0.7),
        [NotificationType.USAGE_LIMIT_REACHED]: this.randomBoolean(0.85),

        // 产品通知 - 适中采用率
        [NotificationType.PRODUCT_UPDATES]: this.randomBoolean(0.4),
        [NotificationType.FEATURE_ANNOUNCEMENT]: this.randomBoolean(0.3),
        [NotificationType.SYSTEM_MAINTENANCE]: this.randomBoolean(0.8),
        [NotificationType.DOWNTIME_NOTIFICATION]: this.randomBoolean(0.9),

        // 营销通知 - 低采用率
        [NotificationType.MARKETING]: this.randomBoolean(0.2),
        [NotificationType.NEWSLETTER]: this.randomBoolean(0.3),
        [NotificationType.PROMOTIONAL_OFFER]: this.randomBoolean(0.25),
        [NotificationType.EDUCATIONAL_CONTENT]: this.randomBoolean(0.4),

        // 工作流通知 - 高采用率
        [NotificationType.GENERATION_COMPLETE]: this.randomBoolean(0.9),
        [NotificationType.GENERATION_FAILED]: this.randomBoolean(0.95),
        [NotificationType.COLLABORATION]: this.randomBoolean(0.7),
        [NotificationType.PROJECT_SHARED]: this.randomBoolean(0.8),
        [NotificationType.COMMENT_RECEIVED]: this.randomBoolean(0.6),
        [NotificationType.MENTION_RECEIVED]: this.randomBoolean(0.8),

        // 使用情况通知 - 适中采用率
        [NotificationType.USAGE_ALERTS]: this.randomBoolean(0.7),
        [NotificationType.QUOTA_WARNING]: this.randomBoolean(0.85),
        [NotificationType.MONTHLY_REPORT]: this.randomBoolean(0.4),
        [NotificationType.ACHIEVEMENT_UNLOCKED]: this.randomBoolean(0.3),
      },
      frequency: this.randomChoice(['IMMEDIATE', 'DAILY_DIGEST', 'WEEKLY_DIGEST'])
    };

    // 根据用户类型调整渠道偏好
    const isAdvanced = user.membershipTier === MembershipTier.BUSINESS || 
                      user.membershipTier === MembershipTier.ENTERPRISE;
    
    const emailSettings = { ...defaultSettings };
    const pushSettings = { 
      ...defaultSettings, 
      enabled: this.randomBoolean(0.7),
      channels: [NotificationChannel.PUSH]
    };
    const inAppSettings = { 
      ...defaultSettings, 
      enabled: this.randomBoolean(0.9),
      channels: [NotificationChannel.IN_APP]
    };

    // 高级用户可能有SMS和Webhook通知
    if (isAdvanced) {
      if (this.randomBoolean(0.3)) {
        emailSettings.channels.push(NotificationChannel.SMS);
      }
      if (this.randomBoolean(0.1)) {
        emailSettings.channels.push(NotificationChannel.WEBHOOK);
      }
    }

    return {
      email: emailSettings,
      push: pushSettings,
      inApp: inAppSettings
    };
  }

  /**
   * 生成隐私设置
   */
  private generatePrivacySettings(user: User): PrivacySettings {
    // 企业用户通常更注重隐私
    const isPrivacyConscious = user.membershipTier === MembershipTier.ENTERPRISE || 
                              this.randomBoolean(0.3);
    const privacyRate = isPrivacyConscious ? 0.3 : 0.7; // 更注重隐私=更低的分享率

    return {
      profileVisible: this.randomBoolean(1 - privacyRate),
      showOnlineStatus: this.randomBoolean(1 - privacyRate),
      allowDirectMessages: this.randomBoolean(0.7),
      analyticsSharing: this.randomBoolean(1 - privacyRate),
      usageDataSharing: this.randomBoolean(1 - privacyRate * 0.8),
      crashReportSharing: this.randomBoolean(0.8),
      marketingEmails: this.randomBoolean(1 - privacyRate),
      productUpdates: this.randomBoolean(0.7),
      partnerOffers: this.randomBoolean(1 - privacyRate * 1.5),
      dataProcessingConsent: {
        essential: true,
        analytics: this.randomBoolean(1 - privacyRate),
        marketing: this.randomBoolean(1 - privacyRate * 1.2),
        personalizedContent: this.randomBoolean(1 - privacyRate * 0.8),
        thirdPartyIntegrations: this.randomBoolean(1 - privacyRate * 1.1)
      },
      cookieConsent: {
        essential: true,
        functional: this.randomBoolean(0.8),
        analytics: this.randomBoolean(1 - privacyRate),
        advertising: this.randomBoolean(1 - privacyRate * 1.3)
      },
      dataRetentionPreferences: {
        deleteInactiveAccount: this.randomBoolean(privacyRate),
        monthsBeforeDelete: this.randomChoice([12, 24, 36, 60]),
        deleteGeneratedImages: this.randomBoolean(privacyRate * 0.5),
        deleteUsageHistory: this.randomBoolean(privacyRate * 0.7)
      }
    };
  }

  /**
   * 生成品牌设置
   */
  private generateBrandSettings(user: User): BrandSettings {
    const isAdvanced = user.membershipTier === MembershipTier.BUSINESS || 
                      user.membershipTier === MembershipTier.ENTERPRISE;

    const colorPalettes = [
      ['#3B82F6', '#1E40AF', '#1D4ED8'], // Blue
      ['#10B981', '#047857', '#065F46'], // Green
      ['#F59E0B', '#D97706', '#B45309'], // Amber
      ['#EF4444', '#DC2626', '#B91C1C'], // Red
      ['#8B5CF6', '#7C3AED', '#6D28D9'], // Purple
      ['#06B6D4', '#0891B2', '#0E7490'], // Cyan
    ];

    const selectedPalette = this.randomChoice(colorPalettes);

    return {
      primaryColors: [selectedPalette[0]],
      secondaryColors: [selectedPalette[1]],
      accentColors: [selectedPalette[2]],
      fontWeights: this.randomChoice([
        ['400', '600'], 
        ['300', '500', '700'], 
        ['400', '500', '600', '700']
      ]),
      favoriteTemplateCategories: isAdvanced ? this.randomChoice([
        ['Business', 'Marketing'],
        ['Creative', 'Artistic'],
        ['Technical', 'Professional']
      ]) : [],
      defaultImageStyles: {
        preferredAspectRatios: this.randomChoice([
          ['16:9', '1:1'],
          ['16:9', '4:3', '1:1'],
          ['1:1', '9:16']
        ]),
        defaultResolution: this.randomChoice(['STANDARD', 'HD', 'ULTRA_HD']),
        preferredFormats: this.randomChoice([
          ['PNG', 'JPEG'],
          ['PNG', 'JPEG', 'SVG'],
          ['JPEG', 'WEBP']
        ]),
        styleKeywords: isAdvanced ? this.randomChoice([
          ['modern', 'clean', 'minimal'],
          ['bold', 'vibrant', 'energetic'],
          ['professional', 'corporate', 'sophisticated']
        ]) : [],
        avoidKeywords: isAdvanced ? this.randomChoice([
          ['cluttered', 'busy'],
          ['outdated', 'retro'],
          []
        ]) : []
      },
      logoVariations: [],
      imageAssets: [],
      colorPalettes: []
    };
  }

  /**
   * 生成工作流设置
   */
  private generateWorkflowSettings(user: User): WorkflowSettings {
    const isAdvanced = user.membershipTier === MembershipTier.BUSINESS || 
                      user.membershipTier === MembershipTier.ENTERPRISE;
    const isProfessional = user.membershipTier === MembershipTier.PROFESSIONAL || isAdvanced;

    return {
      defaultImageSize: this.randomChoice(['512x512', '1024x1024', '1536x1024', '2048x2048']),
      defaultImageFormat: this.randomChoice(['PNG', 'JPEG', 'WEBP']),
      defaultQuality: this.randomChoice(['STANDARD', 'HIGH', 'ULTRA']),
      autoSaveEnabled: this.randomBoolean(0.8),
      autoSaveInterval: this.randomChoice([3, 5, 10, 15]),
      autoBackupEnabled: isProfessional ? this.randomBoolean(0.6) : this.randomBoolean(0.3),
      defaultSharingPermissions: this.randomChoice([
        'PRIVATE',
        isProfessional ? 'TEAM' : 'PRIVATE',
        isAdvanced ? 'PUBLIC' : 'PRIVATE'
      ]),
      allowComments: this.randomBoolean(0.7),
      allowSuggestions: this.randomBoolean(0.6),
      defaultProjectStructure: this.randomChoice(['FLAT', 'HIERARCHICAL']),
      autoTagging: isAdvanced ? this.randomBoolean(0.7) : this.randomBoolean(0.4),
      customTags: isAdvanced ? this.randomChoice([
        ['work', 'personal', 'client'],
        ['draft', 'final', 'review'],
        []
      ]) : [],
      enableAdvancedFeatures: isProfessional ? this.randomBoolean(0.6) : this.randomBoolean(0.2),
      experimentalFeatures: isAdvanced ? this.randomBoolean(0.4) : this.randomBoolean(0.1),
      developerMode: isAdvanced ? this.randomBoolean(0.2) : false
    };
  }
}

/**
 * UserPreferences实体Seeder
 */
export class UserPreferencesSeeder extends BaseSeeder<UserPreferences> {
  public readonly entityName = 'UserPreferences';
  public readonly dependencies = ['User']; // 依赖User
  public readonly priority = 3; // 在User之后

  private userRepository: any;
  private userEntity = User; // 用于验证查询

  constructor() {
    super(UserPreferences);
  }

  /**
   * 初始化时设置user repository
   */
  async initialize(dataSource: any, config: any): Promise<void> {
    await super.initialize(dataSource, config);
    this.userRepository = dataSource.getRepository(User);
  }

  /**
   * 创建数据工厂
   */
  protected createDataFactory(): IDataFactory<UserPreferences> {
    return new UserPreferencesDataFactory();
  }

  /**
   * 生成种子数据
   */
  protected async generateSeedData(count: number): Promise<UserPreferences[]> {
    // 获取所有用户
    const users = await this.userRepository.find();
    if (users.length === 0) {
      throw new Error('No users found. Please seed users first.');
    }

    const factory = this.dataFactory as UserPreferencesDataFactory;
    
    // 为所有用户创建偏好设置（1:1关系）
    const preferencesData = factory.createForAllUsers(users);
    
    console.log(`⚙️ Creating preferences for ${users.length} users`);
    
    return preferencesData as UserPreferences[];
  }

  /**
   * 自定义验证逻辑
   */
  protected async customValidation(): Promise<string[]> {
    const issues: string[] = [];
    
    try {
      // 验证每个用户都有偏好设置 - 使用事务管理器
      const userCount = await this.queryRunner.manager.count(this.userEntity);
      const preferencesCount = await this.queryRunner.manager.count(UserPreferences);
      
      if (preferencesCount !== userCount) {
        issues.push(`Preferences count (${preferencesCount}) doesn't match user count (${userCount})`);
      }

      // 验证通知设置完整性 - 使用事务管理器
      const allPreferences = await this.queryRunner.manager.find(UserPreferences);
      for (const pref of allPreferences) {
        if (!pref.emailNotifications || !pref.pushNotifications || !pref.inAppNotifications) {
          issues.push(`UserPreferences ${pref.id} has incomplete notification settings`);
        }
        
        if (!pref.privacySettings || !pref.brandSettings || !pref.workflowSettings) {
          issues.push(`UserPreferences ${pref.id} has incomplete settings`);
        }
      }

    } catch (error) {
      issues.push(`Validation query failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }

    return issues;
  }

  /**
   * 数据后处理
   */
  protected async postprocessData(data: UserPreferences[]): Promise<void> {
    // 统计生成的偏好设置
    const stats = {
      total: data.length,
      themes: {} as Record<string, number>,
      languages: {} as Record<string, number>,
      compactMode: data.filter(p => p.compactMode).length,
      animationsEnabled: data.filter(p => p.animationsEnabled).length,
      emailNotificationsEnabled: data.filter(p => p.emailNotifications?.enabled).length,
      pushNotificationsEnabled: data.filter(p => p.pushNotifications?.enabled).length,
    };

    // 统计主题分布
    data.forEach(pref => {
      stats.themes[pref.theme] = (stats.themes[pref.theme] || 0) + 1;
      stats.languages[pref.language] = (stats.languages[pref.language] || 0) + 1;
    });

    console.log('⚙️ UserPreferences Creation Statistics:');
    console.log(`   Total Preferences: ${stats.total}`);
    console.log(`   Themes: ${JSON.stringify(stats.themes, null, 6)}`);
    console.log(`   Languages: ${JSON.stringify(stats.languages, null, 6)}`);
    console.log(`   Compact Mode: ${stats.compactMode} (${(stats.compactMode/stats.total*100).toFixed(1)}%)`);
    console.log(`   Animations: ${stats.animationsEnabled} (${(stats.animationsEnabled/stats.total*100).toFixed(1)}%)`);
    console.log(`   Email Notifications: ${stats.emailNotificationsEnabled} (${(stats.emailNotificationsEnabled/stats.total*100).toFixed(1)}%)`);
    console.log(`   Push Notifications: ${stats.pushNotificationsEnabled} (${(stats.pushNotificationsEnabled/stats.total*100).toFixed(1)}%)`);
  }
}