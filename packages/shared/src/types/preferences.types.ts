import {
  Theme,
  NotificationChannel,
  NotificationType,
} from '../enums';

// =====================================================
// USER PREFERENCES CORE TYPES
// =====================================================

export interface UserPreferences {
  id: string;
  userId: string;
  
  // Localization preferences
  language: string;
  timezone: string;
  currency: string;
  dateFormat: string;
  timeFormat: '12h' | '24h';
  
  // UI/UX preferences
  theme: Theme;
  compactMode: boolean;
  animationsEnabled: boolean;
  tooltipsEnabled: boolean;
  
  // Notification preferences
  emailNotifications: NotificationSettings;
  pushNotifications: NotificationSettings;
  inAppNotifications: NotificationSettings;
  
  // Privacy settings
  privacySettings: PrivacySettings;
  
  // Brand and creative preferences
  brandSettings: BrandSettings;
  
  // Workflow preferences
  workflowSettings: WorkflowSettings;
  
  createdAt: Date;
  updatedAt: Date;
}

// =====================================================
// NOTIFICATION SETTINGS
// =====================================================

export interface NotificationSettings {
  enabled: boolean;
  channels: NotificationChannel[];
  types: Record<NotificationType, boolean>;
  quietHours?: {
    enabled: boolean;
    startTime: string; // HH:mm format
    endTime: string;   // HH:mm format
    timezone: string;
  };
  frequency?: 'IMMEDIATE' | 'DAILY_DIGEST' | 'WEEKLY_DIGEST';
}

export interface NotificationPreference {
  type: NotificationType;
  email: boolean;
  push: boolean;
  inApp: boolean;
  sms?: boolean;
  description: string;
  category: 'ESSENTIAL' | 'IMPORTANT' | 'OPTIONAL';
}

// =====================================================
// PRIVACY SETTINGS
// =====================================================

export interface PrivacySettings {
  // Profile visibility
  profileVisible: boolean;
  showOnlineStatus: boolean;
  allowDirectMessages: boolean;
  
  // Data sharing preferences
  analyticsSharing: boolean;
  usageDataSharing: boolean;
  crashReportSharing: boolean;
  
  // Marketing preferences
  marketingEmails: boolean;
  productUpdates: boolean;
  partnerOffers: boolean;
  
  // GDPR/Privacy compliance
  dataProcessingConsent: {
    essential: boolean;           // Always true, required for service
    analytics: boolean;           // Optional analytics tracking
    marketing: boolean;           // Marketing communications
    personalizedContent: boolean; // Content personalization
    thirdPartyIntegrations: boolean; // External service integrations
  };
  
  // Cookie preferences
  cookieConsent: {
    essential: boolean;      // Always true
    functional: boolean;     // Remember settings
    analytics: boolean;      // Usage analytics
    advertising: boolean;    // Targeted advertising
  };
  
  // Data retention
  dataRetentionPreferences: {
    deleteInactiveAccount: boolean;
    monthsBeforeDelete: number;
    deleteGeneratedImages: boolean;
    deleteUsageHistory: boolean;
  };
}

// =====================================================
// BRAND SETTINGS
// =====================================================

export interface BrandSettings {
  // Brand identity
  companyName?: string;
  companyLogo?: string;
  
  // Color palette
  primaryColors: string[];
  secondaryColors: string[];
  accentColors: string[];
  
  // Typography
  primaryFont?: string;
  secondaryFont?: string;
  fontWeights: string[];
  
  // Templates and styles
  favoriteTemplateCategories: string[];
  defaultImageStyles: ImageStylePreferences;
  
  // Brand guidelines
  brandGuidelines?: {
    dosList: string[];
    dontsList: string[];
    toneOfVoice: string;
    keyMessages: string[];
  };
  
  // Asset library
  logoVariations: BrandAsset[];
  imageAssets: BrandAsset[];
  colorPalettes: ColorPalette[];
}

export interface BrandAsset {
  id: string;
  name: string;
  url: string;
  type: 'LOGO' | 'IMAGE' | 'ICON' | 'PATTERN';
  tags: string[];
  description?: string;
  usageGuidelines?: string;
}

export interface ColorPalette {
  id: string;
  name: string;
  colors: {
    hex: string;
    name: string;
    usage: 'PRIMARY' | 'SECONDARY' | 'ACCENT' | 'NEUTRAL';
  }[];
  description?: string;
}

export interface ImageStylePreferences {
  preferredAspectRatios: string[];
  defaultResolution: 'STANDARD' | 'HD' | 'ULTRA_HD';
  preferredFormats: string[];
  styleKeywords: string[];
  avoidKeywords: string[];
}

// =====================================================
// WORKFLOW SETTINGS
// =====================================================

export interface WorkflowSettings {
  // Generation preferences
  defaultImageSize: string;
  defaultImageFormat: string;
  defaultQuality: 'STANDARD' | 'HIGH' | 'ULTRA';
  
  // Automation settings
  autoSaveEnabled: boolean;
  autoSaveInterval: number; // minutes
  autoBackupEnabled: boolean;
  
  // Collaboration settings
  defaultSharingPermissions: 'PRIVATE' | 'TEAM' | 'PUBLIC';
  allowComments: boolean;
  allowSuggestions: boolean;
  
  // Project organization
  defaultProjectStructure: 'FLAT' | 'HIERARCHICAL';
  autoTagging: boolean;
  customTags: string[];
  
  // Advanced settings
  enableAdvancedFeatures: boolean;
  experimentalFeatures: boolean;
  developerMode: boolean;
}

// =====================================================
// PREFERENCE MANAGEMENT DTOS
// =====================================================

export interface UpdatePreferencesRequest {
  language?: string;
  timezone?: string;
  currency?: string;
  theme?: Theme;
  emailNotifications?: Partial<NotificationSettings>;
  pushNotifications?: Partial<NotificationSettings>;
  privacySettings?: Partial<PrivacySettings>;
  brandSettings?: Partial<BrandSettings>;
  workflowSettings?: Partial<WorkflowSettings>;
}

export interface NotificationPreferencesRequest {
  type: NotificationType;
  enabled: boolean;
  channels: NotificationChannel[];
}

export interface BrandSettingsRequest {
  companyName?: string;
  primaryColors?: string[];
  secondaryColors?: string[];
  logoUrl?: string;
  defaultStyles?: Partial<ImageStylePreferences>;
}

// =====================================================
// PREFERENCE VALIDATION TYPES
// =====================================================

export interface PreferenceValidationRule {
  field: keyof UserPreferences;
  required: boolean;
  type: 'string' | 'number' | 'boolean' | 'array' | 'object';
  validation?: {
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    allowedValues?: any[];
  };
}

export interface PreferenceValidationResult {
  isValid: boolean;
  errors: {
    field: string;
    message: string;
    code: string;
  }[];
}

// =====================================================
// PREFERENCE TEMPLATES AND PRESETS
// =====================================================

export interface PreferenceTemplate {
  id: string;
  name: string;
  description: string;
  category: 'BUSINESS' | 'CREATIVE' | 'PERSONAL' | 'ENTERPRISE';
  preferences: Partial<UserPreferences>;
  popularity: number;
  tags: string[];
}

export interface IndustryPreferencePreset {
  industry: string;
  name: string;
  description: string;
  brandSettings: Partial<BrandSettings>;
  workflowSettings: Partial<WorkflowSettings>;
  recommendedFeatures: string[];
}

// =====================================================
// PREFERENCE ANALYTICS TYPES
// =====================================================

export interface PreferenceUsageAnalytics {
  userId: string;
  period: {
    start: Date;
    end: Date;
  };
  changes: {
    field: string;
    oldValue: any;
    newValue: any;
    timestamp: Date;
  }[];
  patterns: {
    mostChangedSettings: string[];
    preferenceStability: number;
    featureAdoption: Record<string, boolean>;
  };
}

export interface TeamPreferenceInsights {
  teamId: string;
  commonSettings: Partial<UserPreferences>;
  variations: {
    setting: string;
    diversity: number;
    mostCommon: any;
  }[];
  recommendations: {
    standardize: string[];
    customize: string[];
  };
}

// =====================================================
// ONBOARDING AND PERSONALIZATION
// =====================================================

export interface OnboardingPreferences {
  userType: 'BEGINNER' | 'INTERMEDIATE' | 'EXPERT';
  primaryUseCase: 'MARKETING' | 'DESIGN' | 'CONTENT_CREATION' | 'BUSINESS' | 'PERSONAL';
  industry?: string;
  teamSize?: 'INDIVIDUAL' | 'SMALL_TEAM' | 'MEDIUM_TEAM' | 'LARGE_TEAM';
  preferredStyle: 'MINIMAL' | 'DETAILED' | 'CREATIVE' | 'PROFESSIONAL';
  priorityFeatures: string[];
}

export interface PersonalizationRecommendation {
  type: 'SETTING' | 'FEATURE' | 'TEMPLATE' | 'WORKFLOW';
  title: string;
  description: string;
  action: {
    type: 'UPDATE_PREFERENCE' | 'ENABLE_FEATURE' | 'TRY_TEMPLATE';
    data: any;
  };
  confidence: number;
  category: 'PRODUCTIVITY' | 'QUALITY' | 'EFFICIENCY' | 'EXPERIENCE';
}