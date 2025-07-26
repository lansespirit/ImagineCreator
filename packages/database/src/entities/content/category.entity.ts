import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { PromptTemplate } from './prompt-template.entity';

@Entity('categories')
@Index(['parentId', 'sortOrder']) // Hierarchy navigation optimization - PRIMARY
@Index(['name']) // Category search optimization
@Index(['active']) // Active status filtering optimization
@Index(['parentId', 'active', 'sortOrder']) // Active hierarchy optimization
export class Category {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ length: 100 })
  name!: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ name: 'icon', length: 50, nullable: true })
  icon?: string;

  @Column({ name: 'color', length: 7, nullable: true })
  color?: string;

  @Column({ default: true })
  active!: boolean;

  @Column({ name: 'parent_id', nullable: true })
  parentId?: string;

  @Column({ name: 'sort_order', default: 0 })
  sortOrder!: number;

  // === Timestamps ===
  @Column({ name: 'created_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt!: Date;

  @Column({ name: 'updated_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt!: Date;

  // === Hierarchy Relationships ===
  @ManyToOne(() => Category, category => category.children, {
    nullable: true,
    onDelete: 'SET NULL', // If parent is deleted, children become root categories
  })
  @JoinColumn({ name: 'parent_id' })
  parent?: Category;

  @OneToMany(() => Category, category => category.parent)
  children!: Category[];

  // === Template Relationship ===
  @OneToMany(() => PromptTemplate, template => template.category)
  templates!: PromptTemplate[];

  // === Business Logic Methods ===

  /**
   * Check if this is a root category (top-level)
   */
  isRoot(): boolean {
    return !this.parentId;
  }

  /**
   * Check if this is a leaf category (no children)
   */
  isLeaf(): boolean {
    return !this.children || this.children.length === 0;
  }

  /**
   * Get the depth level of this category (0 for root)
   */
  getDepth(): number {
    let depth = 0;
    let current = this.parent;
    while (current) {
      depth++;
      current = current.parent;
    }
    return depth;
  }

  /**
   * Get the full category path (breadcrumb)
   * Example: ["Technology", "AI", "Image Generation"]
   */
  getBreadcrumb(): string[] {
    const breadcrumb: string[] = [];
    let current: Category | undefined = this;

    while (current) {
      breadcrumb.unshift(current.name);
      current = current.parent;
    }

    return breadcrumb;
  }

  /**
   * Check if category can be deleted (no templates and no children)
   */
  canDelete(): boolean {
    const hasTemplates = this.templates && this.templates.length > 0;
    const hasChildren = this.children && this.children.length > 0;
    return !hasTemplates && !hasChildren;
  }

  /**
   * Toggle active/inactive status
   */
  toggleActive(): void {
    this.active = !this.active;
  }

  /**
   * Set category sort order
   */
  setSortOrder(order: number): void {
    this.sortOrder = order;
  }

  /**
   * Get all active children categories
   */
  getActiveChildren(): Category[] {
    if (!this.children) return [];
    return this.children.filter(child => child.active);
  }

  /**
   * Recursively check if this category is an ancestor of the given category
   */
  isAncestorOf(category: Category): boolean {
    if (!category.parent) return false;
    if (category.parent.id === this.id) return true;
    return this.isAncestorOf(category.parent);
  }

  /**
   * Recursively check if this category is a descendant of the given category
   */
  isDescendantOf(category: Category): boolean {
    return category.isAncestorOf(this);
  }

  /**
   * Get the full hierarchy path as a string
   * Example: "Technology > AI > Image Generation"
   */
  getFullPath(separator: string = ' > '): string {
    return this.getBreadcrumb().join(separator);
  }

  /**
   * Count total templates in this category and all subcategories
   */
  getTotalTemplateCount(): number {
    let count = this.templates ? this.templates.length : 0;

    if (this.children) {
      for (const child of this.children) {
        count += child.getTotalTemplateCount();
      }
    }

    return count;
  }
}
