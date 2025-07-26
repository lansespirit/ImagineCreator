/**
 * @fileoverview User Compliance Entity - Normalized Design
 *
 * Handles GDPR compliance, email verification, and legal consent tracking.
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
import { IsNotEmpty, IsBoolean, IsOptional, IsEmail, IsPhoneNumber } from 'class-validator';
import { User } from './user.entity';

@Entity('user_compliance')
@Index(['userId'], { unique: true })
@Index(['emailVerified'])
@Index(['dataProcessingConsent'])
export class UserCompliance {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid', unique: true })
  @IsNotEmpty({ message: 'User ID is required' })
  userId!: string;

  // Email verification
  @Column({ name: 'email_verified', default: false })
  @IsBoolean({ message: 'Email verified must be a boolean value' })
  emailVerified!: boolean;

  @Column({ name: 'email_verified_at', type: 'timestamp', nullable: true })
  @IsOptional()
  emailVerifiedAt?: Date;

  // GDPR and privacy compliance
  @Column({ name: 'data_processing_consent', default: false })
  @IsBoolean({ message: 'Data processing consent must be a boolean value' })
  dataProcessingConsent!: boolean;

  @Column({ name: 'marketing_consent', default: false })
  @IsBoolean({ message: 'Marketing consent must be a boolean value' })
  marketingConsent!: boolean;

  @Column({ name: 'terms_accepted_at', type: 'timestamp', nullable: true })
  @IsOptional()
  termsAcceptedAt?: Date;

  @Column({ name: 'privacy_policy_accepted_at', type: 'timestamp', nullable: true })
  @IsOptional()
  privacyPolicyAcceptedAt?: Date;

  // Recovery options
  @Column({ name: 'recovery_email', nullable: true })
  @IsOptional()
  @IsEmail({}, { message: 'Recovery email must be a valid email address' })
  recoveryEmail?: string;

  @Column({ name: 'recovery_phone', nullable: true })
  @IsOptional()
  @IsPhoneNumber(undefined, { message: 'Recovery phone must be a valid phone number' })
  recoveryPhone?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationship
  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  // Business logic methods
  get requiresEmailVerification(): boolean {
    return !this.emailVerified;
  }

  get hasRequiredConsents(): boolean {
    return this.dataProcessingConsent && !!this.termsAcceptedAt && !!this.privacyPolicyAcceptedAt;
  }

  markEmailAsVerified(): void {
    this.emailVerified = true;
    this.emailVerifiedAt = new Date();
  }

  acceptTermsAndPrivacy(): void {
    const now = new Date();
    this.termsAcceptedAt = now;
    this.privacyPolicyAcceptedAt = now;
    this.dataProcessingConsent = true;
  }

  grantMarketingConsent(): void {
    this.marketingConsent = true;
  }

  revokeMarketingConsent(): void {
    this.marketingConsent = false;
  }

  updateRecoveryEmail(email: string): void {
    this.recoveryEmail = email;
  }

  updateRecoveryPhone(phone: string): void {
    this.recoveryPhone = phone;
  }

  // GDPR compliance methods
  canProcessData(): boolean {
    return this.dataProcessingConsent;
  }

  canSendMarketingEmails(): boolean {
    return this.marketingConsent;
  }

  getComplianceStatus(): {
    emailVerified: boolean;
    termsAccepted: boolean;
    privacyPolicyAccepted: boolean;
    dataProcessingConsent: boolean;
    marketingConsent: boolean;
  } {
    return {
      emailVerified: this.emailVerified,
      termsAccepted: !!this.termsAcceptedAt,
      privacyPolicyAccepted: !!this.privacyPolicyAcceptedAt,
      dataProcessingConsent: this.dataProcessingConsent,
      marketingConsent: this.marketingConsent,
    };
  }
}
