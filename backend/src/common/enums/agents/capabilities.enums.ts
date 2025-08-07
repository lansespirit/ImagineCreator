/**
 * @fileoverview AI Agent capability enumerations
 *
 * Defines capability types, proficiency levels, and learning status
 * for the AI agent system capability tracking.
 *
 * @version 1.0.0
 * @domain AI Agents
 */

/**
 * Detailed capability types for agent system
 */
export enum CapabilityType {
  NATURAL_LANGUAGE = 'NATURAL_LANGUAGE',
  IMAGE_PROCESSING = 'IMAGE_PROCESSING',
  TEMPLATE_MANAGEMENT = 'TEMPLATE_MANAGEMENT',
  WORKFLOW_AUTOMATION = 'WORKFLOW_AUTOMATION',
  DATA_ANALYSIS = 'DATA_ANALYSIS',
  QUALITY_CONTROL = 'QUALITY_CONTROL',
  COLLABORATION = 'COLLABORATION',
  OPTIMIZATION = 'OPTIMIZATION',
  MODERATION = 'MODERATION',
  LEARNING = 'LEARNING',
  REASONING = 'REASONING',
  CREATIVE = 'CREATIVE',
}

/**
 * Proficiency levels for agent capabilities
 */
export enum ProficiencyLevel {
  NOVICE = 'NOVICE',
  BASIC = 'BASIC',
  BEGINNER = 'BEGINNER',
  INTERMEDIATE = 'INTERMEDIATE',
  ADVANCED = 'ADVANCED',
  EXPERT = 'EXPERT',
  MASTER = 'MASTER',
}

/**
 * Learning status for agent capabilities
 */
export enum LearningStatus {
  NOT_STARTED = 'NOT_STARTED',
  LEARNING = 'LEARNING',
  PRACTICING = 'PRACTICING',
  STABLE = 'STABLE',
  PROFICIENT = 'PROFICIENT',
  MASTERED = 'MASTERED',
  DECLINED = 'DECLINED',
  REFRESHING = 'REFRESHING',
  ERROR = 'ERROR',
}
