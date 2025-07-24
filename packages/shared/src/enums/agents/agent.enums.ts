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
  MODERATOR = 'MODERATOR'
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
  ADVISOR = 'ADVISOR'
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
  PAUSED = 'PAUSED'
}

/**
 * Learning modes for agent adaptation
 */
export enum LearningMode {
  ACTIVE = 'ACTIVE',
  PASSIVE = 'PASSIVE',
  HYBRID = 'HYBRID', 
  DISABLED = 'DISABLED'
}

/**
 * Session types for agent interactions
 */
export enum SessionType {
  SINGLE_TASK = 'SINGLE_TASK',
  MULTI_TASK = 'MULTI_TASK',
  COLLABORATIVE = 'COLLABORATIVE',
  TRAINING = 'TRAINING',
  EVALUATION = 'EVALUATION'
}

/**
 * Interaction modes during sessions
 */
export enum InteractionMode {
  GUIDED = 'GUIDED',
  AUTONOMOUS = 'AUTONOMOUS',
  COLLABORATIVE = 'COLLABORATIVE',
  SUPERVISED = 'SUPERVISED'
}