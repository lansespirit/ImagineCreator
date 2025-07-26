/**
 * @fileoverview Agent Configuration Entity
 *
 * Comprehensive configuration management for AI agents with
 * environment-specific settings, feature flags, and runtime parameters.
 */

import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  JoinColumn,
  Index,
} from 'typeorm';

import {
  ConfigurationScope,
  ConfigurationStatus,
  DeploymentEnvironment,
} from '@imagine-creator/shared';

import { AIAgent } from './ai-agent.entity';

@Entity('agent_configurations')
@Index(['agentId'], { unique: true })
@Index(['environment', 'status'])
export class AgentConfiguration {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'agent_id', type: 'uuid', unique: true })
  agentId!: string;

  // Configuration Metadata
  @Column({ name: 'configuration_name', type: 'varchar', length: 100 })
  configurationName!: string;

  @Column({ type: 'varchar', length: 20, default: '1.0.0' })
  version!: string;

  @Column({ type: 'enum', enum: ConfigurationStatus, default: ConfigurationStatus.ACTIVE })
  status!: ConfigurationStatus;

  @Column({ type: 'enum', enum: DeploymentEnvironment })
  environment!: DeploymentEnvironment;

  @Column({ type: 'enum', enum: ConfigurationScope, default: ConfigurationScope.AGENT })
  scope!: ConfigurationScope;

  // Core Agent Behavior
  @Column({ name: 'behavior_settings', type: 'jsonb', default: '{}' })
  behaviorSettings!: {
    responseStyle: 'professional' | 'casual' | 'enthusiastic' | 'concise' | 'detailed';
    creativity_level: number; // 0.0 to 1.0
    risk_tolerance: number; // 0.0 to 1.0
    formality_level: number; // 0.0 to 1.0
    verbosity: 'minimal' | 'normal' | 'verbose';
    patience_level: number; // How long to try before escalating
    proactivity: number; // How much to anticipate user needs
    personalization_level: number; // How much to adapt to individual users
  };

  @Column({ name: 'communication_preferences', type: 'jsonb', default: '{}' })
  communicationPreferences!: {
    default_language: string;
    supported_languages: string[];
    tone_adaptation: boolean;
    emoji_usage: 'none' | 'minimal' | 'moderate' | 'extensive';
    technical_detail_level: 'basic' | 'intermediate' | 'advanced' | 'expert';
    explanation_style: 'step_by_step' | 'conceptual' | 'example_based' | 'visual';
    feedback_frequency: 'never' | 'on_request' | 'always';
  };

  // Model and Processing Configuration
  @Column({ name: 'model_settings', type: 'jsonb', default: '{}' })
  modelSettings!: {
    primary_model: string;
    fallback_models: string[];
    model_switching_rules: Array<{
      condition: string;
      target_model: string;
      reason: string;
    }>;
    inference_parameters: {
      temperature: number;
      top_p: number;
      top_k: number;
      max_tokens: number;
      frequency_penalty: number;
      presence_penalty: number;
    };
    quality_thresholds: {
      minimum_confidence: number;
      quality_gate_score: number;
      coherence_threshold: number;
    };
  };

  @Column({ name: 'processing_limits', type: 'jsonb', default: '{}' })
  processingLimits!: {
    max_response_time_ms: number;
    max_retry_attempts: number;
    max_concurrent_requests: number;
    max_queue_size: number;
    rate_limit_per_minute: number;
    rate_limit_per_hour: number;
    memory_limit_mb: number;
    cpu_limit_percent: number;
  };

  // Feature Flags and Capabilities
  @Column({ name: 'feature_flags', type: 'jsonb', default: '{}' })
  featureFlags!: {
    // Core Features
    multi_modal_support: boolean;
    real_time_learning: boolean;
    collaboration_mode: boolean;
    advanced_reasoning: boolean;
    memory_persistence: boolean;

    // Generation Features
    batch_generation: boolean;
    style_transfer: boolean;
    image_editing: boolean;
    video_generation: boolean;
    animation_support: boolean;

    // AI Features
    auto_prompting: boolean;
    context_awareness: boolean;
    user_intent_prediction: boolean;
    quality_auto_enhancement: boolean;
    adaptive_parameters: boolean;

    // Social Features
    sharing_capabilities: boolean;
    feedback_collection: boolean;
    community_integration: boolean;
    collaborative_editing: boolean;

    // Experimental Features
    neural_style_transfer: boolean;
    gan_integration: boolean;
    diffusion_models: boolean;
    custom_model_training: boolean;
    api_extensions: boolean;
  };

  @Column({ name: 'capability_overrides', type: 'jsonb', default: '{}' })
  capabilityOverrides!: {
    [capabilityName: string]: {
      enabled: boolean;
      configuration: Record<string, any>;
      priority: number;
      resource_allocation: number;
    };
  };

  // Quality and Safety Settings
  @Column({ name: 'quality_settings', type: 'jsonb', default: '{}' })
  qualitySettings!: {
    content_filtering: {
      enabled: boolean;
      sensitivity: 'low' | 'medium' | 'high';
      custom_filters: string[];
      whitelist_mode: boolean;
    };
    output_validation: {
      enabled: boolean;
      validation_rules: Array<{
        rule: string;
        severity: 'warning' | 'error';
        action: 'log' | 'correct' | 'reject';
      }>;
      auto_correction: boolean;
    };
    quality_assurance: {
      multi_pass_generation: boolean;
      quality_scoring: boolean;
      human_review_threshold: number;
      auto_retry_on_low_quality: boolean;
    };
  };

  @Column({ name: 'safety_constraints', type: 'jsonb', default: '{}' })
  safetyConstraints!: {
    content_restrictions: string[];
    ethical_guidelines: string[];
    bias_mitigation: {
      enabled: boolean;
      strategies: string[];
      monitoring: boolean;
    };
    privacy_protection: {
      pii_detection: boolean;
      data_anonymization: boolean;
      retention_limits: {
        user_data_days: number;
        conversation_days: number;
        generated_content_days: number;
      };
    };
    usage_monitoring: {
      track_user_behavior: boolean;
      anomaly_detection: boolean;
      abuse_prevention: boolean;
      rate_limiting: boolean;
    };
  };

  // Performance and Optimization
  @Column({ name: 'optimization_settings', type: 'jsonb', default: '{}' })
  optimizationSettings!: {
    caching: {
      enabled: boolean;
      ttl_seconds: number;
      cache_strategies: string[];
      max_cache_size_mb: number;
    };
    load_balancing: {
      strategy: 'round_robin' | 'least_connections' | 'weighted' | 'performance_based';
      health_check_interval: number;
      failover_enabled: boolean;
    };
    resource_optimization: {
      auto_scaling: boolean;
      scale_up_threshold: number;
      scale_down_threshold: number;
      min_instances: number;
      max_instances: number;
    };
    performance_monitoring: {
      metrics_collection: boolean;
      real_time_alerts: boolean;
      performance_targets: {
        response_time_ms: number;
        throughput_rps: number;
        error_rate_percent: number;
        availability_percent: number;
      };
    };
  };

  // Integration and API Settings
  @Column({ name: 'integration_config', type: 'jsonb', default: '{}' })
  integrationConfig!: {
    external_apis: Array<{
      name: string;
      endpoint: string;
      auth_method: string;
      rate_limits: Record<string, number>;
      timeout_ms: number;
      retry_policy: {
        max_retries: number;
        backoff_strategy: 'linear' | 'exponential';
        retry_delay_ms: number;
      };
    }>;
    webhooks: Array<{
      event: string;
      url: string;
      secret?: string;
      retry_attempts: number;
    }>;
    database_connections: Array<{
      name: string;
      type: string;
      connection_string: string;
      pool_size: number;
      timeout_ms: number;
    }>;
  };

  // Monitoring and Logging
  @Column({ name: 'monitoring_config', type: 'jsonb', default: '{}' })
  monitoringConfig!: {
    logging: {
      level: 'debug' | 'info' | 'warn' | 'error';
      structured_logging: boolean;
      log_rotation: {
        enabled: boolean;
        max_size_mb: number;
        max_files: number;
      };
      sensitive_data_filtering: boolean;
    };
    metrics: {
      collection_enabled: boolean;
      collection_interval_seconds: number;
      metrics_retention_days: number;
      custom_metrics: Array<{
        name: string;
        type: 'counter' | 'gauge' | 'histogram';
        labels: string[];
      }>;
    };
    alerting: {
      enabled: boolean;
      alert_channels: Array<{
        type: 'email' | 'slack' | 'webhook';
        configuration: Record<string, any>;
      }>;
      alert_rules: Array<{
        metric: string;
        condition: string;
        threshold: number;
        severity: 'low' | 'medium' | 'high' | 'critical';
      }>;
    };
  };

  // Security Configuration
  @Column({ name: 'security_config', type: 'jsonb', default: '{}' })
  securityConfig!: {
    authentication: {
      required: boolean;
      methods: string[];
      token_expiry_minutes: number;
      refresh_token_enabled: boolean;
    };
    authorization: {
      rbac_enabled: boolean;
      default_permissions: string[];
      permission_inheritance: boolean;
    };
    encryption: {
      data_at_rest: boolean;
      data_in_transit: boolean;
      key_rotation_days: number;
      encryption_algorithm: string;
    };
    audit: {
      enabled: boolean;
      log_all_requests: boolean;
      log_sensitive_operations: boolean;
      retention_days: number;
    };
  };

  // Environment Variables and Secrets
  @Column({ name: 'environment_variables', type: 'jsonb', default: '{}' })
  environmentVariables!: Record<string, string>;

  @Column({ name: 'secret_references', type: 'jsonb', default: '{}' })
  secretReferences!: Record<
    string,
    {
      secretId: string;
      key: string;
      required: boolean;
    }
  >;

  // Deployment Configuration
  @Column({ name: 'deployment_config', type: 'jsonb', default: '{}' })
  deploymentConfig!: {
    auto_deployment: boolean;
    deployment_strategy: 'blue_green' | 'rolling' | 'canary' | 'recreate';
    rollback_enabled: boolean;
    health_check: {
      endpoint: string;
      interval_seconds: number;
      timeout_seconds: number;
      healthy_threshold: number;
      unhealthy_threshold: number;
    };
    scaling: {
      horizontal_scaling: boolean;
      vertical_scaling: boolean;
      auto_scaling_enabled: boolean;
      scaling_metrics: string[];
    };
  };

  // Validation and Constraints
  @Column({ name: 'validation_rules', type: 'jsonb', default: '[]' })
  validationRules!: Array<{
    field: string;
    rule: string;
    value: any;
    message: string;
    severity: 'warning' | 'error';
  }>;

  @Column({ name: 'configuration_schema', type: 'jsonb', nullable: true })
  configurationSchema?: Record<string, any>;

  // Metadata
  @Column({ name: 'created_by', type: 'varchar', length: 100 })
  createdBy!: string;

  @Column({ name: 'last_modified_by', type: 'varchar', length: 100, nullable: true })
  lastModifiedBy?: string;

  @Column({ name: 'configuration_hash', type: 'varchar', length: 64, nullable: true })
  configurationHash?: string;

  @Column({ type: 'jsonb', default: '{}' })
  metadata!: {
    tags?: string[];
    description?: string;
    documentation_url?: string;
    support_contact?: string;
    maintenance_window?: {
      start_time: string;
      end_time: string;
      timezone: string;
      days: string[];
    };
    compliance?: {
      standards: string[];
      certifications: string[];
      audit_requirements: string[];
    };
  };

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relationships
  @OneToOne(() => AIAgent, agent => agent.configuration, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'agent_id' })
  agent!: AIAgent;

  // Business Logic Methods
  validateConfiguration(): { isValid: boolean; errors: string[]; warnings: string[] } {
    const errors: string[] = [];
    const warnings: string[] = [];

    // Validate behavior settings
    if (this.behaviorSettings.creativity_level < 0 || this.behaviorSettings.creativity_level > 1) {
      errors.push('Creativity level must be between 0 and 1');
    }

    // Validate processing limits
    if (this.processingLimits.max_response_time_ms < 1000) {
      warnings.push('Very low response time limit may cause frequent timeouts');
    }

    // Validate model settings
    if (!this.modelSettings.primary_model) {
      errors.push('Primary model must be specified');
    }

    // Validate feature flag dependencies
    if (this.featureFlags.collaboration_mode && !this.featureFlags.memory_persistence) {
      warnings.push('Collaboration mode works better with memory persistence enabled');
    }

    // Validate security configuration
    if (
      this.environment === DeploymentEnvironment.PRODUCTION &&
      !this.securityConfig.authentication.required
    ) {
      errors.push('Authentication is required in production environment');
    }

    // Run custom validation rules
    this.validationRules.forEach(rule => {
      const field = this.getNestedValue(rule.field);
      if (!this.validateRule(field, rule.rule, rule.value)) {
        if (rule.severity === 'error') {
          errors.push(rule.message);
        } else {
          warnings.push(rule.message);
        }
      }
    });

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
    };
  }

  private getNestedValue(path: string): any {
    return path.split('.').reduce((obj, key) => obj?.[key], this as any);
  }

  private validateRule(value: any, rule: string, expectedValue: any): boolean {
    switch (rule) {
      case 'equals':
        return value === expectedValue;
      case 'not_equals':
        return value !== expectedValue;
      case 'greater_than':
        return value > expectedValue;
      case 'less_than':
        return value < expectedValue;
      case 'in_range':
        return value >= expectedValue.min && value <= expectedValue.max;
      case 'required':
        return value !== undefined && value !== null && value !== '';
      case 'array_not_empty':
        return Array.isArray(value) && value.length > 0;
      default:
        return true;
    }
  }

  isFeatureEnabled(featureName: keyof typeof this.featureFlags): boolean {
    return this.featureFlags[featureName] === true;
  }

  getCapabilityConfig(capabilityName: string): {
    enabled: boolean;
    configuration: Record<string, any>;
    priority: number;
  } {
    const override = this.capabilityOverrides[capabilityName];
    return (
      override || {
        enabled: true,
        configuration: {},
        priority: 5,
      }
    );
  }

  updateFeatureFlag(featureName: keyof typeof this.featureFlags, enabled: boolean): void {
    this.featureFlags[featureName] = enabled;
    this.updateConfigurationHash();
  }

  setEnvironmentVariable(key: string, value: string): void {
    this.environmentVariables[key] = value;
    this.updateConfigurationHash();
  }

  addSecretReference(
    key: string,
    secretId: string,
    secretKey: string,
    required: boolean = true
  ): void {
    this.secretReferences[key] = {
      secretId,
      key: secretKey,
      required,
    };
    this.updateConfigurationHash();
  }

  private updateConfigurationHash(): void {
    // Simple hash implementation - in production, use a proper hash function
    const configString = JSON.stringify({
      behaviorSettings: this.behaviorSettings,
      modelSettings: this.modelSettings,
      featureFlags: this.featureFlags,
      qualitySettings: this.qualitySettings,
      optimizationSettings: this.optimizationSettings,
    });

    // Simple hash - in production, use crypto.createHash
    let hash = 0;
    for (let i = 0; i < configString.length; i++) {
      const char = configString.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }

    this.configurationHash = hash.toString(16);
  }

  createSnapshot(): Record<string, any> {
    return {
      version: this.version,
      timestamp: new Date(),
      environment: this.environment,
      behaviorSettings: { ...this.behaviorSettings },
      modelSettings: { ...this.modelSettings },
      featureFlags: { ...this.featureFlags },
      processingLimits: { ...this.processingLimits },
      qualitySettings: { ...this.qualitySettings },
      optimizationSettings: { ...this.optimizationSettings },
      configurationHash: this.configurationHash,
    };
  }

  restoreFromSnapshot(snapshot: Record<string, any>): void {
    this.behaviorSettings = snapshot.behaviorSettings || {};
    this.modelSettings = snapshot.modelSettings || {};
    this.featureFlags = snapshot.featureFlags || {};
    this.processingLimits = snapshot.processingLimits || {};
    this.qualitySettings = snapshot.qualitySettings || {};
    this.optimizationSettings = snapshot.optimizationSettings || {};

    this.updateConfigurationHash();
  }

  getResourceRequirements(): {
    memory: { min: number; recommended: number; max: number };
    cpu: { min: number; recommended: number; max: number };
    storage: { min: number; recommended: number };
    network: { bandwidth: number; latency: number };
  } {
    const baseRequirements = {
      memory: { min: 512, recommended: 2048, max: 8192 },
      cpu: { min: 1, recommended: 2, max: 8 },
      storage: { min: 1024, recommended: 5120 },
      network: { bandwidth: 100, latency: 100 },
    };

    // Adjust based on enabled features
    let memoryMultiplier = 1;
    let cpuMultiplier = 1;

    if (this.featureFlags.real_time_learning) {
      memoryMultiplier *= 1.5;
      cpuMultiplier *= 1.3;
    }

    if (this.featureFlags.multi_modal_support) {
      memoryMultiplier *= 2;
      cpuMultiplier *= 1.5;
    }

    if (this.featureFlags.batch_generation) {
      memoryMultiplier *= 1.8;
      cpuMultiplier *= 2;
    }

    return {
      memory: {
        min: Math.round(baseRequirements.memory.min * memoryMultiplier),
        recommended: Math.round(baseRequirements.memory.recommended * memoryMultiplier),
        max: Math.round(baseRequirements.memory.max * memoryMultiplier),
      },
      cpu: {
        min: Math.round(baseRequirements.cpu.min * cpuMultiplier),
        recommended: Math.round(baseRequirements.cpu.recommended * cpuMultiplier),
        max: Math.round(baseRequirements.cpu.max * cpuMultiplier),
      },
      storage: baseRequirements.storage,
      network: baseRequirements.network,
    };
  }

  generateConfigurationSummary(): {
    basic: {
      name: string;
      version: string;
      environment: DeploymentEnvironment;
      status: ConfigurationStatus;
    };
    capabilities: {
      totalFeatures: number;
      enabledFeatures: number;
      experimentalFeatures: number;
    };
    performance: {
      maxResponseTime: number;
      maxConcurrency: number;
      cachingEnabled: boolean;
      autoScaling: boolean;
    };
    security: {
      authenticationRequired: boolean;
      encryptionEnabled: boolean;
      auditingEnabled: boolean;
    };
    validation: {
      isValid: boolean;
      errorCount: number;
      warningCount: number;
    };
  } {
    const validation = this.validateConfiguration();
    const enabledFeatures = Object.values(this.featureFlags).filter(Boolean).length;
    const totalFeatures = Object.keys(this.featureFlags).length;

    // Count experimental features (assuming they have "experimental" in the name)
    const experimentalFeatures = Object.entries(this.featureFlags).filter(
      ([key, value]) => value && key.includes('experimental')
    ).length;

    return {
      basic: {
        name: this.configurationName,
        version: this.version,
        environment: this.environment,
        status: this.status,
      },
      capabilities: {
        totalFeatures,
        enabledFeatures,
        experimentalFeatures,
      },
      performance: {
        maxResponseTime: this.processingLimits.max_response_time_ms,
        maxConcurrency: this.processingLimits.max_concurrent_requests,
        cachingEnabled: this.optimizationSettings.caching?.enabled || false,
        autoScaling: this.optimizationSettings.resource_optimization?.auto_scaling || false,
      },
      security: {
        authenticationRequired: this.securityConfig.authentication?.required || false,
        encryptionEnabled: this.securityConfig.encryption?.data_at_rest || false,
        auditingEnabled: this.securityConfig.audit?.enabled || false,
      },
      validation: {
        isValid: validation.isValid,
        errorCount: validation.errors.length,
        warningCount: validation.warnings.length,
      },
    };
  }

  isCompatibleWith(otherConfig: AgentConfiguration): boolean {
    // Check critical compatibility factors
    if (this.environment !== otherConfig.environment) return false;
    if (this.modelSettings.primary_model !== otherConfig.modelSettings.primary_model) return false;

    // Check feature flag compatibility
    const criticalFeatures = ['collaboration_mode', 'real_time_learning', 'multi_modal_support'];
    for (const feature of criticalFeatures) {
      if (
        this.featureFlags[feature as keyof typeof this.featureFlags] !==
        otherConfig.featureFlags[feature as keyof typeof this.featureFlags]
      ) {
        return false;
      }
    }

    return true;
  }

  migrate(targetVersion: string): void {
    // Configuration migration logic would go here
    // This is a simplified example
    if (this.version === '1.0.0' && targetVersion === '2.0.0') {
      // Example migration: add new feature flags
      this.featureFlags = {
        ...this.featureFlags,
        advanced_reasoning: false,
        neural_style_transfer: false,
      };
    }

    this.version = targetVersion;
    this.updateConfigurationHash();
  }
}
