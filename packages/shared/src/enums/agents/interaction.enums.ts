/**
 * @fileoverview Agent interaction enumerations
 *
 * Defines interaction types, messaging, and communication patterns
 *
 * @version 1.0.0
 * @domain AI Agents
 */

/**
 * Types of agent interactions
 */
export enum InteractionType {
  QUERY = 'QUERY',
  COMMAND = 'COMMAND',
  FEEDBACK = 'FEEDBACK',
  COLLABORATION = 'COLLABORATION',
  LEARNING = 'LEARNING',
  STATUS_UPDATE = 'STATUS_UPDATE',
}

/**
 * Message sentiment analysis
 */
export enum MessageSentiment {
  POSITIVE = 'POSITIVE',
  NEUTRAL = 'NEUTRAL',
  NEGATIVE = 'NEGATIVE',
  MIXED = 'MIXED',
  UNKNOWN = 'UNKNOWN',
}

/**
 * Intent categories for user messages
 */
export enum IntentCategory {
  GENERATION_REQUEST = 'GENERATION_REQUEST',
  MODIFICATION_REQUEST = 'MODIFICATION_REQUEST',
  INFORMATION_QUERY = 'INFORMATION_QUERY',
  HELP_REQUEST = 'HELP_REQUEST',
  FEEDBACK = 'FEEDBACK',
  COMPLAINT = 'COMPLAINT',
  COMPLIMENT = 'COMPLIMENT',
  GENERAL_CHAT = 'GENERAL_CHAT',
}
