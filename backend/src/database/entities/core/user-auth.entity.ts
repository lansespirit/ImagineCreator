/**
 * @fileoverview User Authentication Entity - Normalized Design
 *
 * Handles password management, two-factor authentication, and authentication-related security.
 * Separated from core User entity following database normalization principles.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  BeforeInsert,
  BeforeUpdate,
  Index,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import {
  IsNotEmpty,
  IsBoolean,
  IsOptional,
  Length,
  IsArray,
} from 'class-validator';
import * as bcrypt from 'bcrypt';
import { User } from './user.entity';

@Entity('user_auth')
@Index(['userId'], { unique: true })
export class UserAuth {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid', unique: true })
  @IsNotEmpty({ message: 'User ID is required' })
  userId!: string;

  @Column({ name: 'password_hash', type: 'varchar' })
  @IsNotEmpty({ message: 'Password hash is required' })
  @Length(8, 128, { message: 'Password must be between 8 and 128 characters' })
  passwordHash!: string;

  @Column({ name: 'password_last_changed', type: 'timestamp', nullable: true })
  @IsOptional()
  passwordLastChanged?: Date;

  @Column({ name: 'password_expires_at', type: 'timestamp', nullable: true })
  @IsOptional()
  passwordExpiresAt?: Date;

  // Two-factor authentication
  @Column({ name: 'two_factor_enabled', type: 'boolean', default: false })
  @IsBoolean({ message: 'Two-factor enabled must be a boolean value' })
  twoFactorEnabled!: boolean;

  @Column({ name: 'two_factor_secret', type: 'varchar', nullable: true })
  @IsOptional()
  @Length(16, 64, { message: 'Two-factor secret must be between 16 and 64 characters' })
  twoFactorSecret?: string;

  @Column({ name: 'backup_codes', type: 'text', array: true, nullable: true })
  @IsOptional()
  @IsArray({ message: 'Backup codes must be an array' })
  backupCodes?: string[];

  @Column({ name: 'last_two_factor_used', type: 'timestamp', nullable: true })
  @IsOptional()
  lastTwoFactorUsed?: Date;

  // Security settings
  @Column({ name: 'max_failed_attempts', type: 'int', default: 5 })
  maxFailedAttempts!: number;

  @Column({ name: 'lockout_duration', type: 'int', default: 900 }) // 15 minutes in seconds
  lockoutDuration!: number;

  @Column({ name: 'password_policy', type: 'jsonb', nullable: true })
  passwordPolicy?: Record<string, any>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationship
  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword(): Promise<void> {
    if (this.passwordHash && !this.passwordHash.startsWith('$2b$')) {
      const saltRounds = 10;
      this.passwordHash = await bcrypt.hash(this.passwordHash, saltRounds);
      this.passwordLastChanged = new Date();
    }
  }

  // Business logic methods
  async validatePassword(plainPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, this.passwordHash);
  }

  async updatePassword(newPassword: string): Promise<void> {
    this.passwordHash = newPassword; // Will be hashed in @BeforeUpdate
    this.passwordLastChanged = new Date();
  }

  enableTwoFactor(secret: string, backupCodes: string[]): void {
    this.twoFactorEnabled = true;
    this.twoFactorSecret = secret;
    this.backupCodes = backupCodes;
  }

  disableTwoFactor(): void {
    this.twoFactorEnabled = false;
    delete this.twoFactorSecret;
    this.backupCodes = [];
    delete this.lastTwoFactorUsed;
  }

  recordTwoFactorUsage(): void {
    this.lastTwoFactorUsed = new Date();
  }

  isPasswordExpired(): boolean {
    return this.passwordExpiresAt ? new Date() > this.passwordExpiresAt : false;
  }

  // Static helper methods
  static generateBackupCodes(count: number = 8): string[] {
    const codes: string[] = [];
    for (let i = 0; i < count; i++) {
      const code = Math.random().toString(36).substring(2, 10).toUpperCase();
      codes.push(code);
    }
    return codes;
  }
}
