/**
 * @fileoverview Template Version Entity
 *
 * Manages template versioning with complete change tracking,
 * rollback capabilities, and version comparison features.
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

import { TemplateStatus, VersionChangeType } from '@imagine-creator/shared';

import { Template } from './template.entity';
import { User } from './user.entity';

@Entity('template_versions')
@Index(['templateId', 'version'])
@Index(['templateId', 'createdAt'])
@Index(['status', 'isActive'])
export class TemplateVersion {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'template_id', type: 'uuid' })
  templateId!: string;

  // Version Information
  @Column({ type: 'varchar', length: 20 })
  version!: string;

  @Column({ name: 'version_name', type: 'varchar', length: 100, nullable: true })
  versionName?: string;

  @Column({ name: 'change_type', type: 'enum', enum: VersionChangeType })
  changeType!: VersionChangeType;

  @Column({ name: 'is_active', type: 'boolean', default: false })
  isActive!: boolean;

  @Column({ name: 'is_published', type: 'boolean', default: false })
  isPublished!: boolean;

  // Content Snapshot
  @Column({ type: 'varchar', length: 200 })
  title!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({ name: 'base_prompt', type: 'text' })
  basePrompt!: string;

  @Column({ name: 'negative_prompt', type: 'text', nullable: true })
  negativePrompt?: string;

  @Column({ name: 'style_modifiers', type: 'jsonb', default: '[]' })
  styleModifiers!: string[];

  @Column({ name: 'default_parameters', type: 'jsonb' })
  defaultParameters!: Record<string, any>;

  @Column({ name: 'customizable_fields', type: 'jsonb', default: '[]' })
  customizableFields!: Array<{
    name: string;
    label: string;
    type: string;
    defaultValue?: any;
    required: boolean;
    validation?: Record<string, any>;
  }>;

  @Column({ name: 'variable_placeholders', type: 'jsonb', default: '{}' })
  variablePlaceholders!: Record<string, any>;

  // Change Tracking
  @Column({ name: 'change_summary', type: 'text' })
  changeSummary!: string;

  @Column({ name: 'change_details', type: 'jsonb', default: '{}' })
  changeDetails!: {
    added?: string[];
    modified?: string[];
    removed?: string[];
    fieldChanges?: Record<
      string,
      {
        oldValue: any;
        newValue: any;
        changeType: 'add' | 'modify' | 'remove';
      }
    >;
  };

  @Column({ name: 'breaking_changes', type: 'boolean', default: false })
  breakingChanges!: boolean;

  @Column({ name: 'migration_notes', type: 'text', nullable: true })
  migrationNotes?: string;

  // Version Metadata
  @Column({ name: 'created_by', type: 'uuid' })
  createdBy!: string;

  @Column({ name: 'approved_by', type: 'uuid', nullable: true })
  approvedBy?: string;

  @Column({ name: 'approved_at', type: 'timestamp', nullable: true })
  approvedAt?: Date;

  @Column({ type: 'enum', enum: TemplateStatus, default: TemplateStatus.DRAFT })
  status!: TemplateStatus;

  // Performance and Usage
  @Column({ name: 'usage_count', type: 'int', default: 0 })
  usageCount!: number;

  @Column({ name: 'success_rate', type: 'decimal', precision: 4, scale: 3, nullable: true })
  successRate?: number;

  @Column({ name: 'average_rating', type: 'decimal', precision: 3, scale: 2, nullable: true })
  averageRating?: number;

  @Column({ name: 'feedback_count', type: 'int', default: 0 })
  feedbackCount!: number;

  // File and Asset Management
  @Column({ name: 'preview_image_url', type: 'text', nullable: true })
  previewImageUrl?: string;

  @Column({ name: 'example_images', type: 'jsonb', default: '[]' })
  exampleImages!: Array<{
    url: string;
    alt: string;
    parameters?: Record<string, any>;
  }>;

  @Column({ name: 'archived_data', type: 'jsonb', nullable: true })
  archivedData?: Record<string, any>;

  // Version History
  @Column({ name: 'parent_version_id', type: 'uuid', nullable: true })
  parentVersionId?: string;

  @Column({ name: 'merged_from_versions', type: 'jsonb', default: '[]' })
  mergedFromVersions!: string[];

  @Column({ name: 'rollback_count', type: 'int', default: 0 })
  rollbackCount!: number;

  // Quality and Testing
  @Column({ name: 'test_results', type: 'jsonb', default: '{}' })
  testResults!: {
    automatedTests?: {
      promptValidation: boolean;
      parameterValidation: boolean;
      generationTests: boolean;
      performanceTests: boolean;
    };
    manualTests?: {
      qualityAssessment: number;
      usabilityTest: number;
      accessibilityTest: number;
    };
    issuesFound?: Array<{
      type: string;
      severity: 'low' | 'medium' | 'high';
      description: string;
      resolved: boolean;
    }>;
  };

  @Column({ name: 'quality_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  qualityScore?: number;

  // Deployment and Release
  @Column({ name: 'release_notes', type: 'text', nullable: true })
  releaseNotes?: string;

  @Column({ name: 'deployment_date', type: 'timestamp', nullable: true })
  deploymentDate?: Date;

  @Column({ name: 'rollout_percentage', type: 'int', default: 0 })
  rolloutPercentage!: number;

  @Column({ name: 'canary_testing', type: 'boolean', default: false })
  canaryTesting!: boolean;

  // Metadata
  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    buildInfo?: {
      buildNumber: string;
      buildDate: Date;
      commitHash?: string;
    };
    compatibilityInfo?: {
      minimumAppVersion: string;
      supportedModels: string[];
      deprecatedFeatures: string[];
    };
    performanceMetrics?: {
      averageGenerationTime: number;
      memoryUsage: number;
      cacheEfficiency: number;
    };
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @ManyToOne(() => Template, template => template.versions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'template_id' })
  template!: Template;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'created_by' })
  creator!: User;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'approved_by' })
  approver?: User;

  @ManyToOne(() => TemplateVersion, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'parent_version_id' })
  parentVersion?: TemplateVersion;

  // Business Logic Methods
  activate(): void {
    this.isActive = true;
    this.deploymentDate = new Date();
    this.rolloutPercentage = 100;
  }

  deactivate(): void {
    this.isActive = false;
  }

  publish(): void {
    this.isPublished = true;
    this.status = TemplateStatus.PUBLISHED;
    this.deploymentDate = new Date();
  }

  approve(approverId: string): void {
    this.approvedBy = approverId;
    this.approvedAt = new Date();
    this.status = TemplateStatus.APPROVED;
  }

  incrementUsage(): void {
    this.usageCount++;
  }

  addFeedback(rating: number): void {
    if (this.averageRating === null || this.averageRating === undefined) {
      this.averageRating = rating;
    } else {
      const newTotal = this.averageRating * this.feedbackCount + rating;
      this.averageRating = newTotal / (this.feedbackCount + 1);
    }
    this.feedbackCount++;
  }

  compareWith(otherVersion: TemplateVersion): {
    differences: Array<{
      field: string;
      thisValue: any;
      otherValue: any;
      changeType: 'added' | 'modified' | 'removed';
    }>;
    similarity: number;
    breakingChanges: string[];
  } {
    const differences: any[] = [];
    const breakingChanges: string[] = [];

    // Compare major fields
    const fieldsToCompare = [
      'title',
      'description',
      'basePrompt',
      'negativePrompt',
      'styleModifiers',
      'defaultParameters',
      'customizableFields',
    ];

    fieldsToCompare.forEach(field => {
      const thisValue = (this as any)[field];
      const otherValue = (otherVersion as any)[field];

      if (JSON.stringify(thisValue) !== JSON.stringify(otherValue)) {
        const changeType =
          thisValue === undefined ? 'removed' : otherValue === undefined ? 'added' : 'modified';

        differences.push({
          field,
          thisValue,
          otherValue,
          changeType,
        });

        // Check for breaking changes
        if (field === 'basePrompt' && changeType === 'modified') {
          breakingChanges.push('Base prompt structure changed');
        }
        if (field === 'customizableFields' && changeType === 'modified') {
          breakingChanges.push('Customizable fields changed');
        }
      }
    });

    // Calculate similarity score
    const totalFields = fieldsToCompare.length;
    const changedFields = differences.length;
    const similarity = (totalFields - changedFields) / totalFields;

    return {
      differences,
      similarity,
      breakingChanges,
    };
  }

  canRollbackTo(): boolean {
    return this.status === TemplateStatus.PUBLISHED && !this.isActive && this.rollbackCount < 3; // Limit rollback attempts
  }

  createRollback(rollbackReason: string): Partial<TemplateVersion> {
    if (!this.canRollbackTo()) {
      throw new Error('Cannot rollback to this version');
    }

    return {
      templateId: this.templateId,
      version: this.incrementVersionNumber(this.version),
      versionName: `Rollback to ${this.version}`,
      changeType: VersionChangeType.ROLLBACK,
      title: this.title,
      description: this.description,
      basePrompt: this.basePrompt,
      negativePrompt: this.negativePrompt,
      styleModifiers: [...this.styleModifiers],
      defaultParameters: { ...this.defaultParameters },
      customizableFields: JSON.parse(JSON.stringify(this.customizableFields)),
      variablePlaceholders: { ...this.variablePlaceholders },
      changeSummary: `Rollback to version ${this.version}: ${rollbackReason}`,
      parentVersionId: this.id,
      status: TemplateStatus.DRAFT,
    };
  }

  private incrementVersionNumber(version: string): string {
    const parts = version.split('.');
    const patch = parseInt(parts[2] || '0');
    return `${parts[0]}.${parts[1]}.${patch + 1}`;
  }

  calculateDiffSize(otherVersion: TemplateVersion): {
    linesAdded: number;
    linesRemoved: number;
    linesModified: number;
    totalChanges: number;
  } {
    // Simplified diff calculation
    const comparison = this.compareWith(otherVersion);

    let linesAdded = 0;
    let linesRemoved = 0;
    let linesModified = 0;

    comparison.differences.forEach(diff => {
      switch (diff.changeType) {
        case 'added':
          linesAdded += this.estimateLines(diff.thisValue);
          break;
        case 'removed':
          linesRemoved += this.estimateLines(diff.otherValue);
          break;
        case 'modified':
          linesModified += Math.max(
            this.estimateLines(diff.thisValue),
            this.estimateLines(diff.otherValue)
          );
          break;
      }
    });

    return {
      linesAdded,
      linesRemoved,
      linesModified,
      totalChanges: linesAdded + linesRemoved + linesModified,
    };
  }

  private estimateLines(value: any): number {
    if (typeof value === 'string') {
      return value.split('\n').length;
    }
    if (Array.isArray(value)) {
      return value.length;
    }
    if (typeof value === 'object' && value !== null) {
      return Object.keys(value).length;
    }
    return 1;
  }

  updateTestResults(results: Partial<typeof this.testResults>): void {
    this.testResults = {
      ...this.testResults,
      ...results,
    };

    // Update quality score based on test results
    this.calculateQualityScore();
  }

  private calculateQualityScore(): void {
    const tests = this.testResults;
    let score = 0;
    let totalTests = 0;

    if (tests.automatedTests) {
      const automated = tests.automatedTests;
      const passedTests = Object.values(automated).filter(Boolean).length;
      const totalAutomated = Object.keys(automated).length;
      score += (passedTests / totalAutomated) * 0.5;
      totalTests += 0.5;
    }

    if (tests.manualTests) {
      const manual = tests.manualTests;
      const averageManual =
        Object.values(manual).reduce((sum, val) => sum + val, 0) / Object.keys(manual).length;
      score += (averageManual / 10) * 0.3; // Assuming manual tests are scored 0-10
      totalTests += 0.3;
    }

    if (tests.issuesFound) {
      const resolvedIssues = tests.issuesFound.filter(issue => issue.resolved).length;
      const totalIssues = tests.issuesFound.length;
      if (totalIssues > 0) {
        score += (resolvedIssues / totalIssues) * 0.2;
      } else {
        score += 0.2; // No issues found is good
      }
      totalTests += 0.2;
    }

    this.qualityScore = totalTests > 0 ? score / totalTests : undefined;
  }

  startCanaryDeployment(percentage: number = 10): void {
    this.canaryTesting = true;
    this.rolloutPercentage = Math.max(0, Math.min(100, percentage));
    this.deploymentDate = new Date();
  }

  promoteCanaryDeployment(): void {
    this.rolloutPercentage = 100;
    this.canaryTesting = false;
    this.isActive = true;
  }

  rollbackCanaryDeployment(): void {
    this.rolloutPercentage = 0;
    this.canaryTesting = false;
    this.isActive = false;
  }

  getVersionSummary(): {
    version: string;
    changeType: VersionChangeType;
    status: TemplateStatus;
    isActive: boolean;
    usageCount: number;
    qualityScore?: number;
    createdAt: Date;
    changeSummary: string;
  } {
    return {
      version: this.version,
      changeType: this.changeType,
      status: this.status,
      isActive: this.isActive,
      usageCount: this.usageCount,
      qualityScore: this.qualityScore,
      createdAt: this.createdAt,
      changeSummary: this.changeSummary,
    };
  }
}
