/**
 * Tag dimension types for flexible metadata structure
 * These types define the structure for storing tags in metadata
 */

export interface TagDimensionsMetadata {
  industryDomain?: string[];        // Industry categories: gaming, marketing, education, etc.
  applicationScenario?: string[];   // Use cases: character_art, landscape, logo_design, etc.
  subjectContent?: string[];        // Content types: portrait, cityscape, abstract, etc.
  artisticStyle?: string[];         // Visual styles: cyberpunk, realistic, minimalist, etc.
  technicalParameters?: string[];   // Technical specs: 4k, hdr, oil_painting, etc.
  emotionalAtmosphere?: string[];   // Mood/feeling: dark, cheerful, mysterious, etc.
  generationModel?: string[];       // AI models: midjourney, dalle, stable_diffusion, etc.
}

export const TAG_DIMENSIONS = {
  INDUSTRY_DOMAIN: 'industryDomain',
  APPLICATION_SCENARIO: 'applicationScenario',
  SUBJECT_CONTENT: 'subjectContent',
  ARTISTIC_STYLE: 'artisticStyle',
  TECHNICAL_PARAMETERS: 'technicalParameters',
  EMOTIONAL_ATMOSPHERE: 'emotionalAtmosphere',
  GENERATION_MODEL: 'generationModel',
} as const;

export type TagDimensionKey = typeof TAG_DIMENSIONS[keyof typeof TAG_DIMENSIONS];

/**
 * Helper function to get tags from metadata
 */
export function getTagsFromMetadata(metadata: Record<string, any>): TagDimensionsMetadata {
  return metadata.tags || {};
}

/**
 * Helper function to set tags in metadata
 */
export function setTagsInMetadata(
  metadata: Record<string, any>,
  tags: TagDimensionsMetadata
): Record<string, any> {
  return {
    ...metadata,
    tags,
  };
}