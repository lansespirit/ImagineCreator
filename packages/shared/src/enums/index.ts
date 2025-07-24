/**
 * @fileoverview Unified enum exports for ImagineCreator
 * 
 * This file provides a centralized export point for all system enumerations,
 * organized by domain for better maintainability and discovery.
 * 
 * @version 2.0.0 - Restructured for domain separation
 * @architecture Follows DDD principles with clear domain boundaries
 */

// ============================================================================
// CORE SYSTEM ENUMS
// ============================================================================
export * from './core/status.enums';
export * from './core/priority.enums';
export * from './core/environment.enums';

// ============================================================================
// AI AGENT SYSTEM ENUMS  
// ============================================================================
export * from './agents/capabilities.enums';

// ============================================================================
// LEGACY COMPATIBILITY LAYER
// ============================================================================
// Re-export commonly used enums from the old flat structure
// for backwards compatibility during migration

// Core enums (maintained for compatibility)
export { UserRole, UserStatus, MembershipTier } from '../types/enums';

// Note: Additional domain exports will be added as migration progresses
// TODO: Complete migration of all enums from types/enums.ts to domain structure