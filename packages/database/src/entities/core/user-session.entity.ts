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
import {
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsIP,
  IsString,
  IsNumber,
  Min,
  Max,
  IsArray,
  Length,
} from 'class-validator';
import * as crypto from 'crypto';

// Import enums and types from shared package
import { SessionStatus, SecurityLevel } from '@imagine-creator/shared/src/enums';

import {
  DeviceInfo,
  SessionLocation,
  SecurityFlag,
  SessionLimits,
} from '@imagine-creator/shared/src/types/security';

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
  @IsNotEmpty({ message: 'User ID is required' })
  userId!: string;

  @Column({ name: 'token_hash', type: 'varchar', unique: true })
  @IsNotEmpty({ message: 'Token hash is required' })
  @Length(64, 64, { message: 'Token hash must be exactly 64 characters' })
  tokenHash!: string;

  @Column({
    type: 'enum',
    enum: SessionStatus,
    default: SessionStatus.ACTIVE,
  })
  @IsEnum(SessionStatus, { message: 'Invalid session status' })
  status!: SessionStatus;

  // Device and location tracking
  @Column({ name: 'device_id', type: 'varchar', nullable: true })
  @IsOptional()
  @IsString({ message: 'Device ID must be a string' })
  deviceId?: string;

  @Column({ name: 'device_info', type: 'jsonb' })
  @IsNotEmpty({ message: 'Device info is required' })
  deviceInfo!: DeviceInfo;

  @Column({ name: 'user_agent', type: 'varchar', nullable: true })
  @IsOptional()
  @Length(0, 512, { message: 'User agent must not exceed 512 characters' })
  userAgent?: string;

  @Column({ name: 'ip_address', type: 'varchar' })
  @Index()
  @IsIP(undefined, { message: 'IP address must be valid' })
  @IsNotEmpty({ message: 'IP address is required' })
  ipAddress!: string;

  @Column({ name: 'location', type: 'jsonb', nullable: true })
  @IsOptional()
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
  @IsArray({ message: 'Security flags must be an array' })
  securityFlags!: SecurityFlag[];

  @Column({ name: 'risk_score', type: 'decimal', precision: 3, scale: 2, default: 0 })
  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: 'Risk score must be a number with max 2 decimal places' }
  )
  @Min(0, { message: 'Risk score cannot be negative' })
  @Max(1, { message: 'Risk score cannot exceed 1.0' })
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
    const newExpiry = new Date(
      Math.max(now.getTime(), this.expiresAt.getTime()) + additionalMinutes * 60 * 1000
    );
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
    this.addSecurityFlag('SUSPICIOUS_ACTIVITY', severity, reason);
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
    return this.securityFlags.some(flag => flag.type === 'UNUSUAL_LOCATION');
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
      deviceId: this.deviceId || this.generateDeviceFingerprint(),
      deviceType: this.detectDeviceType(userAgent),
      type: this.detectDeviceType(userAgent), // For backward compatibility
      os: this.detectOS(userAgent),
      browser: this.detectBrowser(userAgent),
      userAgent: userAgent,
    };

    return deviceInfo;
  }

  private detectDeviceType(userAgent: string): DeviceInfo['type'] {
    if (/mobile|android|iphone|ipad/i.test(userAgent)) {
      return /ipad|tablet/i.test(userAgent) ? 'tablet' : 'mobile';
    }
    return 'desktop';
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
    const data = [this.userAgent, this.ipAddress, this.deviceInfo?.os, this.deviceInfo?.browser]
      .filter(Boolean)
      .join('|');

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
      maxSessionDuration: 60, // in minutes
      sessionTimeoutMinutes: 60,
      idleTimeout: 30, // in minutes
      rememberMeDuration: 30, // in days
      requireTwoFactorForNewDevice: false,
      allowMultipleDeviceTypes: true,
    };

    switch (tier.toLowerCase()) {
      case 'enterprise':
        return {
          ...baseLimits,
          maxConcurrentSessions: 10,
          maxSessionDuration: 480, // 8 hours
          sessionTimeoutMinutes: 480,
          idleTimeout: 120, // 2 hours
          requireTwoFactorForNewDevice: true,
        };
      case 'business':
        return {
          ...baseLimits,
          maxConcurrentSessions: 5,
          maxSessionDuration: 240, // 4 hours
          sessionTimeoutMinutes: 240,
          idleTimeout: 60, // 1 hour
        };
      case 'professional':
        return {
          ...baseLimits,
          maxConcurrentSessions: 3,
          maxSessionDuration: 120, // 2 hours
          sessionTimeoutMinutes: 120,
          idleTimeout: 45, // 45 minutes
        };
      default:
        return baseLimits;
    }
  }
}
