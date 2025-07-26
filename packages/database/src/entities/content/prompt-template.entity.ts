import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { Category } from './category.entity';
import { GenerationTask } from './generation-task.entity';
import { PromptEmbedding } from './prompt-embedding.entity';

@Entity('prompt_templates')
@Index(['categoryId', 'isPublic']) // Category browsing optimization
@Index(['creatorId', 'isPublic']) // Creator templates optimization
@Index(['usageCount', 'rating']) // Popular templates optimization
@Index(['isPublic', 'rating', 'usageCount']) // Public template ranking
@Index(['title']) // Title search optimization
@Index(['createdAt']) // Recent templates optimization
export class PromptTemplate {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 255 })
  title!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ name: 'category_id', nullable: true })
  categoryId?: string;

  @ManyToOne(() => Category, category => category.templates, { nullable: true })
  @JoinColumn({ name: 'category_id' })
  category?: Category;

  @Column({ name: 'prompt_text', type: 'text' })
  promptText!: string;

  @Column({ type: 'jsonb', default: '{}' })
  parameters!: Record<string, any>;

  @Column({ name: 'model_compatibility', type: 'text', array: true, default: '[]' })
  modelCompatibility!: string[];

  @Column({ name: 'usage_count', default: 0 })
  usageCount!: number;

  @Column({ type: 'decimal', precision: 3, scale: 2, default: 0 })
  rating!: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  price!: number;

  @Column({ name: 'creator_id', nullable: true })
  creatorId?: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'creator_id' })
  creator?: User;

  @Column({ name: 'is_public', default: true })
  isPublic!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  /**
   * Flexible metadata storage for tags and other information
   * Example structure for tags:
   * {
   *   "tags": {
   *     "industryDomain": ["gaming", "entertainment"],
   *     "subjectContent": ["cityscape", "architecture"],
   *     "artisticStyle": ["cyberpunk", "neon"]
   *   },
   *   "other": "flexible data"
   * }
   */
  @Column({ type: 'jsonb', default: '{}' })
  metadata!: Record<string, any>;

  @OneToMany(() => GenerationTask, task => task.template)
  generationTasks!: GenerationTask[];

  @OneToMany(() => PromptEmbedding, embedding => embedding.template)
  embeddings!: PromptEmbedding[];
}
