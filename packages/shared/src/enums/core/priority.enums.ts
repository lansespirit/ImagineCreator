/**
 * @fileoverview Priority level enumerations
 *
 * Defines priority systems used for task scheduling, queue management,
 * and resource allocation across the system.
 *
 * @version 2.0.0 - Consolidated priority system documentation
 * @domain Core System
 */

/**
 * General priority levels used across the system
 * NOTE: This is the base priority system. Other domains have specialized variants:
 * - QueuePriority: Numeric priorities for generation queues (0-9)
 * - ProcessingPriority: String priorities for AI agents (maps to this)
 * - EventPriority: String priorities for analytics events (maps to this)
 */
export enum Priority {
  LOW = 1,
  NORMAL = 2,
  HIGH = 3,
  URGENT = 4,
  CRITICAL = 5,
}

/**
 * Generation queue priority levels with system override
 * NOTE: Specialized numeric priority system for queue ordering
 * Maps to Priority enum: LOW=1, NORMAL=2, HIGH=3, URGENT=4, PREMIUM=5, SYSTEM=9
 */
export enum QueuePriority {
  BACKGROUND = 0,
  LOW = 1,
  NORMAL = 2,
  HIGH = 3,
  URGENT = 4,
  PREMIUM = 5,
  SYSTEM = 9,
}

/**
 * Complexity levels for various operations
 */
export enum ComplexityLevel {
  TRIVIAL = 'TRIVIAL',
  SIMPLE = 'SIMPLE',
  MODERATE = 'MODERATE',
  COMPLEX = 'COMPLEX',
  EXPERT = 'EXPERT',
}

/**
 * Processing priority levels for AI agents and workflows
 * NOTE: Maps to Priority enum values for consistency
 * LOW -> Priority.LOW, NORMAL -> Priority.NORMAL, etc.
 */
export enum ProcessingPriority {
  LOW = 'LOW',
  NORMAL = 'NORMAL',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
  CRITICAL = 'CRITICAL',
}

/**
 * Priority conversion utilities for cross-system compatibility
 */
export const PriorityConverters = {
  /**
   * Convert ProcessingPriority to numeric Priority
   */
  processingToNumeric(processingPriority: ProcessingPriority): Priority {
    const mapping: Record<ProcessingPriority, Priority> = {
      [ProcessingPriority.LOW]: Priority.LOW,
      [ProcessingPriority.NORMAL]: Priority.NORMAL,
      [ProcessingPriority.HIGH]: Priority.HIGH,
      [ProcessingPriority.URGENT]: Priority.URGENT,
      [ProcessingPriority.CRITICAL]: Priority.CRITICAL,
    };
    return mapping[processingPriority];
  },

  /**
   * Convert Priority to QueuePriority
   */
  numericToQueue(priority: Priority): QueuePriority {
    const mapping: Record<Priority, QueuePriority> = {
      [Priority.LOW]: QueuePriority.LOW,
      [Priority.NORMAL]: QueuePriority.NORMAL,
      [Priority.HIGH]: QueuePriority.HIGH,
      [Priority.URGENT]: QueuePriority.URGENT,
      [Priority.CRITICAL]: QueuePriority.PREMIUM,
    };
    return mapping[priority];
  },

  /**
   * Convert QueuePriority to Priority (lossy for BACKGROUND and SYSTEM)
   */
  queueToNumeric(queuePriority: QueuePriority): Priority {
    const mapping: Record<QueuePriority, Priority> = {
      [QueuePriority.BACKGROUND]: Priority.LOW,
      [QueuePriority.LOW]: Priority.LOW,
      [QueuePriority.NORMAL]: Priority.NORMAL,
      [QueuePriority.HIGH]: Priority.HIGH,
      [QueuePriority.URGENT]: Priority.URGENT,
      [QueuePriority.PREMIUM]: Priority.CRITICAL,
      [QueuePriority.SYSTEM]: Priority.CRITICAL,
    };
    return mapping[queuePriority];
  },
};

// ImpactLevel removed - was duplicate of ErrorSeverity/SecurityLevel and unused in entities
