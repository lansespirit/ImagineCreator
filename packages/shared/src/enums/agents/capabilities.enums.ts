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
  NATURAL_LANGUAGE = 'natural_language',
  IMAGE_PROCESSING = 'image_processing',
  TEMPLATE_MANAGEMENT = 'template_management',
  WORKFLOW_AUTOMATION = 'workflow_automation',
  DATA_ANALYSIS = 'data_analysis',
  QUALITY_CONTROL = 'quality_control',
  COLLABORATION = 'collaboration',
  OPTIMIZATION = 'optimization',
  MODERATION = 'moderation',
  LEARNING = 'learning',
  REASONING = 'reasoning',
  CREATIVE = 'creative'
}

/**
 * Proficiency levels for agent capabilities
 */
export enum ProficiencyLevel {
  NOVICE = 'novice',
  BASIC = 'basic',
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  ADVANCED = 'advanced',
  EXPERT = 'expert',
  MASTER = 'master'
}

/**
 * Learning status for agent capabilities
 */
export enum LearningStatus {
  NOT_STARTED = 'not_started',
  LEARNING = 'learning',
  PRACTICING = 'practicing',
  STABLE = 'stable',
  PROFICIENT = 'proficient',
  MASTERED = 'mastered',
  DECLINED = 'declined',
  REFRESHING = 'refreshing'
}