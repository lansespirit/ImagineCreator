import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { GenerationTask } from './generation-task.entity';

@Entity('generated_images')
export class GeneratedImage {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'task_id' })
  taskId!: string;

  @ManyToOne(() => GenerationTask, task => task.images, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'task_id' })
  task!: GenerationTask;

  @Column({ type: 'text' })
  url!: string;

  @Column({ name: 'thumbnail_url', type: 'text', nullable: true })
  thumbnailUrl?: string;

  @Column({ nullable: true })
  width?: number;

  @Column({ nullable: true })
  height?: number;

  @Column({ name: 'file_size', nullable: true })
  fileSize?: number;

  @Column({ length: 20, nullable: true })
  format?: string;

  @Column({ name: 'nsfw_score', type: 'decimal', precision: 3, scale: 2, nullable: true })
  nsfwScore?: number;

  @Column({ name: 'quality_score', type: 'decimal', precision: 3, scale: 2, nullable: true })
  qualityScore?: number;

  @Column({ length: 64, nullable: true })
  hash?: string;

  @Column({ default: 1 })
  version!: number;

  @Column({ name: 'parent_id', nullable: true })
  parentId?: string;

  @ManyToOne(() => GeneratedImage, { nullable: true })
  @JoinColumn({ name: 'parent_id' })
  parent?: GeneratedImage;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @Column({ name: 'expires_at', nullable: true })
  expiresAt?: Date;

  @Column({ type: 'jsonb', default: '{}' })
  metadata!: Record<string, any>;
}
