/**
 * @fileoverview Template and content management enumerations
 *
 * Defines template categories, statuses, content ratings, and version control
 * enums for the template management system.
 *
 * @version 1.0.0
 * @domain Templates
 */

/**
 * Template categories for content organization
 */
export enum TemplateCategory {
  BUSINESS = 'BUSINESS',
  PERSONAL = 'PERSONAL',
  ARTISTIC = 'ARTISTIC',
  TECHNICAL = 'TECHNICAL',
  MARKETING = 'MARKETING',
  EDUCATIONAL = 'EDUCATIONAL',
  ENTERTAINMENT = 'ENTERTAINMENT',
  PHOTOGRAPHY = 'PHOTOGRAPHY',
  DESIGN = 'DESIGN',
  ARCHITECTURE = 'ARCHITECTURE',
}

/**
 * Template status for lifecycle management
 */
export enum TemplateStatus {
  DRAFT = 'DRAFT',
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  ARCHIVED = 'ARCHIVED',
  PENDING_REVIEW = 'PENDING_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  DEPRECATED = 'DEPRECATED',
}

/**
 * Image enhancement types for processing
 */
export enum EnhancementType {
  UPSCALE = 'UPSCALE',
  DENOISE = 'DENOISE',
  SHARPEN = 'SHARPEN',
  COLOR_CORRECTION = 'COLOR_CORRECTION',
  BRIGHTNESS_ADJUSTMENT = 'BRIGHTNESS_ADJUSTMENT',
  CONTRAST_ENHANCEMENT = 'CONTRAST_ENHANCEMENT',
  SATURATION_BOOST = 'SATURATION_BOOST',
  BACKGROUND_REMOVAL = 'BACKGROUND_REMOVAL',
  STYLE_TRANSFER = 'STYLE_TRANSFER',
  ARTIFACT_REMOVAL = 'ARTIFACT_REMOVAL',
}

/**
 * Content rating for appropriateness
 */
export enum ContentRating {
  GENERAL = 'GENERAL',
  TEEN = 'TEEN',
  MATURE = 'MATURE',
  ADULT = 'ADULT',
  RESTRICTED = 'RESTRICTED',
  UNRATED = 'UNRATED',
}

/**
 * Tag status for content organization
 */
export enum TagStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  PENDING = 'PENDING',
  DEPRECATED = 'DEPRECATED',
}

/**
 * Version change types for template versioning
 */
export enum VersionChangeType {
  MAJOR = 'MAJOR',
  MINOR = 'MINOR',
  PATCH = 'PATCH',
  CONTENT_UPDATE = 'CONTENT_UPDATE',
  METADATA_UPDATE = 'METADATA_UPDATE',
  BUG_FIX = 'BUG_FIX',
  PERFORMANCE_IMPROVEMENT = 'PERFORMANCE_IMPROVEMENT',
}
