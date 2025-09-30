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
import { PaymentProvider, InvoiceStatus, InvoiceLineItem } from '../../../common';

import { User } from '../core/user.entity';
import { UserSubscription } from './user-subscription.entity';
import { PaymentMethod } from './payment-method.entity';

@Entity('invoices')
@Index(['userId', 'status'])
@Index(['dueDate', 'status'])
@Index(['invoiceNumber'], { unique: true })
@Index(['userId'])
export class Invoice {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId!: string;

  @Column({ name: 'subscription_id', type: 'uuid', nullable: true })
  subscriptionId?: string;

  @Column({ name: 'invoice_number', unique: true })
  invoiceNumber!: string;

  @Column({
    type: 'enum',
    enum: PaymentProvider,
  })
  provider!: PaymentProvider;

  @Column({ name: 'provider_invoice_id', nullable: true })
  providerInvoiceId?: string;

  @Column({
    type: 'enum',
    enum: InvoiceStatus,
    default: InvoiceStatus.PENDING,
  })
  status!: InvoiceStatus;

  @Column({ type: 'decimal', precision: 10, scale: 4 })
  amount!: number;

  @Column({ length: 3, default: 'USD' })
  currency!: string;

  @Column({ name: 'tax_amount', type: 'decimal', precision: 10, scale: 4, default: 0 })
  taxAmount!: number;

  @Column({ name: 'total_amount', type: 'decimal', precision: 10, scale: 4 })
  totalAmount!: number;

  @Column({ name: 'due_date', type: 'timestamp' })
  dueDate!: Date;

  @Column({ name: 'paid_date', type: 'timestamp', nullable: true })
  paidDate?: Date;

  @Column({ name: 'period_start', type: 'timestamp' })
  periodStart!: Date;

  @Column({ name: 'period_end', type: 'timestamp' })
  periodEnd!: Date;

  @Column({ name: 'line_items', type: 'jsonb' })
  lineItems!: InvoiceLineItem[];

  @Column({ name: 'payment_method_id', type: 'uuid', nullable: true })
  paymentMethodId?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @ManyToOne(() => UserSubscription, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'subscription_id' })
  subscription?: UserSubscription;

  @ManyToOne(() => PaymentMethod, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'payment_method_id' })
  paymentMethod?: PaymentMethod;

  // Business logic methods
  get isPaid(): boolean {
    return this.status === InvoiceStatus.PAID;
  }

  get isOverdue(): boolean {
    return (
      this.status === InvoiceStatus.OVERDUE ||
      (this.status === InvoiceStatus.PENDING && new Date() > this.dueDate)
    );
  }

  get isPending(): boolean {
    return this.status === InvoiceStatus.PENDING;
  }

  get isCancelled(): boolean {
    return this.status === InvoiceStatus.CANCELLED;
  }

  get daysOverdue(): number {
    if (!this.isOverdue) return 0;
    const now = new Date();
    const diffTime = now.getTime() - this.dueDate.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  get daysUntilDue(): number {
    const now = new Date();
    const diffTime = this.dueDate.getTime() - now.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  get subtotalAmount(): number {
    return this.lineItems.reduce((total, item) => total + item.totalPrice, 0);
  }

  get formattedAmount(): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: this.currency,
    }).format(this.totalAmount);
  }

  get periodDescription(): string {
    const start = this.periodStart.toLocaleDateString();
    const end = this.periodEnd.toLocaleDateString();
    return `${start} - ${end}`;
  }

  // Generate next invoice number (typically called as static method)
  static generateInvoiceNumber(prefix: string = 'INV'): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, '0');
    return `${prefix}-${timestamp}-${random}`;
  }
}
