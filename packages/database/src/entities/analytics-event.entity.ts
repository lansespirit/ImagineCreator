/**
 * @fileoverview Analytics Event Entity
 * 
 * Comprehensive event tracking for all user interactions, system events,
 * and business metrics with real-time and batch processing support.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index
} from 'typeorm';

import {
  EventType,
  EventCategory,
  EventPriority,
  DataSourceType,
  ProcessingStatus
} from '@imagine-creator/shared';

import { User } from './user.entity';

@Entity('analytics_events')
@Index(['eventType', 'createdAt'])
@Index(['userId', 'eventType'])
@Index(['category', 'createdAt'])
@Index(['sessionId', 'sequenceNumber'])
@Index(['processed', 'priority'])
export class AnalyticsEvent {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  // Event Classification
  @Column({ name: 'event_type', type: 'enum', enum: EventType })
  eventType!: EventType;

  @Column({ type: 'enum', enum: EventCategory })
  category!: EventCategory;

  @Column({ name: 'event_name', type: 'varchar', length: 100 })
  eventName!: string;

  @Column({ name: 'event_version', type: 'varchar', length: 10, default: '1.0' })
  eventVersion!: string;

  @Column({ type: 'enum', enum: EventPriority, default: EventPriority.NORMAL })
  priority!: EventPriority;

  // Source and Context
  @Column({ name: 'data_source', type: 'enum', enum: DataSourceType })
  dataSource!: DataSourceType;

  @Column({ name: 'source_id', type: 'varchar', length: 100, nullable: true })
  sourceId?: string;

  @Column({ name: 'user_id', type: 'uuid', nullable: true })
  userId?: string;

  @Column({ name: 'session_id', type: 'varchar', length: 100, nullable: true })
  sessionId?: string;

  @Column({ name: 'sequence_number', type: 'int', nullable: true })
  sequenceNumber?: number;

  // Event Data
  @Column({ name: 'event_data', type: 'jsonb' })
  eventData!: Record<string, any>;

  @Column({ name: 'event_properties', type: 'jsonb', default: '{}' })
  eventProperties!: {
    // User Properties
    userAgent?: string;
    ipAddress?: string;
    country?: string;
    city?: string;
    timezone?: string;
    language?: string;
    platform?: string;
    deviceType?: string;
    screenResolution?: string;
    
    // Business Properties
    planType?: string;
    subscriptionStatus?: string;
    userSegment?: string;
    experimentGroups?: string[];
    featureFlags?: Record<string, boolean>;
    
    // Technical Properties
    appVersion?: string;
    buildNumber?: string;
    apiVersion?: string;
    responseTime?: number;
    errorCode?: string;
    
    // Custom Properties
    [key: string]: any;
  };

  // Timing Information
  @Column({ name: 'event_timestamp', type: 'timestamp' })
  eventTimestamp!: Date;

  @Column({ name: 'server_timestamp', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  serverTimestamp!: Date;

  @Column({ name: 'processing_timestamp', type: 'timestamp', nullable: true })
  processingTimestamp?: Date;

  @Column({ name: 'event_duration_ms', type: 'int', nullable: true })
  eventDurationMs?: number;

  // Processing Status
  @Column({ type: 'boolean', default: false })
  processed!: boolean;

  @Column({ name: 'processing_status', type: 'enum', enum: ProcessingStatus, default: ProcessingStatus.PENDING })
  processingStatus!: ProcessingStatus;

  @Column({ name: 'processing_attempts', type: 'int', default: 0 })
  processingAttempts!: number;

  @Column({ name: 'processing_errors', type: 'jsonb', default: '[]' })
  processingErrors!: Array<{
    attempt: number;
    timestamp: Date;
    error: string;
    stackTrace?: string;
  }>;

  // Data Quality and Validation
  @Column({ name: 'data_quality_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  dataQualityScore?: number;

  @Column({ name: 'validation_status', type: 'varchar', length: 20, default: 'pending' })
  validationStatus!: 'pending' | 'valid' | 'invalid' | 'suspicious';

  @Column({ name: 'validation_errors', type: 'jsonb', default: '[]' })
  validationErrors!: Array<{
    field: string;
    error: string;
    severity: 'warning' | 'error';
  }>;

  @Column({ name: 'anomaly_score', type: 'decimal', precision: 4, scale: 3, nullable: true })
  anomalyScore?: number;

  // Business Metrics
  @Column({ name: 'revenue_impact', type: 'decimal', precision: 12, scale: 6, nullable: true })
  revenueImpact?: number;

  @Column({ name: 'cost_impact', type: 'decimal', precision: 12, scale: 6, nullable: true })
  costImpact?: number;

  @Column({ name: 'user_value_score', type: 'decimal', precision: 8, scale: 4, nullable: true })
  userValueScore?: number;

  @Column({ name: 'business_context', type: 'jsonb', default: '{}' })
  businessContext!: {
    campaign?: string;
    channel?: string;
    medium?: string;
    source?: string;
    content?: string;
    term?: string;
    conversionGoal?: string;
    funnelStep?: string;
    cohort?: string;
  };

  // Enrichment Data
  @Column({ name: 'enriched_data', type: 'jsonb', default: '{}' })
  enrichedData!: {
    geoData?: {
      continent: string;
      country: string;
      region: string;
      city: string;
      latitude: number;
      longitude: number;
      timezone: string;
    };
    deviceData?: {
      brand: string;
      model: string;
      os: string;
      osVersion: string;
      browser: string;
      browserVersion: string;
    };
    userProfile?: {
      segment: string;
      lifetimeValue: number;
      engagementScore: number;
      riskScore: number;
      preferences: Record<string, any>;
    };
    sessionData?: {
      isNewSession: boolean;
      sessionDuration: number;
      pageViews: number;
      interactionCount: number;
      bounceRate: number;
    };
  };

  // Aggregation Helpers
  @Column({ name: 'hour_bucket', type: 'timestamp', nullable: true })
  hourBucket?: Date;

  @Column({ name: 'day_bucket', type: 'date', nullable: true })
  dayBucket?: Date;

  @Column({ name: 'week_bucket', type: 'date', nullable: true })
  weekBucket?: Date;

  @Column({ name: 'month_bucket', type: 'date', nullable: true })
  monthBucket?: Date;

  // Privacy and Compliance
  @Column({ name: 'pii_detected', type: 'boolean', default: false })
  piiDetected!: boolean;

  @Column({ name: 'anonymized', type: 'boolean', default: false })
  anonymized!: boolean;

  @Column({ name: 'consent_status', type: 'varchar', length: 20, nullable: true })
  consentStatus?: 'granted' | 'denied' | 'pending' | 'withdrawn';

  @Column({ name: 'retention_policy', type: 'varchar', length: 50, nullable: true })
  retentionPolicy?: string;

  @Column({ name: 'deletion_scheduled', type: 'timestamp', nullable: true })
  deletionScheduled?: Date;

  // Metadata
  @Column({ name: 'correlation_id', type: 'varchar', length: 100, nullable: true })
  correlationId?: string;

  @Column({ name: 'parent_event_id', type: 'uuid', nullable: true })
  parentEventId?: string;

  @Column({ name: 'related_events', type: 'jsonb', default: '[]' })
  relatedEvents!: string[];

  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    ingestionSource?: string;
    batchId?: string;
    partitionKey?: string;
    schemaVersion?: string;
    compressionType?: string;
    originalSize?: number;
    tags?: string[];
    notes?: string;
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  // Relationships
  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'user_id' })
  user?: User;

  // Business Logic Methods
  markAsProcessed(processingTimestamp: Date = new Date()): void {
    this.processed = true;
    this.processingStatus = ProcessingStatus.COMPLETED;
    this.processingTimestamp = processingTimestamp;
  }

  markProcessingFailed(error: string, stackTrace?: string): void {
    this.processingAttempts++;
    this.processingStatus = ProcessingStatus.FAILED;
    
    this.processingErrors.push({
      attempt: this.processingAttempts,
      timestamp: new Date(),
      error,
      stackTrace
    });
  }

  retryProcessing(): boolean {
    const MAX_RETRIES = 3;
    if (this.processingAttempts >= MAX_RETRIES) {
      return false;
    }
    
    this.processingStatus = ProcessingStatus.PENDING;
    return true;
  }

  setTimeBuckets(): void {
    const timestamp = this.eventTimestamp;
    
    // Hour bucket (truncate to hour)
    this.hourBucket = new Date(timestamp);
    this.hourBucket.setMinutes(0, 0, 0);
    
    // Day bucket (truncate to day)
    this.dayBucket = new Date(timestamp);
    this.dayBucket.setHours(0, 0, 0, 0);
    
    // Week bucket (truncate to Monday)
    this.weekBucket = new Date(timestamp);
    const dayOfWeek = this.weekBucket.getDay();
    const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    this.weekBucket.setDate(this.weekBucket.getDate() - daysToMonday);
    this.weekBucket.setHours(0, 0, 0, 0);
    
    // Month bucket (truncate to month start)
    this.monthBucket = new Date(timestamp);
    this.monthBucket.setDate(1);
    this.monthBucket.setHours(0, 0, 0, 0);
  }

  validateEventData(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    
    // Check required fields
    if (!this.eventName) {
      errors.push('Event name is required');
    }
    
    if (!this.eventData || Object.keys(this.eventData).length === 0) {
      errors.push('Event data cannot be empty');
    }
    
    // Check event data structure
    if (this.eventData) {
      // Validate against known schemas based on event type
      const validationResult = this.validateEventSchema();
      errors.push(...validationResult.errors);
    }
    
    // Check for PII in event data
    if (this.detectPII()) {
      this.piiDetected = true;
      if (!this.anonymized) {
        errors.push('PII detected but data not anonymized');
      }
    }
    
    return {
      isValid: errors.length === 0,
      errors
    };
  }

  private validateEventSchema(): { errors: string[] } {
    const errors: string[] = [];
    
    // Example schema validation based on event type
    switch (this.eventType) {
      case EventType.USER_ACTION:
        if (!this.eventData.action) {
          errors.push('User action events must have an action field');
        }
        break;
        
      case EventType.GENERATION_REQUEST:
        if (!this.eventData.prompt && !this.eventData.templateId) {
          errors.push('Generation request events must have prompt or templateId');
        }
        break;
        
      case EventType.ERROR:
        if (!this.eventData.errorMessage) {
          errors.push('Error events must have an errorMessage field');
        }
        break;
    }
    
    return { errors };
  }

  private detectPII(): boolean {
    const piiPatterns = [
      /\b\d{3}-\d{2}-\d{4}\b/, // SSN
      /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/, // Email
      /\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/, // Credit card
      /\b\d{3}[\s-]?\d{3}[\s-]?\d{4}\b/ // Phone number
    ];
    
    const dataString = JSON.stringify(this.eventData);
    return piiPatterns.some(pattern => pattern.test(dataString));
  }

  enrichWithGeoData(geoData: {
    continent: string;
    country: string;
    region: string;
    city: string;
    latitude: number;
    longitude: number;
    timezone: string;
  }): void {
    this.enrichedData.geoData = geoData;
    this.eventProperties.country = geoData.country;
    this.eventProperties.city = geoData.city;
    this.eventProperties.timezone = geoData.timezone;
  }

  enrichWithDeviceData(deviceData: {
    brand: string;
    model: string;
    os: string;
    osVersion: string;
    browser: string;
    browserVersion: string;
  }): void {
    this.enrichedData.deviceData = deviceData;
    this.eventProperties.platform = deviceData.os;
    this.eventProperties.deviceType = this.categorizeDevice(deviceData);
  }

  private categorizeDevice(deviceData: any): string {
    if (deviceData.model?.toLowerCase().includes('iphone') || 
        deviceData.model?.toLowerCase().includes('android')) {
      return 'mobile';
    }
    if (deviceData.model?.toLowerCase().includes('ipad') || 
        deviceData.model?.toLowerCase().includes('tablet')) {
      return 'tablet';
    }
    return 'desktop';
  }

  enrichWithUserProfile(userProfile: {
    segment: string;
    lifetimeValue: number;
    engagementScore: number;
    riskScore: number;
    preferences: Record<string, any>;
  }): void {
    this.enrichedData.userProfile = userProfile;
    this.eventProperties.userSegment = userProfile.segment;
    this.userValueScore = userProfile.lifetimeValue;
  }

  calculateDataQualityScore(): void {
    let score = 1.0;
    
    // Deduct for missing required fields
    if (!this.eventName) score -= 0.2;
    if (!this.eventData || Object.keys(this.eventData).length === 0) score -= 0.3;
    if (!this.eventTimestamp) score -= 0.2;
    
    // Deduct for validation errors
    const validation = this.validateEventData();
    score -= validation.errors.length * 0.1;
    
    // Deduct for old events (data freshness)
    const eventAge = Date.now() - this.eventTimestamp.getTime();
    const daysSinceEvent = eventAge / (1000 * 60 * 60 * 24);
    if (daysSinceEvent > 7) score -= 0.1;
    if (daysSinceEvent > 30) score -= 0.2;
    
    // Bonus for enrichment
    if (this.enrichedData.geoData) score += 0.05;
    if (this.enrichedData.deviceData) score += 0.05;
    if (this.enrichedData.userProfile) score += 0.05;
    
    this.dataQualityScore = Math.max(0, Math.min(1, score));
  }

  anonymizeData(): void {
    if (this.anonymized) return;
    
    // Remove or hash PII fields
    if (this.eventProperties.ipAddress) {
      this.eventProperties.ipAddress = this.hashValue(this.eventProperties.ipAddress);
    }
    
    if (this.userId) {
      this.userId = this.hashValue(this.userId);
    }
    
    // Remove detailed location data, keep only country/region
    if (this.enrichedData.geoData) {
      delete this.enrichedData.geoData.latitude;
      delete this.enrichedData.geoData.longitude;
      // Keep country and region for analytics
    }
    
    // Sanitize event data
    this.eventData = this.sanitizeEventData(this.eventData);
    
    this.anonymized = true;
    this.piiDetected = false;
  }

  private hashValue(value: string): string {
    // Simple hash implementation - in production, use proper cryptographic hash
    let hash = 0;
    for (let i = 0; i < value.length; i++) {
      const char = value.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return `hashed_${Math.abs(hash).toString(16)}`;
  }

  private sanitizeEventData(data: any): any {
    if (typeof data !== 'object' || data === null) return data;
    
    const sanitized: any = {};
    for (const [key, value] of Object.entries(data)) {
      // Remove known PII fields
      if (['email', 'phone', 'ssn', 'creditCard', 'password'].includes(key.toLowerCase())) {
        continue;
      }
      
      // Recursively sanitize nested objects
      if (typeof value === 'object') {
        sanitized[key] = this.sanitizeEventData(value);
      } else {
        sanitized[key] = value;
      }
    }
    
    return sanitized;
  }

  shouldBeRetained(): boolean {
    if (!this.retentionPolicy) return true;
    
    const retentionDays = this.getRetentionDays();
    if (retentionDays === -1) return true; // Indefinite retention
    
    const eventAge = Date.now() - this.createdAt.getTime();
    const daysSinceCreation = eventAge / (1000 * 60 * 60 * 24);
    
    return daysSinceCreation <= retentionDays;
  }

  private getRetentionDays(): number {
    switch (this.retentionPolicy) {
      case 'short_term': return 30;
      case 'medium_term': return 365;
      case 'long_term': return 2555; // 7 years
      case 'indefinite': return -1;
      default: return 365; // Default 1 year
    }
  }

  scheduleForDeletion(): void {
    const retentionDays = this.getRetentionDays();
    if (retentionDays > 0) {
      this.deletionScheduled = new Date(
        this.createdAt.getTime() + (retentionDays * 24 * 60 * 60 * 1000)
      );
    }
  }

  getEventSummary(): {
    id: string;
    type: EventType;
    name: string;
    timestamp: Date;
    userId?: string;
    processed: boolean;
    qualityScore?: number;
    hasErrors: boolean;
  } {
    return {
      id: this.id,
      type: this.eventType,
      name: this.eventName,
      timestamp: this.eventTimestamp,
      userId: this.userId,
      processed: this.processed,
      qualityScore: this.dataQualityScore,
      hasErrors: this.processingErrors.length > 0
    };
  }

  isHighValue(): boolean {
    return (this.userValueScore && this.userValueScore > 1000) ||
           (this.revenueImpact && this.revenueImpact > 100) ||
           this.priority === EventPriority.HIGH;
  }

  isAnomalous(): boolean {
    return (this.anomalyScore && this.anomalyScore > 0.8) ||
           this.validationStatus === 'suspicious' ||
           (this.dataQualityScore && this.dataQualityScore < 0.3);
  }
}