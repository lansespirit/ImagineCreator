import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  BeforeInsert,
} from 'typeorm';
import * as crypto from 'crypto';

// Import enums and types from shared package
import { 
  SessionStatus,
  SecurityLevel,
  DeviceInfo,
  SessionLocation,
  SecurityFlag,
  SessionLimits,
} from '@imagine-creator/shared';

import { User } from './user.entity';

@Entity('user_sessions')
@Index(['userId', 'status'])
@Index(['tokenHash'], { unique: true })
@Index(['expiresAt', 'status'])
@Index(['ipAddress', 'createdAt'])
export class UserSession {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  @Index()
  userId!: string;

  @Column({ name: 'token_hash', unique: true })
  tokenHash!: string;

  @Column({
    type: 'enum',
    enum: SessionStatus,
    default: SessionStatus.ACTIVE,
  })
  status!: SessionStatus;

  // Device and location tracking
  @Column({ name: 'device_id', nullable: true })
  deviceId?: string;

  @Column({ name: 'device_info', type: 'jsonb' })
  deviceInfo!: DeviceInfo;

  @Column({ name: 'user_agent', nullable: true })
  userAgent?: string;

  @Column({ name: 'ip_address' })
  @Index()
  ipAddress!: string;

  @Column({ name: 'location', type: 'jsonb', nullable: true })
  location?: SessionLocation;

  // Session lifecycle
  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @Column({ name: 'last_activity_at', type: 'timestamp' })
  @Index()
  lastActivityAt!: Date;

  @Column({ name: 'expires_at', type: 'timestamp' })
  @Index()
  expiresAt!: Date;

  @Column({ name: 'terminated_at', type: 'timestamp', nullable: true })
  terminatedAt?: Date;

  // Security metadata
  @Column({ name: 'security_flags', type: 'jsonb', default: '[]' })
  securityFlags!: SecurityFlag[];

  @Column({ name: 'risk_score', type: 'decimal', precision: 3, scale: 2, default: 0 })
  riskScore!: number;

  // Session data
  @Column({ type: 'jsonb', default: '{}' })
  metadata!: Record<string, any>;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @BeforeInsert()
  setDefaults(): void {
    if (!this.lastActivityAt) {
      this.lastActivityAt = new Date();
    }

    if (!this.expiresAt) {
      // Default 24 hour session
      this.expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    }

    if (!this.deviceInfo) {
      this.deviceInfo = this.parseDeviceInfo();
    }

    if (!this.tokenHash && this.metadata?.token) {
      this.tokenHash = this.hashToken(this.metadata.token);
    }
  }

  // Business logic methods
  get isActive(): boolean {
    return this.status === SessionStatus.ACTIVE && !this.isExpired;
  }

  get isExpired(): boolean {
    return new Date() > this.expiresAt;
  }

  get isSuspicious(): boolean {
    return this.status === SessionStatus.SUSPICIOUS || this.riskScore >= 0.7;
  }

  get isTerminated(): boolean {
    return this.status === SessionStatus.TERMINATED || !!this.terminatedAt;
  }

  get timeRemaining(): number {
    return Math.max(0, this.expiresAt.getTime() - Date.now());
  }

  get minutesRemaining(): number {
    return Math.floor(this.timeRemaining / (1000 * 60));
  }

  get sessionDuration(): number {
    const endTime = this.terminatedAt || new Date();
    return endTime.getTime() - this.createdAt.getTime();
  }

  get sessionDurationMinutes(): number {
    return Math.floor(this.sessionDuration / (1000 * 60));
  }

  get timeSinceLastActivity(): number {
    return Date.now() - this.lastActivityAt.getTime();
  }

  get minutesSinceLastActivity(): number {
    return Math.floor(this.timeSinceLastActivity / (1000 * 60));
  }

  updateActivity(): void {
    this.lastActivityAt = new Date();
  }

  extendSession(additionalMinutes: number = 30): void {
    const now = new Date();
    const newExpiry = new Date(Math.max(now.getTime(), this.expiresAt.getTime()) + additionalMinutes * 60 * 1000);
    this.expiresAt = newExpiry;
    this.updateActivity();
  }

  terminate(reason?: string): void {
    this.status = SessionStatus.TERMINATED;
    this.terminatedAt = new Date();
    if (reason) {
      this.metadata = { ...this.metadata, terminationReason: reason };
    }
  }

  markAsSuspicious(reason: string, severity: SecurityLevel = SecurityLevel.MEDIUM): void {
    this.status = SessionStatus.SUSPICIOUS;
    this.addSecurityFlag('SUSPICIOUS_ACTIVITY_DETECTED', severity, reason);
  }

  addSecurityFlag(type: SecurityFlag['type'], severity: SecurityLevel, description: string): void {
    const flag: SecurityFlag = {
      type,
      severity,
      timestamp: new Date(),
      description,
      autoResolved: false,
    };

    this.securityFlags = [...this.securityFlags, flag];
    this.updateRiskScore();
  }

  updateRiskScore(): void {
    let score = 0;

    // Base risk factors
    if (this.isNewDevice()) score += 0.2;
    if (this.isNewLocation()) score += 0.3;
    if (this.isVpnDetected()) score += 0.4;
    if (this.isTorDetected()) score += 0.6;

    // Security flags influence
    this.securityFlags.forEach(flag => {
      switch (flag.severity) {
        case SecurityLevel.LOW:
          score += 0.1;
          break;
        case SecurityLevel.MEDIUM:
          score += 0.2;
          break;
        case SecurityLevel.HIGH:
          score += 0.4;
          break;
        case SecurityLevel.CRITICAL:
          score += 0.6;
          break;
      }
    });

    this.riskScore = Math.min(1.0, score);
  }

  isNewDevice(): boolean {
    return this.securityFlags.some(flag => flag.type === 'NEW_DEVICE');
  }

  isNewLocation(): boolean {
    return this.securityFlags.some(flag => flag.type === 'SUSPICIOUS_LOCATION');
  }

  isVpnDetected(): boolean {
    return !!this.location?.isVpn;
  }

  isTorDetected(): boolean {
    return !!this.location?.isTor;
  }

  shouldAutoTerminate(limits: SessionLimits): boolean {
    // Check inactivity timeout
    if (this.minutesSinceLastActivity >= limits.sessionTimeoutMinutes) {
      return true;
    }

    // Check if expired
    if (this.isExpired) {
      return true;
    }

    // Check if suspicious and auto-termination is enabled
    if (this.isSuspicious && this.riskScore >= 0.8) {
      return true;
    }

    return false;
  }

  checkConcurrentSessions(activeSessions: UserSession[], limits: SessionLimits): boolean {
    return activeSessions.filter(s => s.isActive).length <= limits.maxConcurrentSessions;
  }

  private parseDeviceInfo(): DeviceInfo {
    const userAgent = this.userAgent || '';
    
    // Basic user agent parsing (in production, use a proper library like ua-parser-js)
    const deviceInfo: DeviceInfo = {
      type: this.detectDeviceType(userAgent),
      os: this.detectOS(userAgent),
      browser: this.detectBrowser(userAgent),
      fingerprint: this.generateDeviceFingerprint(),
    };

    return deviceInfo;
  }

  private detectDeviceType(userAgent: string): DeviceInfo['type'] {
    if (/mobile|android|iphone|ipad/i.test(userAgent)) {
      return /ipad|tablet/i.test(userAgent) ? 'TABLET' : 'MOBILE';
    }
    return 'DESKTOP';
  }

  private detectOS(userAgent: string): string {
    if (/windows/i.test(userAgent)) return 'Windows';
    if (/macintosh|mac os/i.test(userAgent)) return 'macOS';
    if (/linux/i.test(userAgent)) return 'Linux';
    if (/android/i.test(userAgent)) return 'Android';
    if (/iphone|ipad|ipod/i.test(userAgent)) return 'iOS';
    return 'Unknown';
  }

  private detectBrowser(userAgent: string): string {
    if (/chrome/i.test(userAgent)) return 'Chrome';
    if (/firefox/i.test(userAgent)) return 'Firefox';
    if (/safari/i.test(userAgent) && !/chrome/i.test(userAgent)) return 'Safari';
    if (/edge/i.test(userAgent)) return 'Edge';
    if (/opera/i.test(userAgent)) return 'Opera';
    return 'Unknown';
  }

  private generateDeviceFingerprint(): string {
    // Generate a fingerprint based on available data
    const data = [
      this.userAgent,
      this.ipAddress,
      this.deviceInfo?.os,
      this.deviceInfo?.browser,
    ].filter(Boolean).join('|');

    return crypto.createHash('sha256').update(data).digest('hex').substring(0, 16);
  }

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  // Static helper methods
  static fromTokenHash(tokenHash: string): Partial<UserSession> {
    return { tokenHash };
  }

  static createSessionLimits(tier: string): SessionLimits {
    // Default session limits based on tier
    const baseLimits: SessionLimits = {
      maxConcurrentSessions: 3,
      sessionTimeoutMinutes: 60,
      restrictToKnownDevices: false,
    };

    switch (tier.toLowerCase()) {
      case 'enterprise':
        return {
          ...baseLimits,
          maxConcurrentSessions: 10,
          sessionTimeoutMinutes: 480, // 8 hours
        };
      case 'business':
        return {
          ...baseLimits,
          maxConcurrentSessions: 5,
          sessionTimeoutMinutes: 240, // 4 hours
        };
      case 'professional':
        return {
          ...baseLimits,
          maxConcurrentSessions: 3,
          sessionTimeoutMinutes: 120, // 2 hours
        };
      default:
        return baseLimits;
    }
  }
}
