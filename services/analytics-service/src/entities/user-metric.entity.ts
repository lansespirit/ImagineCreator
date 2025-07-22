import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from 'typeorm';
import { MetricType } from '@imagine-creator/shared';

@Entity()
@Index(['userId', 'timestamp'])
@Index(['type', 'category'])
@Index(['timestamp'])
export class UserMetric {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'uuid', nullable: true })
  @Index()
  userId!: string | null;

  @Column({ type: 'enum', enum: MetricType })
  @Index()
  type!: MetricType;

  @Column()
  @Index()
  category!: string;

  @Column()
  action!: string;

  @Column({ type: 'float' })
  value!: number;

  @Column({ type: 'jsonb', nullable: true })
  metadata!: Record<string, any> | null;

  @CreateDateColumn()
  @Index()
  timestamp!: Date;
}
