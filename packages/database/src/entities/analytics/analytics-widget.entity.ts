/**
 * @fileoverview Analytics Widget Entity - MVP Version
 *
 * Simplified analytics dashboard widget with only essential functionality.
 * Focus: Basic widget display and configuration, avoiding over-engineering.
 */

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

import { WidgetType, WidgetStatus } from '@imagine-creator/shared';

import { AnalyticsDashboard } from './analytics-dashboard.entity';

@Entity('analytics_widgets')
@Index(['dashboardId', 'displayOrder'])
@Index(['type', 'status'])
export class AnalyticsWidget {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'dashboard_id', type: 'uuid' })
  dashboardId!: string;

  // Basic widget information
  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ type: 'enum', enum: WidgetType })
  type!: WidgetType;

  @Column({ type: 'enum', enum: WidgetStatus, default: WidgetStatus.ACTIVE })
  status!: WidgetStatus;

  // Simple layout
  @Column({ name: 'display_order', type: 'int', default: 0 })
  displayOrder!: number;

  @Column({ name: 'is_visible', type: 'boolean', default: true })
  isVisible!: boolean;

  // Basic data source - simplified
  @Column({ name: 'data_source', type: 'varchar', length: 100 })
  dataSource!: string;

  @Column({ name: 'query_config', type: 'text', nullable: true })
  queryConfig?: string; // JSON string for basic query configuration

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationship
  @ManyToOne(() => AnalyticsDashboard, dashboard => dashboard.widgets, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'dashboard_id' })
  dashboard!: AnalyticsDashboard;

  // Simple helper methods
  isActive(): boolean {
    return this.status === WidgetStatus.ACTIVE && this.isVisible;
  }

  getDisplayTitle(): string {
    return this.title || `${this.type} Widget`;
  }

  toggleVisibility(): void {
    this.isVisible = !this.isVisible;
  }
}
