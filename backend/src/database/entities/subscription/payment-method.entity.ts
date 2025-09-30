import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';

// Import enums and types from shared package
import { PaymentProvider, PaymentMethodType, PaymentMethodDetails } from '../../../common';

import { User } from '../core/user.entity';

@Entity('payment_methods')
@Index(['userId', 'isDefault'])
@Index(['provider', 'providerPaymentMethodId'])
@Index(['userId'])
export class PaymentMethod {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({
    type: 'enum',
    enum: PaymentProvider,
  })
  provider!: PaymentProvider;

  @Column({ name: 'provider_payment_method_id' })
  providerPaymentMethodId!: string;

  @Column({
    type: 'enum',
    enum: PaymentMethodType,
  })
  type!: PaymentMethodType;

  // Store payment method details as JSON
  @Column({ type: 'jsonb' })
  details!: PaymentMethodDetails;

  @Column({ name: 'is_default', default: false })
  isDefault!: boolean;

  @Column({ name: 'is_active', default: true })
  isActive!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  // Business logic methods
  get displayName(): string {
    switch (this.type) {
      case PaymentMethodType.CREDIT_CARD:
      case PaymentMethodType.DEBIT_CARD:
        return `**** **** **** ${this.details.last4} (${this.details.brand})`;
      case PaymentMethodType.BANK_TRANSFER:
        return `${this.details.bankName} ****${this.details.accountLast4}`;
      case PaymentMethodType.DIGITAL_WALLET:
        return `Digital Wallet (${this.details.paypalEmail || 'Account'})`;
      case PaymentMethodType.CRYPTOCURRENCY:
        return 'Cryptocurrency Wallet';
      default:
        return 'Unknown Payment Method';
    }
  }

  get isCard(): boolean {
    return this.type === PaymentMethodType.CREDIT_CARD || this.type === PaymentMethodType.DEBIT_CARD;
  }

  get isExpired(): boolean {
    if (!this.isCard || !this.details.expiryMonth || !this.details.expiryYear) {
      return false;
    }

    const now = new Date();
    const expiryDate = new Date(this.details.expiryYear, this.details.expiryMonth - 1);
    return now > expiryDate;
  }

  get isExpiringSoon(): boolean {
    if (!this.isCard || !this.details.expiryMonth || !this.details.expiryYear) {
      return false;
    }

    const now = new Date();
    const expiryDate = new Date(this.details.expiryYear, this.details.expiryMonth - 1);
    const threeMonthsFromNow = new Date(now.getFullYear(), now.getMonth() + 3, now.getDate());

    return expiryDate <= threeMonthsFromNow && expiryDate > now;
  }

  get maskedDetails(): Partial<PaymentMethodDetails> {
    const masked = { ...this.details };

    // Remove sensitive information
    if (masked.routingNumber) {
      delete masked.routingNumber;
    }

    return masked;
  }
}
