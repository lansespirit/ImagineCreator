/**
 * @fileoverview Generation image and model enumerations
 *
 * Core enums for image generation, sizing, quality, and AI model selection
 *
 * @version 1.0.0
 * @domain Generation
 */

/**
 * Image formats supported by the generation system
 */
export enum ImageFormat {
  PNG = 'png',
  JPEG = 'jpeg',
  WEBP = 'webp',
}

/**
 * Standard image sizes for generation
 */
export enum ImageSize {
  SMALL = '256x256',
  MEDIUM = '512x512',
  LARGE = '1024x1024',
  SQUARE_1024 = '1024x1024', // Alias for entity compatibility
  PORTRAIT = '1024x1792',
  LANDSCAPE = '1792x1024',
}

/**
 * Image quality levels
 */
export enum ImageQuality {
  STANDARD = 'standard',
  HD = 'hd',
}

/**
 * Image generation styles
 */
export enum ImageStyle {
  VIVID = 'vivid',
  NATURAL = 'natural',
}

/**
 * Types of image generation operations
 */
export enum ImageGenerationType {
  GENERATION = 'generation',
  VARIATION = 'variation',
  EDIT = 'edit',
}
