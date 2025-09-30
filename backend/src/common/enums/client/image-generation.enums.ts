/**
 * @fileoverview Client-facing enums for image generation
 * 
 * These enums are designed to be imported by frontend applications
 * and provide simplified values for UI usage
 * 
 * @version 1.0.0
 * @domain Client
 */

/**
 * OpenAI model types for client use
 */
export enum OpenAIModel {
  DALL_E_3 = 'DALL_E_3',
  DALL_E_2 = 'DALL_E_2',
}

/**
 * Image size options for client use
 */
export enum ImageSize {
  SMALL = 'SMALL',
  MEDIUM = 'MEDIUM',
  LARGE = 'LARGE',
  LANDSCAPE = 'LANDSCAPE',
  PORTRAIT = 'PORTRAIT',
  SQUARE = 'SQUARE',
}

/**
 * Image quality levels for client use
 */
export enum ImageQuality {
  STANDARD = 'STANDARD',
  HD = 'HD',
}

/**
 * Image generation styles for client use
 */
export enum ImageStyle {
  VIVID = 'VIVID',
  NATURAL = 'NATURAL',
}