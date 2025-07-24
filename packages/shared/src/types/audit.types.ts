import {
  AuditAction,
  AuditResourceType,
  SecurityLevel,
} from '../enums';

// =====================================================
// AUDIT LOG CORE TYPES
// =====================================================

export interface AuditLog {
  id: string;
  userId?: string;
  sessionId?: string;
  action: AuditAction;
  resourceType: AuditResourceType;
  resourceId?: string;
  
  // Data change tracking
  oldValues?: Record<string, any>;
  newValues?: Record<string, any>;
  
  // Context information
  ipAddress?: string;
  userAgent?: string;
  location?: GeoLocation;
  
  // Security context
  securityLevel: SecurityLevel;
  riskScore?: number;
  
  // Metadata
  metadata?: Record<string, any>;
  timestamp: Date;
  
  // Compliance tracking
  complianceFlags?: ComplianceFlag[];
  retentionDate?: Date;
}

export interface GeoLocation {
  country?: string;
  region?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
}

export interface ComplianceFlag {
  regulation: 'GDPR' | 'CCPA' | 'SOX' | 'HIPAA' | 'PCI_DSS';
  category: 'PERSONAL_DATA' | 'FINANCIAL_DATA' | 'SENSITIVE_DATA' | 'EXPORT_CONTROL';
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  description: string;
}

// =====================================================
// SECURITY AUDIT TYPES
// =====================================================

export interface SecurityAuditEvent {
  id: string;
  eventType: SecurityEventType;
  severity: SecurityLevel;
  userId?: string;
  sessionId?: string;
  
  // Security details
  threatLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  riskFactors: string[];
  mitigationActions: string[];
  
  // Context
  ipAddress: string;
  userAgent?: string;
  location?: GeoLocation;
  
  // Detection details
  detectionMethod: 'AUTOMATED' | 'MANUAL' | 'THIRD_PARTY';
  detectionSource: string;
  
  // Response tracking
  responseActions: SecurityResponse[];
  resolved: boolean;
  resolvedAt?: Date;
  
  timestamp: Date;
}

export type SecurityEventType = 
  | 'SUSPICIOUS_LOGIN'
  | 'MULTIPLE_FAILED_LOGINS'
  | 'UNUSUAL_LOCATION'
  | 'CONCURRENT_SESSIONS_EXCEEDED'
  | 'PRIVILEGE_ESCALATION'
  | 'DATA_EXPORT_LARGE'
  | 'API_RATE_LIMIT_EXCEEDED'
  | 'UNAUTHORIZED_ACCESS_ATTEMPT'
  | 'PASSWORD_CHANGE'
  | 'EMAIL_CHANGE'
  | 'PAYMENT_FRAUD_ATTEMPT'
  | 'ACCOUNT_TAKEOVER_ATTEMPT';

export interface SecurityResponse {
  action: 'ACCOUNT_LOCK' | 'SESSION_TERMINATE' | 'IP_BLOCK' | 'EMAIL_ALERT' | 'MANUAL_REVIEW';
  timestamp: Date;
  performedBy: 'SYSTEM' | 'ADMIN' | 'USER';
  details?: string;
}

// =====================================================
// DATA PRIVACY AND GDPR TYPES
// =====================================================

export interface DataPrivacyAudit {
  id: string;
  userId: string;
  requestType: PrivacyRequestType;
  status: PrivacyRequestStatus;
  
  // Request details
  submittedAt: Date;
  processedAt?: Date;
  completedAt?: Date;
  
  // Data scope
  dataCategories: DataCategory[];
  dateRange?: {
    start: Date;
    end: Date;
  };
  
  // Processing details
  processedBy?: string;
  verificationMethod: 'EMAIL' | 'IDENTITY_DOCUMENT' | 'SECURITY_QUESTIONS';
  verifiedAt?: Date;
  
  // Results
  dataExported?: DataExportResult;
  dataDeleted?: DataDeletionResult;
  dataModified?: DataModificationResult;
  
  // Compliance
  legalBasis?: string;
  retentionJustification?: string;
  
  metadata?: Record<string, any>;
}

export type PrivacyRequestType = 
  | 'DATA_ACCESS'      // Right to access (Article 15)
  | 'DATA_RECTIFICATION' // Right to rectification (Article 16)
  | 'DATA_ERASURE'     // Right to erasure (Article 17)
  | 'DATA_PORTABILITY' // Right to data portability (Article 20)
  | 'PROCESSING_RESTRICTION' // Right to restrict processing (Article 18)
  | 'PROCESSING_OBJECTION'   // Right to object (Article 21)
  | 'CONSENT_WITHDRAWAL';    // Withdraw consent

export type PrivacyRequestStatus = 
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'IDENTITY_VERIFICATION_REQUIRED'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'REJECTED'
  | 'EXPIRED';

export type DataCategory = 
  | 'PERSONAL_INFORMATION'
  | 'ACCOUNT_DATA'
  | 'SUBSCRIPTION_DATA'
  | 'PAYMENT_DATA'
  | 'USAGE_DATA'
  | 'GENERATED_CONTENT'
  | 'PREFERENCES_DATA'
  | 'COMMUNICATION_DATA'
  | 'TECHNICAL_DATA'
  | 'BEHAVIORAL_DATA';

export interface DataExportResult {
  fileUrl: string;
  fileSize: number;
  recordCount: number;
  format: 'JSON' | 'CSV' | 'XML';
  encryptionKey?: string;
  expiresAt: Date;
}

export interface DataDeletionResult {
  recordsDeleted: number;
  categoriesDeleted: DataCategory[];
  retainedRecords: {
    category: DataCategory;
    count: number;
    reason: string;
  }[];
}

export interface DataModificationResult {
  recordsModified: number;
  modifications: {
    field: string;
    oldValue: any;
    newValue: any;
  }[];
}

// =====================================================
// COMPLIANCE MONITORING TYPES
// =====================================================

export interface ComplianceMonitor {
  id: string;
  regulation: 'GDPR' | 'CCPA' | 'SOX' | 'HIPAA' | 'PCI_DSS';
  checkType: ComplianceCheckType;
  status: 'COMPLIANT' | 'NON_COMPLIANT' | 'NEEDS_REVIEW' | 'UNKNOWN';
  
  // Check details
  lastChecked: Date;
  nextCheckDue: Date;
  checkFrequency: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'ANNUALLY';
  
  // Results
  findings: ComplianceFinding[];
  riskLevel: SecurityLevel;
  remedialActions?: string[];
  
  // Responsible parties
  owner: string;
  reviewer?: string;
  
  metadata?: Record<string, any>;
}

export type ComplianceCheckType = 
  | 'DATA_RETENTION'
  | 'CONSENT_MANAGEMENT'
  | 'DATA_ENCRYPTION'
  | 'ACCESS_CONTROLS'
  | 'AUDIT_LOGGING'
  | 'DATA_PROCESSING_RECORDS'
  | 'BREACH_PROCEDURES'
  | 'PRIVACY_POLICY'
  | 'COOKIE_COMPLIANCE'
  | 'THIRD_PARTY_PROCESSORS';

export interface ComplianceFinding {
  id: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  category: string;
  description: string;
  evidence?: string;
  recommendation: string;
  dueDate?: Date;
  assignedTo?: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'ACCEPTED_RISK';
}

// =====================================================
// AUDIT QUERY AND REPORTING TYPES
// =====================================================

export interface AuditLogQuery {
  // Time range
  startDate?: Date;
  endDate?: Date;
  
  // Filters
  userId?: string;
  action?: AuditAction;
  resourceType?: AuditResourceType;
  resourceId?: string;
  securityLevel?: SecurityLevel;
  ipAddress?: string;
  
  // Search
  searchTerm?: string;
  
  // Pagination
  page?: number;
  limit?: number;
  
  // Sorting
  sortBy?: 'timestamp' | 'action' | 'userId' | 'securityLevel';
  sortOrder?: 'ASC' | 'DESC';
  
  // Output format
  format?: 'JSON' | 'CSV' | 'PDF';
  includeMetadata?: boolean;
}

export interface AuditReport {
  id: string;
  title: string;
  generatedAt: Date;
  generatedBy: string;
  
  // Report scope
  period: {
    start: Date;
    end: Date;
  };
  filters: AuditLogQuery;
  
  // Summary statistics
  summary: {
    totalEvents: number;
    uniqueUsers: number;
    topActions: { action: AuditAction; count: number }[];
    securityAlerts: number;
    complianceIssues: number;
  };
  
  // Detailed data
  events: AuditLog[];
  
  // Analysis
  patterns: AuditPattern[];
  recommendations: string[];
  
  // Export details
  downloadUrl?: string;
  expiresAt?: Date;
}

export interface AuditPattern {
  type: 'ANOMALY' | 'TREND' | 'CORRELATION' | 'VIOLATION';
  description: string;
  confidence: number;
  impact: SecurityLevel;
  events: string[]; // Event IDs
  recommendation?: string;
}

// =====================================================
// SYSTEM AUDIT TYPES
// =====================================================

export interface SystemAuditEvent {
  id: string;
  eventType: 'SYSTEM_START' | 'SYSTEM_STOP' | 'SERVICE_RESTART' | 'CONFIGURATION_CHANGE' | 'DEPLOYMENT' | 'BACKUP' | 'RESTORE';
  severity: SecurityLevel;
  
  // System details
  service: string;
  version?: string;
  environment: 'DEVELOPMENT' | 'STAGING' | 'PRODUCTION';
  
  // Change details
  configChanges?: {
    component: string;
    oldValue: any;
    newValue: any;
  }[];
  
  // Performance impact
  performanceImpact?: {
    duration: number;
    usersAffected: number;
    servicesAffected: string[];
  };
  
  // Responsible party
  triggeredBy: 'AUTOMATED' | 'ADMIN' | 'SYSTEM';
  adminUserId?: string;
  
  timestamp: Date;
  metadata?: Record<string, any>;
}

// =====================================================
// AUDIT CONFIGURATION TYPES
// =====================================================

export interface AuditConfiguration {
  // Retention settings
  retentionPeriodDays: number;
  autoArchiveEnabled: boolean;
  archiveStorageClass: 'STANDARD' | 'COLD' | 'ARCHIVE';
  
  // Monitoring settings
  realTimeMonitoring: boolean;
  alertThresholds: {
    suspiciousActivity: number;
    failedLogins: number;
    dataExports: number;
  };
  
  // Compliance settings
  gdprCompliance: boolean;
  ccpaCompliance: boolean;
  dataLocalization: string[];
  
  // Export settings
  allowExport: boolean;
  maxExportRecords: number;
  exportFormats: string[];
  
  // Security settings
  encryptionAtRest: boolean;
  encryptionInTransit: boolean;
  integrityChecking: boolean;
  
  // Access controls
  auditAccessRoles: string[];
  readOnlyAccess: boolean;
  ipWhitelist?: string[];
}