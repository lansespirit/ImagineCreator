import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { PromptTemplate } from './prompt-template.entity';

@Entity('prompt_embeddings')
export class PromptEmbedding {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'template_id' })
  templateId!: string;

  @ManyToOne(() => PromptTemplate, template => template.embeddings, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'template_id' })
  template!: PromptTemplate;

  @Column('simple-json')
  embedding!: number[];

  @Column({ length: 50, default: 'text-embedding-ada-002' })
  model!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
