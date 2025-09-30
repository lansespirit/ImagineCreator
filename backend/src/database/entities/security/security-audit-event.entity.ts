import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
} from 'typeorm';

// Import enums and types from shared package
import { SecurityLevel } from '../../../common';

import { SecurityEventType, SecurityResponse, GeoLocation } from '../../../common';


@Entity('security_audit_events')
@Index(['userId', 'timestamp'])
@Index(['eventType', 'severity'])
@Index(['timestamp'])
@Index(['resolved', 'severity'])
@Index(['userId'])
@Index(['ipAddress'])
export class SecurityAuditEvent {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({
    name: 'event_type',
    type: 'enum',
    enum: SecurityEventType,
  })
  eventType!: SecurityEventType;

  @Column({
    type: 'enum',
    enum: SecurityLevel,
  })
  severity!: SecurityLevel;

  // References user-service entities by ID only (NO foreign key constraints for microservice independence)
  @Column({ name: 'user_id', type: 'uuid', nullable: true })
  userId?: string;

  // References user-service session by ID only (NO foreign key constraints for microservice independence)
  @Column({ name: 'session_id', type: 'uuid', nullable: true })
  sessionId?: string;

  // GDPR Compliance: Preserve audit trail without PII after user deletion
  @Column({ name: 'user_id_hash', nullable: true })
  userIdHash?: string;

  // Security details
  @Column({
    name: 'threat_level',
    type: 'enum',
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
  })
  threatLevel!: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

  @Column({ name: 'risk_factors', type: 'text', array: true, default: '[]' })
  riskFactors!: string[];

  @Column({ name: 'mitigation_actions', type: 'text', array: true, default: '[]' })
  mitigationActions!: string[];

  // Context
  @Column({ name: 'ip_address' })
  ipAddress!: string;

  @Column({ name: 'user_agent', nullable: true })
  userAgent?: string;

  @Column({ name: 'location', type: 'jsonb', nullable: true })
  location?: GeoLocation;

  // Detection details
  @Column({
    name: 'detection_method',
    type: 'enum',
    enum: ['AUTOMATED', 'MANUAL', 'THIRD_PARTY'],
  })
  detectionMethod!: 'AUTOMATED' | 'MANUAL' | 'THIRD_PARTY';

  @Column({ name: 'detection_source' })
  detectionSource!: string;

  // Response tracking
  @Column({ name: 'response_actions', type: 'jsonb', default: '[]' })
  responseActions!: SecurityResponse[];

  @Column({ default: false })
  resolved!: boolean;

  @Column({ name: 'resolved_at', type: 'timestamp', nullable: true })
  resolvedAt?: Date;

  @CreateDateColumn({ name: 'timestamp' })
  timestamp!: Date;

  // NOTE: NO TypeORM relationships to maintain microservice independence
  // - userId references User.id from user-service (no FK constraint)
  // - sessionId references UserSession.id from user-service (no FK constraint)
  // Security audit events are shared across all services for centralized monitoring

  // Business logic methods
  get isCritical(): boolean {
    return this.severity === SecurityLevel.CRITICAL || this.threatLevel === 'CRITICAL';
  }

  get isHighPriority(): boolean {
    return (
      this.severity === SecurityLevel.HIGH ||
      this.severity === SecurityLevel.CRITICAL ||
      this.threatLevel === 'HIGH' ||
      this.threatLevel === 'CRITICAL'
    );
  }

  get requiresImmediate(): boolean {
    return this.isCritical && !this.resolved;
  }

  get timeSinceDetection(): number {
    return Date.now() - this.timestamp.getTime();
  }

  get hoursSinceDetection(): number {
    return Math.floor(this.timeSinceDetection / (1000 * 60 * 60));
  }

  get resolutionTime(): number | null {
    if (!this.resolvedAt) return null;
    return this.resolvedAt.getTime() - this.timestamp.getTime();
  }

  get resolutionTimeHours(): number | null {
    const resTime = this.resolutionTime;
    return resTime ? Math.floor(resTime / (1000 * 60 * 60)) : null;
  }

  addResponseAction(
    action: SecurityResponse['action'],
    performedBy: SecurityResponse['performedBy'],
    details?: string
  ): void {
    const response: SecurityResponse = {
      action,
      timestamp: new Date(),
      performedBy,
      ...(details !== undefined && { details }),
    };

    this.responseActions = [...this.responseActions, response];
  }

  addRiskFactor(factor: string): void {
    if (!this.riskFactors.includes(factor)) {
      this.riskFactors = [...this.riskFactors, factor];
    }
  }

  addMitigationAction(action: string): void {
    if (!this.mitigationActions.includes(action)) {
      this.mitigationActions = [...this.mitigationActions, action];
    }
  }

  resolve(resolvedBy: SecurityResponse['performedBy'], details?: string): void {
    this.resolved = true;
    this.resolvedAt = new Date();
    this.addResponseAction('MANUAL_REVIEW', resolvedBy, details || 'Security event resolved');
  }

  escalate(reason: string): void {
    // Increase severity level
    if (this.severity === SecurityLevel.LOW) {
      this.severity = SecurityLevel.MEDIUM;
    } else if (this.severity === SecurityLevel.MEDIUM) {
      this.severity = SecurityLevel.HIGH;
    } else if (this.severity === SecurityLevel.HIGH) {
      this.severity = SecurityLevel.CRITICAL;
    }

    this.addRiskFactor(`Escalated: ${reason}`);
    this.addResponseAction('MANUAL_REVIEW', 'SYSTEM', `Event escalated: ${reason}`);
  }

  calculateRiskScore(): number {
    let score = 0;

    // Base score from severity
    switch (this.severity) {
      case SecurityLevel.CRITICAL:
        score += 0.8;
        break;
      case SecurityLevel.HIGH:
        score += 0.6;
        break;
      case SecurityLevel.MEDIUM:
        score += 0.4;
        break;
      case SecurityLevel.LOW:
        score += 0.2;
        break;
    }

    // Add factors based on event type
    switch (this.eventType) {
      case SecurityEventType.ACCOUNT_TAKEOVER_ATTEMPT:
      case SecurityEventType.PAYMENT_FRAUD_ATTEMPT:
        score += 0.8;
        break;
      case SecurityEventType.PRIVILEGE_ESCALATION:
      case SecurityEventType.UNAUTHORIZED_ACCESS_ATTEMPT:
        score += 0.6;
        break;
      case SecurityEventType.MULTIPLE_FAILED_LOGINS:
      case SecurityEventType.UNUSUAL_LOCATION:
        score += 0.4;
        break;
      case SecurityEventType.SUSPICIOUS_LOGIN:
        score += 0.3;
        break;
      default:
        score += 0.2;
    }

    // Additional risk factors
    if (this.location?.isVpn) score += 0.2;
    if (this.location?.isTor) score += 0.4;
    if (this.riskFactors.length > 3) score += 0.2;

    return Math.min(1.0, score);
  }

  // Static helper methods
  static createSuspiciousLogin(
    userId: string,
    sessionId: string,
    ipAddress: string,
    riskFactors: string[],
    userAgent?: string,
    location?: GeoLocation
  ): SecurityAuditEvent {
    const event = new SecurityAuditEvent();
    event.eventType = SecurityEventType.SUSPICIOUS_LOGIN;
    event.severity = SecurityLevel.MEDIUM;
    event.threatLevel = 'MEDIUM';
    event.userId = userId;
    event.sessionId = sessionId;
    event.ipAddress = ipAddress;
    if (userAgent !== undefined) event.userAgent = userAgent;
    if (location !== undefined) event.location = location;
    event.riskFactors = riskFactors;
    event.detectionMethod = 'AUTOMATED';
    event.detectionSource = 'Login Monitor';
    event.mitigationActions = ['Monitor session', 'Require additional verification'];
    return event;
  }

  static createFailedLoginAttempts(
    userId: string,
    ipAddress: string,
    attemptCount: number,
    userAgent?: string
  ): SecurityAuditEvent {
    const event = new SecurityAuditEvent();
    event.eventType = SecurityEventType.MULTIPLE_FAILED_LOGINS;
    event.severity = attemptCount >= 5 ? SecurityLevel.HIGH : SecurityLevel.MEDIUM;
    event.threatLevel = attemptCount >= 5 ? 'HIGH' : 'MEDIUM';
    event.userId = userId;
    event.ipAddress = ipAddress;
    if (userAgent !== undefined) event.userAgent = userAgent;
    event.riskFactors = [`${attemptCount} failed attempts`, 'Potential brute force attack'];
    event.detectionMethod = 'AUTOMATED';
    event.detectionSource = 'Authentication Monitor';
    event.mitigationActions = ['Account lockout', 'IP monitoring'];
    return event;
  }

  static createUnusualLocation(
    userId: string,
    sessionId: string,
    ipAddress: string,
    location: GeoLocation,
    userAgent?: string
  ): SecurityAuditEvent {
    const event = new SecurityAuditEvent();
    event.eventType = SecurityEventType.UNUSUAL_LOCATION;
    event.severity = SecurityLevel.MEDIUM;
    event.threatLevel = 'MEDIUM';
    event.userId = userId;
    event.sessionId = sessionId;
    event.ipAddress = ipAddress;
    if (userAgent !== undefined) event.userAgent = userAgent;
    event.location = location;
    event.riskFactors = ['Login from unusual geographic location'];
    event.detectionMethod = 'AUTOMATED';
    event.detectionSource = 'Geolocation Monitor';
    event.mitigationActions = ['Email notification', 'Session monitoring'];
    return event;
  }

  static createDataExportAlert(
    userId: string,
    exportSize: number,
    recordCount: number
  ): SecurityAuditEvent {
    const event = new SecurityAuditEvent();
    event.eventType = SecurityEventType.DATA_EXPORT_LARGE;
    event.severity = exportSize > 100 * 1024 * 1024 ? SecurityLevel.HIGH : SecurityLevel.MEDIUM; // 100MB threshold
    event.threatLevel = exportSize > 100 * 1024 * 1024 ? 'HIGH' : 'MEDIUM';
    event.userId = userId;
    event.riskFactors = [`Large data export: ${exportSize} bytes`, `${recordCount} records`];
    event.detectionMethod = 'AUTOMATED';
    event.detectionSource = 'Data Export Monitor';
    event.mitigationActions = ['Log export details', 'Monitor for data leakage'];
    return event;
  }

  static createRateLimitExceeded(
    userId: string,
    ipAddress: string,
    endpoint: string,
    requestCount: number
  ): SecurityAuditEvent {
    const event = new SecurityAuditEvent();
    event.eventType = SecurityEventType.API_RATE_LIMIT_EXCEEDED;
    event.severity = SecurityLevel.MEDIUM;
    event.threatLevel = 'MEDIUM';
    event.userId = userId;
    event.ipAddress = ipAddress;
    event.riskFactors = [`Rate limit exceeded on ${endpoint}`, `${requestCount} requests`];
    event.detectionMethod = 'AUTOMATED';
    event.detectionSource = 'Rate Limiter';
    event.mitigationActions = ['Temporary IP block', 'Monitor request patterns'];
    return event;
  }
}
