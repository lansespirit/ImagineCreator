import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  BeforeInsert,
} from 'typeorm';
import * as crypto from 'crypto';

// Import enums and types from shared package
import { 
  UserVerificationType as VerificationType,
} from '@imagine-creator/shared';

import { User } from './user.entity';

@Entity('email_verifications')
@Index(['userId', 'type'])
@Index(['token'], { unique: true })
@Index(['email', 'type'])
@Index(['userId'])
export class EmailVerification {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column()
  email!: string;

  @Column({ unique: true })
  token!: string;

  @Column({
    type: 'enum',
    enum: VerificationType,
  })
  type!: VerificationType;

  @Column({ name: 'expires_at', type: 'timestamp' })
  expiresAt!: Date;

  @Column({ name: 'verified_at', type: 'timestamp', nullable: true })
  verifiedAt?: Date;

  @Column({ default: 0 })
  attempts!: number;

  @Column({ name: 'max_attempts', default: 3 })
  maxAttempts!: number;

  @Column({ name: 'ip_address', nullable: true })
  ipAddress?: string;

  @Column({ name: 'user_agent', nullable: true })
  userAgent?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  // Relationships
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @BeforeInsert()
  generateToken(): void {
    if (!this.token) {
      this.token = this.generateSecureToken();
    }
    
    if (!this.expiresAt) {
      // Default expiration based on verification type
      const hoursToAdd = this.getExpirationHours();
      this.expiresAt = new Date(Date.now() + hoursToAdd * 60 * 60 * 1000);
    }
  }

  // Business logic methods
  get isExpired(): boolean {
    return new Date() > this.expiresAt;
  }

  get isVerified(): boolean {
    return !!this.verifiedAt;
  }

  get isMaxAttemptsReached(): boolean {
    return this.attempts >= this.maxAttempts;
  }

  get canAttemptVerification(): boolean {
    return !this.isExpired && !this.isVerified && !this.isMaxAttemptsReached;
  }

  get remainingAttempts(): number {
    return Math.max(0, this.maxAttempts - this.attempts);
  }

  get timeUntilExpiry(): number {
    return Math.max(0, this.expiresAt.getTime() - Date.now());
  }

  get minutesUntilExpiry(): number {
    return Math.floor(this.timeUntilExpiry / (1000 * 60));
  }

  incrementAttempts(): void {
    this.attempts += 1;
  }

  markAsVerified(): void {
    this.verifiedAt = new Date();
  }

  extendExpiration(hours: number = 24): void {
    this.expiresAt = new Date(Date.now() + hours * 60 * 60 * 1000);
  }

  private generateSecureToken(): string {
    // Generate a cryptographically secure random token
    const tokenLength = this.getTokenLength();
    return crypto.randomBytes(tokenLength).toString('hex');
  }

  private getTokenLength(): number {
    // Different token lengths based on verification type
    switch (this.type) {
      case VerificationType.EMAIL_VERIFICATION:
        return 32; // 64 character hex string
      case VerificationType.PASSWORD_RESET:
        return 32; // 64 character hex string
      case VerificationType.EMAIL_CHANGE:
        return 24; // 48 character hex string
      case VerificationType.TWO_FACTOR_SETUP:
        return 16; // 32 character hex string
      default:
        return 32;
    }
  }

  private getExpirationHours(): number {
    // Different expiration times based on verification type
    switch (this.type) {
      case VerificationType.EMAIL_VERIFICATION:
        return 24; // 24 hours
      case VerificationType.PASSWORD_RESET:
        return 1; // 1 hour
      case VerificationType.EMAIL_CHANGE:
        return 4; // 4 hours
      case VerificationType.TWO_FACTOR_SETUP:
        return 0.5; // 30 minutes
      default:
        return 24;
    }
  }

  // Static helper methods
  static generateVerificationToken(type: VerificationType): string {
    const instance = new EmailVerification();
    instance.type = type;
    return instance.generateSecureToken();
  }

  static getDefaultExpiration(type: VerificationType): Date {
    const instance = new EmailVerification();
    instance.type = type;
    const hours = instance.getExpirationHours();
    return new Date(Date.now() + hours * 60 * 60 * 1000);
  }
}