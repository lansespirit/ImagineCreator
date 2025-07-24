import {
  VerificationType,
  SessionStatus,
  SecurityLevel,
  UserRole,
  MembershipTier,
} from '../enums';

// =====================================================
// AUTHENTICATION TYPES
// =====================================================

export interface AuthenticationResult {
  success: boolean;
  user?: AuthenticatedUser;
  tokens?: AuthTokens;
  requiresTwoFactor?: boolean;
  requiresEmailVerification?: boolean;
  error?: AuthenticationError;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: UserRole;
  membershipTier: MembershipTier;
  emailVerified: boolean;
  lastLoginAt?: Date;
  avatar?: string;
  permissions: string[];
  sessionLimits: SessionLimits;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: 'Bearer';
  scope?: string[];
}

export interface AuthenticationError {
  code: string;
  message: string;
  details?: Record<string, any>;
  retryAfter?: number;
  remainingAttempts?: number;
}

// =====================================================
// SESSION MANAGEMENT TYPES
// =====================================================

export interface UserSession {
  id: string;
  userId: string;
  tokenHash: string;
  status: SessionStatus;
  
  // Device and location tracking
  deviceId?: string;
  deviceInfo: DeviceInfo;
  userAgent?: string;
  ipAddress: string;
  location?: SessionLocation;
  
  // Session lifecycle
  createdAt: Date;
  lastActivityAt: Date;
  expiresAt: Date;
  terminatedAt?: Date;
  
  // Security metadata
  securityFlags: SecurityFlag[];
  riskScore: number;
  
  // Session data
  metadata: Record<string, any>;
}

export interface DeviceInfo {
  type: 'DESKTOP' | 'MOBILE' | 'TABLET' | 'UNKNOWN';
  os: string;
  osVersion?: string;
  browser: string;
  browserVersion?: string;
  device?: string;
  fingerprint: string;
}

export interface SessionLocation {
  country: string;
  region?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  timezone: string;
  isp?: string;
  isVpn?: boolean;
  isTor?: boolean;
}

export interface SecurityFlag {
  type: 'SUSPICIOUS_LOCATION' | 'NEW_DEVICE' | 'CONCURRENT_SESSIONS' | 'VPN_DETECTED' | 'TOR_DETECTED' | 'UNUSUAL_ACTIVITY';
  severity: SecurityLevel;
  timestamp: Date;
  description: string;
  autoResolved: boolean;
}

export interface SessionLimits {
  maxConcurrentSessions: number;
  sessionTimeoutMinutes: number;
  allowedLocations?: string[];
  allowedDeviceTypes?: string[];
  restrictToKnownDevices: boolean;
}

// =====================================================
// EMAIL VERIFICATION TYPES
// =====================================================

export interface EmailVerification {
  id: string;
  userId: string;
  email: string;
  token: string;
  type: VerificationType;
  expiresAt: Date;
  verifiedAt?: Date;
  attempts: number;
  maxAttempts: number;
  ipAddress?: string;
  userAgent?: string;
  createdAt: Date;
}

export interface EmailVerificationRequest {
  email: string;
  type: VerificationType;
  redirectUrl?: string;
  language?: string;
}

export interface EmailVerificationResponse {
  success: boolean;
  message: string;
  verificationSent: boolean;
  expiresAt?: Date;
  attemptsRemaining?: number;
}

export interface VerifyEmailRequest {
  token: string;
  email: string;
}

export interface VerifyEmailResponse {
  success: boolean;
  message: string;
  user?: AuthenticatedUser;
  autoLogin?: boolean;
  redirectUrl?: string;
}

// =====================================================
// PASSWORD SECURITY TYPES
// =====================================================

export interface PasswordPolicy {
  minLength: number;
  maxLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
  preventCommonPasswords: boolean;
  preventPersonalInfo: boolean;
  preventPreviousPasswords: number;
  preventBreachedPasswords: boolean;
  maxAge?: number; // days
}

export interface PasswordStrength {
  score: number; // 0-100
  level: 'VERY_WEAK' | 'WEAK' | 'FAIR' | 'GOOD' | 'STRONG';
  feedback: string[];
  estimatedCrackTime: string;
  entropy: number;
}

export interface PasswordResetRequest {
  email: string;
  redirectUrl?: string;
  language?: string;
}

export interface PasswordResetResponse {
  success: boolean;
  message: string;
  resetSent: boolean;
  attemptsRemaining?: number;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ResetPasswordResponse {
  success: boolean;
  message: string;
  autoLogin?: boolean;
  passwordStrength?: PasswordStrength;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  logoutOtherSessions?: boolean;
}

export interface ChangePasswordResponse {
  success: boolean;
  message: string;
  passwordStrength: PasswordStrength;
  sessionsTerminated?: number;
}

// =====================================================
// ACCOUNT SECURITY TYPES
// =====================================================

export interface AccountSecurity {
  userId: string;
  
  // Login security
  failedLoginAttempts: number;
  lastFailedLoginAt?: Date;
  lockedUntil?: Date;
  lockReason?: string;
  
  // Password security
  passwordLastChanged: Date;
  passwordExpiresAt?: Date;
  previousPasswordHashes: string[];
  
  // Two-factor authentication
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  backupCodes?: string[];
  lastTwoFactorUsed?: Date;
  
  // Device and location tracking
  knownDevices: KnownDevice[];
  trustedLocations: TrustedLocation[];
  
  // Security alerts
  securityAlerts: SecurityAlert[];
  lastSecurityReview: Date;
  
  // Recovery options
  recoveryEmail?: string;
  recoveryPhone?: string;
  
  metadata: Record<string, any>;
  updatedAt: Date;
}

export interface KnownDevice {
  id: string;
  deviceFingerprint: string;
  deviceInfo: DeviceInfo;
  firstSeen: Date;
  lastSeen: Date;
  trusted: boolean;
  name?: string;
  approvedAt?: Date;
}

export interface TrustedLocation {
  id: string;
  country: string;
  region?: string;
  city?: string;
  ipRange?: string;
  firstSeen: Date;
  lastSeen: Date;
  trusted: boolean;
  name?: string;
  approvedAt?: Date;
}

export interface SecurityAlert {
  id: string;
  type: SecurityAlertType;
  severity: SecurityLevel;
  title: string;
  description: string;
  timestamp: Date;
  read: boolean;
  resolved: boolean;
  actions: SecurityAlertAction[];
}

export type SecurityAlertType = 
  | 'SUSPICIOUS_LOGIN'
  | 'NEW_DEVICE_LOGIN'
  | 'NEW_LOCATION_LOGIN'
  | 'PASSWORD_CHANGED'
  | 'EMAIL_CHANGED'
  | 'ACCOUNT_LOCKED'
  | 'UNUSUAL_ACTIVITY'
  | 'SECURITY_BREACH'
  | 'DATA_EXPORT'
  | 'API_KEY_USAGE';

export interface SecurityAlertAction {
  type: 'DISMISS' | 'BLOCK_DEVICE' | 'CHANGE_PASSWORD' | 'ENABLE_2FA' | 'CONTACT_SUPPORT';
  label: string;
  url?: string;
  destructive?: boolean;
}

// =====================================================
// RATE LIMITING TYPES
// =====================================================

export interface RateLimitConfig {
  identifier: string; // IP, user ID, or API key
  windowMs: number;
  maxRequests: number;
  blockDurationMs: number;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
  keyGenerator?: (req: any) => string;
}

export interface RateLimitStatus {
  identifier: string;
  windowStart: Date;
  requestCount: number;
  remainingRequests: number;
  resetTime: Date;
  blocked: boolean;
  blockedUntil?: Date;
}

export interface RateLimitExceeded {
  identifier: string;
  limit: number;
  windowMs: number;
  retryAfter: number;
  blocked: boolean;
  timestamp: Date;
}

// =====================================================
// API SECURITY TYPES
// =====================================================

export interface ApiKey {
  id: string;
  userId: string;
  keyId: string;
  keyHash: string;
  name: string;
  description?: string;
  
  // Permissions and scope
  scopes: string[];
  permissions: ApiPermission[];
  
  // Usage limits
  rateLimits: RateLimitConfig[];
  usageQuota?: {
    requestsPerDay: number;
    requestsPerMonth: number;
  };
  
  // Security settings
  allowedIps?: string[];
  allowedDomains?: string[];
  requireHttps: boolean;
  
  // Lifecycle
  createdAt: Date;
  lastUsedAt?: Date;
  expiresAt?: Date;
  revokedAt?: Date;
  
  // Usage tracking
  usageStats: ApiKeyUsageStats;
}

export interface ApiPermission {
  resource: string;
  actions: string[];
  conditions?: Record<string, any>;
}

export interface ApiKeyUsageStats {
  totalRequests: number;
  requestsToday: number;
  requestsThisMonth: number;
  lastRequestAt?: Date;
  errorRate: number;
  averageResponseTime: number;
  topEndpoints: { endpoint: string; count: number }[];
}

// =====================================================
// SECURITY MONITORING TYPES
// =====================================================

export interface SecurityMonitoringEvent {
  id: string;
  type: 'AUTHENTICATION' | 'AUTHORIZATION' | 'SESSION' | 'API' | 'DATA_ACCESS';
  category: string;
  severity: SecurityLevel;
  
  // Event details
  userId?: string;
  sessionId?: string;
  apiKeyId?: string;
  resource?: string;
  action: string;
  
  // Context
  ipAddress: string;
  userAgent?: string;
  location?: SessionLocation;
  
  // Timing
  timestamp: Date;
  duration?: number;
  
  // Results
  success: boolean;
  errorCode?: string;
  errorMessage?: string;
  
  // Risk assessment
  riskScore: number;
  riskFactors: string[];
  
  // Metadata
  metadata: Record<string, any>;
}

export interface SecurityMetrics {
  period: {
    start: Date;
    end: Date;
  };
  
  // Authentication metrics
  authentication: {
    totalAttempts: number;
    successfulLogins: number;
    failedLogins: number;
    blockedAttempts: number;
    uniqueUsers: number;
  };
  
  // Session metrics
  sessions: {
    totalSessions: number;
    averageSessionLength: number;
    concurrentPeak: number;
    suspiciousSessions: number;
  };
  
  // Security events
  securityEvents: {
    totalEvents: number;
    highRiskEvents: number;
    resolvedEvents: number;
    falsePositives: number;
  };
  
  // Geographic distribution
  locations: {
    country: string;
    count: number;
    riskLevel: SecurityLevel;
  }[];
  
  // Threat intelligence
  threats: {
    type: string;
    count: number;
    severity: SecurityLevel;
    trend: 'INCREASING' | 'DECREASING' | 'STABLE';
  }[];
}

// =====================================================
// COMPLIANCE AND AUDIT TYPES
// =====================================================

export interface SecurityAuditTrail {
  eventId: string;
  userId?: string;
  action: string;
  resource: string;
  timestamp: Date;
  ipAddress: string;
  userAgent?: string;
  outcome: 'SUCCESS' | 'FAILURE' | 'BLOCKED';
  details: Record<string, any>;
}

export interface ComplianceReport {
  id: string;
  type: 'SOC2' | 'ISO27001' | 'GDPR' | 'CCPA' | 'CUSTOM';
  period: {
    start: Date;
    end: Date;
  };
  
  // Security controls
  controls: {
    controlId: string;
    description: string;
    status: 'COMPLIANT' | 'NON_COMPLIANT' | 'PARTIALLY_COMPLIANT';
    evidence: string[];
    findings: string[];
  }[];
  
  // Risk assessment
  riskAssessment: {
    overallRisk: SecurityLevel;
    riskFactors: string[];
    mitigation: string[];
  };
  
  // Recommendations
  recommendations: {
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    description: string;
    dueDate?: Date;
    assignee?: string;
  }[];
  
  generatedAt: Date;
  generatedBy: string;
  approvedBy?: string;
  approvedAt?: Date;
}