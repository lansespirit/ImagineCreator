import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { User } from './user.entity';
import { PromptTemplate } from './prompt-template.entity';
import { GeneratedImage } from './generated-image.entity';

export enum TaskStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}

@Entity('generation_tasks')
export class GenerationTask {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id' })
  userId!: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;

  @Column({ name: 'template_id', nullable: true })
  templateId?: string;

  @ManyToOne(() => PromptTemplate, template => template.generationTasks, {
    nullable: true,
  })
  @JoinColumn({ name: 'template_id' })
  template?: PromptTemplate;

  @Column({
    type: 'enum',
    enum: TaskStatus,
    default: TaskStatus.PENDING,
  })
  status!: TaskStatus;

  @Column({ length: 100 })
  model!: string;

  @Column({ type: 'text' })
  prompt!: string;

  @Column({ type: 'jsonb', default: '{}' })
  parameters!: Record<string, any>;

  @Column({ name: 'estimated_cost', type: 'decimal', precision: 10, scale: 4, nullable: true })
  estimatedCost?: number;

  @Column({ name: 'actual_cost', type: 'decimal', precision: 10, scale: 4, nullable: true })
  actualCost?: number;

  @Column({ name: 'started_at', nullable: true })
  startedAt?: Date;

  @Column({ name: 'completed_at', nullable: true })
  completedAt?: Date;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage?: string;

  @Column({ name: 'retry_count', default: 0 })
  retryCount!: number;

  @Column({ default: 5 })
  priority!: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @Column({ type: 'jsonb', default: '{}' })
  metadata!: Record<string, any>;

  @OneToMany(() => GeneratedImage, image => image.task)
  images!: GeneratedImage[];
}
