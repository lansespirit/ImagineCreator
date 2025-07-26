/**
 * @fileoverview Business Metrics Entity - MVP Version
 *
 * Simplified business metrics tracking with only essential functionality.
 * Focus: Basic metric recording and retrieval, avoiding over-engineering.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';

import { MetricCategory, BusinessUnit } from '@imagine-creator/shared';

@Entity('business_metrics')
@Index(['metricName', 'reportingPeriod'])
@Index(['category', 'reportingPeriod'])
export class BusinessMetrics {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  // Core metric identification
  @Column({ name: 'metric_name', type: 'varchar', length: 100 })
  metricName!: string;

  @Column({ name: 'metric_key', type: 'varchar', length: 50 })
  metricKey!: string;

  @Column({ type: 'enum', enum: MetricCategory })
  category!: MetricCategory;

  @Column({ name: 'business_unit', type: 'enum', enum: BusinessUnit })
  businessUnit!: BusinessUnit;

  // Core metric value
  @Column({ name: 'value', type: 'decimal', precision: 15, scale: 6 })
  value!: number;

  // Time tracking
  @Column({ name: 'reporting_period', type: 'date' })
  reportingPeriod!: Date;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Simple helper methods
  isCurrentPeriod(): boolean {
    const today = new Date();
    const reportDate = new Date(this.reportingPeriod);
    return reportDate.toDateString() === today.toDateString();
  }

  getDisplayName(): string {
    return `${this.metricName} (${this.businessUnit})`;
  }
}
