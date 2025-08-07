// Security and compliance related types
import { SecurityLevel, SessionStatus, NotificationChannel, NotificationType } from '../enums';

// Geographic location information
export interface GeoLocation {
  country?: string;
  region?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  isVpn?: boolean;
  isTor?: boolean;
  isProxy?: boolean;
  ipAddress?: string;
}

// Device information for session tracking
export interface DeviceInfo {
  deviceId: string;
  deviceType: 'desktop' | 'mobile' | 'tablet' | 'unknown';
  type: 'desktop' | 'mobile' | 'tablet' | 'unknown'; // Added for backward compatibility
  os: string;
  osVersion?: string;
  browser: string;
  browserVersion?: string;
  userAgent: string;
  screenResolution?: string;
  language?: string;
  timezone?: string;
}

// Session location and context
export interface SessionLocation {
  ipAddress: string;
  country?: string;
  region?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  isVpn: boolean;
  isTor: boolean;
  isProxy: boolean;
  riskScore: number;
}

// Security flags for session monitoring
export interface SecurityFlag {
  type:
    | 'UNUSUAL_LOCATION'
    | 'NEW_DEVICE'
    | 'VPN_DETECTED'
    | 'TOR_DETECTED'
    | 'HIGH_RISK_IP'
    | 'SUSPICIOUS_ACTIVITY'
    | 'SUSPICIOUS_ACTIVITY_DETECTED';
  severity: SecurityLevel;
  description: string;
  timestamp: Date;
  automaticResponse?: string;
  autoResolved?: boolean; // Added for automatic resolution tracking
}

// Session limits and constraints
export interface SessionLimits {
  maxConcurrentSessions: number;
  maxSessionDuration: number; // in minutes
  sessionTimeoutMinutes: number; // in minutes (added for backward compatibility)
  idleTimeout: number; // in minutes
  rememberMeDuration: number; // in days
  requireTwoFactorForNewDevice: boolean;
  allowMultipleDeviceTypes: boolean;
}

// Security response actions
export interface SecurityResponse {
  action:
    | 'EMAIL_NOTIFICATION'
    | 'ACCOUNT_LOCK'
    | 'SESSION_TERMINATE'
    | 'TWO_FACTOR_REQUIRED'
    | 'IP_BLOCK'
    | 'MANUAL_REVIEW'
    | 'AUTOMATED_BLOCK';
  timestamp: Date;
  performedBy: 'SYSTEM' | 'ADMIN' | 'USER' | string;
  details?: string;
}

// Compliance flags for regulatory requirements
export interface ComplianceFlag {
  regulation: 'GDPR' | 'CCPA' | 'HIPAA' | 'SOX' | 'PCI_DSS';
  category: 'PERSONAL_DATA' | 'FINANCIAL_DATA' | 'HEALTH_DATA' | 'BUSINESS_DATA';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
  requiresConsent?: boolean;
  retentionPeriod?: number; // in days
  deletionRequired?: boolean;
}

// Notification settings for user preferences
export interface NotificationSettings {
  enabled: boolean;
  channels: NotificationChannel[];
  types: Record<NotificationType, boolean>;
  frequency: 'IMMEDIATE' | 'HOURLY' | 'DAILY' | 'WEEKLY' | 'NEVER';
  quietHours?: {
    start: string; // HH:MM format
    end: string; // HH:MM format
    timezone: string;
  };
}

// Privacy settings for user data handling
export interface PrivacySettings {
  profileVisible: boolean;
  showOnlineStatus: boolean;
  allowDirectMessages: boolean;
  analyticsSharing: boolean;
  usageDataSharing: boolean;
  crashReportSharing: boolean;
  marketingEmails: boolean;
  productUpdates: boolean;
  partnerOffers: boolean;
  dataProcessingConsent: {
    essential: boolean;
    analytics: boolean;
    marketing: boolean;
    personalizedContent: boolean;
    thirdPartyIntegrations: boolean;
  };
  cookieConsent: {
    essential: boolean;
    functional: boolean;
    analytics: boolean;
    advertising: boolean;
  };
  dataRetentionPreferences: {
    deleteInactiveAccount: boolean;
    monthsBeforeDelete: number;
    deleteGeneratedImages: boolean;
    deleteUsageHistory: boolean;
  };
}

// Brand settings for user customization
export interface BrandSettings {
  primaryColors: string[];
  secondaryColors: string[];
  accentColors: string[];
  fontWeights: string[];
  favoriteTemplateCategories: string[];
  defaultImageStyles: {
    preferredAspectRatios: string[];
    defaultResolution: string;
    preferredFormats: string[];
    styleKeywords: string[];
    avoidKeywords: string[];
  };
  logoVariations: {
    id: string;
    name: string;
    url: string;
    usage: 'primary' | 'secondary' | 'icon' | 'watermark';
  }[];
  imageAssets: {
    id: string;
    name: string;
    url: string;
    type: 'background' | 'texture' | 'overlay' | 'pattern';
  }[];
  colorPalettes: {
    id: string;
    name: string;
    colors: string[];
    isDefault: boolean;
  }[];
}

// Workflow settings for automation and defaults
export interface WorkflowSettings {
  defaultImageSize: string;
  defaultImageFormat: string;
  defaultQuality: 'STANDARD' | 'HIGH' | 'PREMIUM';
  autoSaveEnabled: boolean;
  autoSaveInterval: number; // in minutes
  autoBackupEnabled: boolean;
  defaultSharingPermissions: 'PRIVATE' | 'TEAM' | 'PUBLIC';
  allowComments: boolean;
  allowSuggestions: boolean;
  defaultProjectStructure: 'FLAT' | 'HIERARCHICAL' | 'TAG_BASED';
  autoTagging: boolean;
  customTags: string[];
  enableAdvancedFeatures: boolean;
  experimentalFeatures: boolean;
  developerMode: boolean;
}
