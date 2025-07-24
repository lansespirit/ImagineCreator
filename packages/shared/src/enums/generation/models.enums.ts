/**
 * @fileoverview AI model enumerations for generation
 * 
 * Defines available AI models and their configurations
 * 
 * @version 1.0.0
 * @domain Generation
 */

/**
 * OpenAI model identifiers
 */
export enum OpenAIModel {
  DALL_E_2 = 'dall-e-2',
  DALL_E_3 = 'dall-e-3'
}

/**
 * AI Model alias for backward compatibility and entity usage
 */
export const AIModel = OpenAIModel;
export type AIModel = OpenAIModel;