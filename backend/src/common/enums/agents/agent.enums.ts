/**
 * @fileoverview AI Agent core enumerations
 *
 * Defines agent types, roles, status, and behavioral characteristics
 *
 * @version 1.0.0
 * @domain AI Agents
 */

/**
 * Core agent type classifications
 */
export enum AgentType {
  CREATIVE = 'CREATIVE',
  ANALYTICAL = 'ANALYTICAL',
  COLLABORATIVE = 'COLLABORATIVE',
  SPECIALIZED = 'SPECIALIZED',
  ORCHESTRATOR = 'ORCHESTRATOR',
  MODERATOR = 'MODERATOR',
  IMAGE_GENERATOR = 'IMAGE_GENERATOR',
}

/**
 * Agent role in the system
 */
export enum AgentRole {
  PRIMARY = 'PRIMARY',
  ASSISTANT = 'ASSISTANT',
  SPECIALIST = 'SPECIALIST',
  COORDINATOR = 'COORDINATOR',
  REVIEWER = 'REVIEWER',
  ADVISOR = 'ADVISOR',
}

/**
 * Agent operational status
 */
export enum AgentStatus {
  INITIALIZING = 'INITIALIZING',
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  BUSY = 'BUSY',
  MAINTENANCE = 'MAINTENANCE',
  ERROR = 'ERROR',
  PAUSED = 'PAUSED',
}

/**
 * Learning modes for agent adaptation
 */
export enum LearningMode {
  ACTIVE = 'ACTIVE',
  PASSIVE = 'PASSIVE',
  HYBRID = 'HYBRID',
  DISABLED = 'DISABLED',
}

/**
 * Session types for agent interactions
 */
export enum SessionType {
  SINGLE_TASK = 'SINGLE_TASK',
  MULTI_TASK = 'MULTI_TASK',
  COLLABORATIVE = 'COLLABORATIVE',
  TRAINING = 'TRAINING',
  EVALUATION = 'EVALUATION',
}

/**
 * Interaction modes during sessions
 */
export enum InteractionMode {
  GUIDED = 'GUIDED',
  AUTONOMOUS = 'AUTONOMOUS',
  COLLABORATIVE = 'COLLABORATIVE',
  SUPERVISED = 'SUPERVISED',
}

/**
 * Configuration scope for agent settings
 */
export enum ConfigurationScope {
  GLOBAL = 'GLOBAL',
  USER = 'USER',
  SESSION = 'SESSION',
  TASK = 'TASK',
  ORGANIZATION = 'ORGANIZATION',
  AGENT_SPECIFIC = 'AGENT_SPECIFIC',
  AGENT = 'AGENT',
}

/**
 * Configuration status for tracking changes
 */
export enum ConfigurationStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  PENDING = 'PENDING',
  DEPRECATED = 'DEPRECATED',
  TESTING = 'TESTING',
  ERROR = 'ERROR',
}

/**
 * AI model update types for tracking changes
 */
export enum ModelUpdateType {
  MAJOR_VERSION = 'MAJOR_VERSION',
  MINOR_VERSION = 'MINOR_VERSION',
  PATCH = 'PATCH',
  HOTFIX = 'HOTFIX',
  PARAMETER_TUNING = 'PARAMETER_TUNING',
  TRAINING_DATA = 'TRAINING_DATA',
  CONFIGURATION = 'CONFIGURATION',
  INCREMENTAL = 'INCREMENTAL',
}

/**
 * AI model providers for external services
 */
export enum AIModelProvider {
  OPENAI = 'OPENAI',
  ANTHROPIC = 'ANTHROPIC',
  GOOGLE = 'GOOGLE',
  MICROSOFT = 'MICROSOFT',
  AMAZON = 'AMAZON',
  HUGGING_FACE = 'HUGGING_FACE',
  STABILITY_AI = 'STABILITY_AI',
  MIDJOURNEY = 'MIDJOURNEY',
  REPLICATE = 'REPLICATE',
  CUSTOM = 'CUSTOM',
}
