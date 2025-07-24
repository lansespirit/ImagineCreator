/**
 * @fileoverview Priority level enumerations  
 * 
 * Defines priority systems used for task scheduling, queue management,
 * and resource allocation across the system.
 * 
 * @version 1.0.0
 * @domain Core System
 */

/**
 * Priority levels used across the system
 */
export enum Priority {
  LOW = 1,
  NORMAL = 2,
  HIGH = 3,
  URGENT = 4,
  CRITICAL = 5
}

/**
 * Generation queue priority levels with system override
 */
export enum QueuePriority {
  BACKGROUND = 0,
  LOW = 1,
  NORMAL = 2,
  HIGH = 3,
  URGENT = 4,
  PREMIUM = 5,
  SYSTEM = 9
}

/**
 * Complexity levels for various operations
 */
export enum ComplexityLevel {
  TRIVIAL = 'trivial',
  SIMPLE = 'simple',
  MODERATE = 'moderate',
  COMPLEX = 'complex',
  EXPERT = 'expert'
}

/**
 * Impact levels for changes and events
 */
export enum ImpactLevel {
  NEGLIGIBLE = 'negligible',
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}