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
import {
  IsNotEmpty,
  IsEmail,
  IsEnum,
  IsOptional,
  IsNumber,
  Min,
  Max,
  Length,
  IsIP,
} from 'class-validator';
import * as crypto from 'crypto';

// Import enums and types from shared package
import { UserVerificationType as VerificationType } from '@imagine-creator/shared/src/enums';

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
  @IsNotEmpty({ message: 'User ID is required' })
  userId!: string;

  @Column({ type: 'varchar' })
  @IsEmail({}, { message: 'Email must be a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  email!: string;

  @Column({ unique: true, type: 'varchar' })
  @IsNotEmpty({ message: 'Token is required' })
  @Length(16, 128, { message: 'Token must be between 16 and 128 characters' })
  token!: string;

  @Column({
    type: 'enum',
    enum: VerificationType,
  })
  @IsEnum(VerificationType, { message: 'Invalid verification type' })
  type!: VerificationType;

  @Column({ name: 'expires_at', type: 'timestamp' })
  @IsNotEmpty({ message: 'Expiration date is required' })
  expiresAt!: Date;

  @Column({ name: 'verified_at', type: 'timestamp', nullable: true })
  @IsOptional()
  verifiedAt?: Date;

  @Column({ default: 0, type: 'integer' })
  @IsNumber({}, { message: 'Attempts must be a number' })
  @Min(0, { message: 'Attempts cannot be negative' })
  attempts!: number;

  @Column({ name: 'max_attempts', default: 3, type: 'integer' })
  @IsNumber({}, { message: 'Max attempts must be a number' })
  @Min(1, { message: 'Max attempts must be at least 1' })
  @Max(10, { message: 'Max attempts cannot exceed 10' })
  maxAttempts!: number;

  @Column({ name: 'ip_address', nullable: true, type: 'varchar' })
  @IsOptional()
  @IsIP(undefined, { message: 'IP address must be valid' })
  ipAddress?: string;

  @Column({ name: 'user_agent', nullable: true, type: 'varchar' })
  @IsOptional()
  @Length(0, 512, { message: 'User agent must not exceed 512 characters' })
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
