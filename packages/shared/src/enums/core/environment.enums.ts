/**
 * @fileoverview Environment and deployment enumerations
 *
 * Defines environment types and deployment-related constants
 * used for configuration and feature flagging.
 *
 * @version 1.0.0
 * @domain Core System
 */

/**
 * Environment types for deployment contexts
 */
export enum CoreEnvironment {
  DEVELOPMENT = 'development',
  TESTING = 'testing',
  STAGING = 'staging',
  PRODUCTION = 'production',
}

// Alias for backward compatibility
export const Environment = CoreEnvironment;

/**
 * Time units for durations and scheduling
 */
export enum TimeUnit {
  MILLISECOND = 'millisecond',
  SECOND = 'second',
  MINUTE = 'minute',
  HOUR = 'hour',
  DAY = 'day',
  WEEK = 'week',
  MONTH = 'month',
  QUARTER = 'quarter',
  YEAR = 'year',
}
