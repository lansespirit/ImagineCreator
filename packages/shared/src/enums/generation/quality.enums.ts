/**
 * @fileoverview Quality assessment enumerations
 * 
 * Defines quality dimensions and assessment criteria for 
 * generated content evaluation.
 * 
 * @version 1.0.0
 * @domain Generation Quality
 */

/**
 * Quality assessment dimensions for generated content
 */
export enum QualityDimension {
  TECHNICAL = 'TECHNICAL',
  ARTISTIC = 'ARTISTIC', 
  COMPOSITION = 'COMPOSITION',
  COLOR_HARMONY = 'COLOR_HARMONY',
  CLARITY = 'CLARITY',
  CREATIVITY = 'CREATIVITY',
  PROMPT_ADHERENCE = 'PROMPT_ADHERENCE'
}