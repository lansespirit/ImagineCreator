import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  Index,
  BeforeInsert,
} from 'typeorm';

// Import enums and types from shared package
import {
  AuditAction,
  AuditResourceType,
  SecurityLevel,
  GeoLocation,
  ComplianceFlag,
} from '../../../common';


@Entity('audit_logs')
@Index(['userId', 'timestamp'])
@Index(['action', 'resourceType'])
@Index(['timestamp'])
@Index(['securityLevel', 'timestamp'])
@Index(['userId'])
@Index(['ipAddress'])
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  // References user-service entities by ID only (NO foreign key constraints for microservice independence)
  @Column({ name: 'user_id', type: 'uuid', nullable: true })
  userId?: string;

  // References user-service session by ID only (NO foreign key constraints for microservice independence)
  @Column({ name: 'session_id', type: 'uuid', nullable: true })
  sessionId?: string;

  // GDPR Compliance: Preserve audit trail without PII after user deletion
  @Column({ name: 'user_id_hash', nullable: true })
  userIdHash?: string;

  @Column({
    type: 'enum',
    enum: AuditAction,
  })
  action!: AuditAction;

  @Column({
    name: 'resource_type',
    type: 'enum',
    enum: AuditResourceType,
  })
  resourceType!: AuditResourceType;

  @Column({ name: 'resource_id', nullable: true })
  resourceId?: string;

  // Data change tracking
  @Column({ name: 'old_values', type: 'jsonb', nullable: true })
  oldValues?: Record<string, any>;

  @Column({ name: 'new_values', type: 'jsonb', nullable: true })
  newValues?: Record<string, any>;

  // Context information
  @Column({ name: 'ip_address', nullable: true })
  ipAddress?: string;

  @Column({ name: 'user_agent', nullable: true })
  userAgent?: string;

  @Column({ name: 'location', type: 'jsonb', nullable: true })
  location?: GeoLocation;

  // Security context
  @Column({
    name: 'security_level',
    type: 'enum',
    enum: SecurityLevel,
    default: SecurityLevel.LOW,
  })
  securityLevel!: SecurityLevel;

  @Column({ name: 'risk_score', type: 'decimal', precision: 3, scale: 2, nullable: true })
  riskScore?: number;

  // Metadata
  @Column({ type: 'jsonb', nullable: true })
  metadata?: Record<string, any>;

  @CreateDateColumn({ name: 'timestamp' })
  timestamp!: Date;

  // Compliance tracking
  @Column({ name: 'compliance_flags', type: 'jsonb', nullable: true })
  complianceFlags?: ComplianceFlag[];

  @Column({ name: 'retention_date', type: 'timestamp', nullable: true })
  retentionDate?: Date;

  // NOTE: NO TypeORM relationships to maintain microservice independence
  // - userId references User.id from user-service (no FK constraint)
  // - sessionId references UserSession.id from user-service (no FK constraint)
  // Services communicate via Kafka events, not database joins

  @BeforeInsert()
  setDefaults(): void {
    if (!this.timestamp) {
      this.timestamp = new Date();
    }

    if (!this.retentionDate) {
      // Default retention period based on security level
      const retentionDays = this.getRetentionPeriod();
      this.retentionDate = new Date(Date.now() + retentionDays * 24 * 60 * 60 * 1000);
    }

    if (!this.securityLevel) {
      this.securityLevel = this.calculateSecurityLevel();
    }
  }

  // Business logic methods
  get isHighRisk(): boolean {
    return (
      this.securityLevel === SecurityLevel.HIGH ||
      this.securityLevel === SecurityLevel.CRITICAL ||
      (this.riskScore !== undefined && this.riskScore !== null && this.riskScore >= 0.7)
    );
  }

  get isExpired(): boolean {
    return !!this.retentionDate && new Date() > this.retentionDate;
  }

  get hasComplianceFlags(): boolean {
    return !!this.complianceFlags && this.complianceFlags.length > 0;
  }

  get hasGDPRData(): boolean {
    return this.complianceFlags?.some(flag => flag.regulation === 'GDPR') || false;
  }

  get hasCCPAData(): boolean {
    return this.complianceFlags?.some(flag => flag.regulation === 'CCPA') || false;
  }

  addComplianceFlag(flag: ComplianceFlag): void {
    this.complianceFlags = [...(this.complianceFlags || []), flag];
  }

  extendRetention(additionalDays: number): void {
    if (this.retentionDate) {
      this.retentionDate = new Date(
        this.retentionDate.getTime() + additionalDays * 24 * 60 * 60 * 1000
      );
    }
  }

  markForImmediateRetention(): void {
    this.retentionDate = new Date();
  }

  getDataChangeSummary(): string {
    if (!this.oldValues || !this.newValues) {
      return 'No data changes recorded';
    }

    const changes: string[] = [];
    const allKeys = new Set([...Object.keys(this.oldValues), ...Object.keys(this.newValues)]);

    for (const key of allKeys) {
      const oldValue = this.oldValues[key];
      const newValue = this.newValues[key];

      if (oldValue !== newValue) {
        if (oldValue === undefined) {
          changes.push(`Added ${key}: ${newValue}`);
        } else if (newValue === undefined) {
          changes.push(`Removed ${key}`);
        } else {
          changes.push(`Changed ${key}: ${oldValue} → ${newValue}`);
        }
      }
    }

    return changes.length > 0 ? changes.join('; ') : 'No significant changes';
  }

  private calculateSecurityLevel(): SecurityLevel {
    // Calculate security level based on action and context
    if (
      this.action === AuditAction.DATA_DELETED ||
      this.action === AuditAction.USER_DELETED ||
      this.action === AuditAction.TEMPLATE_DELETED ||
      this.action === AuditAction.PERMISSIONS_GRANTED ||
      this.action === AuditAction.PERMISSIONS_REVOKED ||
      this.resourceType === AuditResourceType.SYSTEM_CONFIG ||
      this.resourceType === AuditResourceType.SECURITY_EVENT
    ) {
      return SecurityLevel.HIGH;
    }

    if (
      this.action === AuditAction.USER_LOGIN ||
      this.action === AuditAction.DATA_EXPORTED ||
      this.action === AuditAction.DATA_READ
    ) {
      return SecurityLevel.MEDIUM;
    }

    return SecurityLevel.LOW;
  }

  private getRetentionPeriod(): number {
    // Retention period in days based on security level and compliance requirements
    switch (this.securityLevel) {
      case SecurityLevel.CRITICAL:
        return 2557; // 7 years
      case SecurityLevel.HIGH:
        return 1826; // 5 years
      case SecurityLevel.MEDIUM:
        return 1095; // 3 years
      default:
        return 365; // 1 year
    }
  }

  // Static helper methods
  static createForAction(
    action: AuditAction,
    resourceType: AuditResourceType,
    userId?: string,
    sessionId?: string,
    resourceId?: string
  ): AuditLog {
    const log = new AuditLog();
    log.action = action;
    log.resourceType = resourceType;
    if (userId !== undefined) log.userId = userId;
    if (sessionId !== undefined) log.sessionId = sessionId;
    if (resourceId !== undefined) log.resourceId = resourceId;
    return log;
  }

  static createForDataChange(
    action: AuditAction,
    resourceType: AuditResourceType,
    resourceId: string,
    oldValues: Record<string, any>,
    newValues: Record<string, any>,
    userId?: string,
    sessionId?: string
  ): AuditLog {
    const log = this.createForAction(action, resourceType, userId, sessionId, resourceId);
    log.oldValues = oldValues;
    log.newValues = newValues;
    return log;
  }

  static createForLogin(
    userId: string,
    sessionId: string,
    ipAddress: string,
    userAgent?: string,
    location?: GeoLocation
  ): AuditLog {
    const log = this.createForAction(
      AuditAction.USER_LOGIN,
      AuditResourceType.USER_SESSION,
      userId,
      sessionId
    );
    log.ipAddress = ipAddress;
    if (userAgent !== undefined) log.userAgent = userAgent;
    if (location !== undefined) log.location = location;
    return log;
  }

  static createForLogout(userId: string, sessionId: string): AuditLog {
    return this.createForAction(
      AuditAction.USER_LOGOUT,
      AuditResourceType.USER_SESSION,
      userId,
      sessionId
    );
  }

  static createForPayment(
    userId: string,
    paymentId: string,
    amount: number,
    currency: string
  ): AuditLog {
    const log = this.createForAction(
      AuditAction.PAYMENT_PROCESSED,
      AuditResourceType.PAYMENT,
      userId
    );
    log.resourceId = paymentId;
    log.metadata = { amount, currency };
    log.securityLevel = SecurityLevel.HIGH; // Financial transactions are high security
    return log;
  }

  static createForDataExport(
    userId: string,
    exportType: string,
    recordCount: number,
    fileSize: number
  ): AuditLog {
    const log = this.createForAction(AuditAction.DATA_EXPORTED, AuditResourceType.USER, userId);
    log.metadata = { exportType, recordCount, fileSize };
    log.securityLevel = SecurityLevel.MEDIUM;

    // Add GDPR compliance flag for data exports
    log.addComplianceFlag({
      regulation: 'GDPR',
      category: 'PERSONAL_DATA',
      severity: 'MEDIUM',
      description: `User data export: ${exportType}`,
    });

    return log;
  }
}
