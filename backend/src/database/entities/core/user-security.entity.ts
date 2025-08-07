/**
 * @fileoverview User Security Entity - Normalized Design
 *
 * Handles login tracking, session security, and account locking mechanisms.
 * Separated from core User entity following database normalization principles.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { IsNotEmpty, IsOptional, IsIP, IsNumber, Min, Max, Length } from 'class-validator';
import { User } from './user.entity';

@Entity('user_security')
@Index(['userId'], { unique: true })
@Index(['lastLoginAt'])
@Index(['lockedUntil'])
export class UserSecurity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid', unique: true })
  @IsNotEmpty({ message: 'User ID is required' })
  userId!: string;

  // Login tracking
  @Column({ name: 'last_login_at', type: 'timestamp', nullable: true })
  @IsOptional()
  lastLoginAt?: Date;

  @Column({ name: 'last_login_ip', nullable: true })
  @IsOptional()
  @IsIP(undefined, { message: 'Last login IP must be a valid IP address' })
  lastLoginIp?: string;

  @Column({ name: 'failed_login_attempts', default: 0 })
  @IsNumber({}, { message: 'Failed login attempts must be a number' })
  @Min(0, { message: 'Failed login attempts cannot be negative' })
  @Max(100, { message: 'Failed login attempts cannot exceed 100' })
  failedLoginAttempts!: number;

  @Column({ name: 'last_failed_login_at', type: 'timestamp', nullable: true })
  @IsOptional()
  lastFailedLoginAt?: Date;

  // Account locking
  @Column({ name: 'locked_until', type: 'timestamp', nullable: true })
  @IsOptional()
  lockedUntil?: Date;

  @Column({ name: 'lock_reason', nullable: true })
  @IsOptional()
  @Length(1, 255, { message: 'Lock reason must be between 1 and 255 characters' })
  lockReason?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationship
  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  // Business logic methods
  get isLocked(): boolean {
    return !!this.lockedUntil && new Date() < this.lockedUntil;
  }

  recordSuccessfulLogin(ipAddress?: string): void {
    this.lastLoginAt = new Date();
    if (ipAddress !== undefined) this.lastLoginIp = ipAddress;
    this.failedLoginAttempts = 0;
    delete this.lastFailedLoginAt;
  }

  recordFailedLogin(): void {
    this.failedLoginAttempts += 1;
    this.lastFailedLoginAt = new Date();

    // Lock account after 5 failed attempts
    if (this.failedLoginAttempts >= 5) {
      this.lockAccount('Too many failed login attempts');
    }
  }

  lockAccount(reason: string, durationMinutes: number = 30): void {
    this.lockedUntil = new Date(Date.now() + durationMinutes * 60 * 1000);
    this.lockReason = reason;
  }

  unlockAccount(): void {
    delete this.lockedUntil;
    delete this.lockReason;
    this.failedLoginAttempts = 0;
  }

  canAttemptLogin(): boolean {
    return !this.isLocked;
  }

  getRemainingLockTime(): number {
    if (!this.isLocked) return 0;
    return Math.max(0, this.lockedUntil!.getTime() - Date.now());
  }
}
