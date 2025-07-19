import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TagDimensionsMetadata } from '../types/tag-dimensions.types';
import { SearchCriteriaDto } from '../dto/search.dto';

interface AIAnalysisResult {
  searchCriteria: SearchCriteriaDto;
  confidence: number;
  reasoning: string;
  extractedEntities: {
    [key: string]: {
      value: string;
      confidence: number;
      context: string;
    };
  };
}

@Injectable()
export class AIAgentAnalysisService {
  private readonly logger = new Logger(AIAgentAnalysisService.name);

  constructor(private readonly configService: ConfigService) {}

  async analyzeUserRequirements(userInput: string): Promise<AIAnalysisResult> {
    this.logger.debug('Analyzing user requirements:', userInput);

    // In a full implementation, this would use OpenAI GPT or similar
    // For now, implementing rule-based analysis
    const analysis = await this.performRuleBasedAnalysis(userInput);

    return analysis;
  }

  private async performRuleBasedAnalysis(userInput: string): Promise<AIAnalysisResult> {
    const normalizedInput = userInput.toLowerCase();
    const searchCriteria = new SearchCriteriaDto();
    const extractedEntities: AIAnalysisResult['extractedEntities'] = {};
    let confidence = 0.7; // Base confidence for rule-based analysis
    const reasoning: string[] = [];

    // Industry Domain Analysis
    const industryPatterns = {
      gaming: ['game', 'gaming', 'video game', 'rpg', 'mmo', 'fps', 'strategy'],
      advertising: ['ad', 'advertisement', 'marketing', 'commercial', 'brand', 'promotion'],
      film: ['movie', 'film', 'cinema', 'hollywood', 'scene', 'character design'],
      publishing: ['book', 'novel', 'magazine', 'publication', 'cover', 'illustration'],
      architecture: ['building', 'house', 'interior', 'architecture', 'room', 'space'],
      fashion: ['clothing', 'dress', 'fashion', 'style', 'outfit', 'runway'],
    };

    const detectedIndustries = this.detectPatterns(normalizedInput, industryPatterns);
    if (detectedIndustries.length > 0) {
      searchCriteria.industryDomain = detectedIndustries;
      extractedEntities['industry_domain'] = {
        value: detectedIndustries.join(', '),
        confidence: 0.8,
        context: 'Detected from industry-specific keywords',
      };
      reasoning.push(`Detected industry domains: ${detectedIndustries.join(', ')}`);
    }

    // Application Scenario Analysis
    const scenarioPatterns = {
      concept_art: ['concept', 'concept art', 'design', 'ideation', 'exploration'],
      marketing_material: ['marketing', 'promotional', 'campaign', 'social media', 'poster'],
      book_cover: ['book cover', 'cover', 'title', 'novel', 'paperback'],
      game_asset: ['game asset', 'sprite', 'texture', 'ui', 'icon', 'character'],
      web_design: ['website', 'web', 'ui', 'interface', 'landing page'],
      print_media: ['print', 'brochure', 'flyer', 'business card', 'newspaper'],
    };

    const detectedScenarios = this.detectPatterns(normalizedInput, scenarioPatterns);
    if (detectedScenarios.length > 0) {
      searchCriteria.applicationScenario = detectedScenarios;
      extractedEntities['application_scenario'] = {
        value: detectedScenarios.join(', '),
        confidence: 0.8,
        context: 'Detected from usage scenario keywords',
      };
      reasoning.push(`Detected application scenarios: ${detectedScenarios.join(', ')}`);
    }

    // Subject Content Analysis
    const subjectPatterns = {
      character: ['character', 'person', 'human', 'hero', 'villain', 'protagonist'],
      landscape: ['landscape', 'scenery', 'environment', 'nature', 'outdoor', 'vista'],
      cityscape: ['city', 'urban', 'skyline', 'buildings', 'metropolitan', 'downtown'],
      object: ['object', 'item', 'product', 'tool', 'weapon', 'artifact'],
      animal: ['animal', 'creature', 'beast', 'pet', 'wildlife', 'dragon'],
      abstract: ['abstract', 'pattern', 'texture', 'geometric', 'artistic', 'creative'],
    };

    const detectedSubjects = this.detectPatterns(normalizedInput, subjectPatterns);
    if (detectedSubjects.length > 0) {
      searchCriteria.subjectContent = detectedSubjects;
      extractedEntities['subject_content'] = {
        value: detectedSubjects.join(', '),
        confidence: 0.9,
        context: 'Detected from subject matter keywords',
      };
      reasoning.push(`Detected subject content: ${detectedSubjects.join(', ')}`);
    }

    // Artistic Style Analysis
    const stylePatterns = {
      realistic: ['realistic', 'photorealistic', 'lifelike', 'natural', 'detailed'],
      abstract: ['abstract', 'surreal', 'conceptual', 'non-representational'],
      cyberpunk: ['cyberpunk', 'neon', 'futuristic', 'tech', 'digital', 'dystopian'],
      fantasy: ['fantasy', 'magical', 'mythical', 'enchanted', 'mystical'],
      minimalist: ['minimalist', 'simple', 'clean', 'basic', 'sparse'],
      vintage: ['vintage', 'retro', 'classic', 'old-fashioned', 'nostalgic'],
    };

    const detectedStyles = this.detectPatterns(normalizedInput, stylePatterns);
    if (detectedStyles.length > 0) {
      searchCriteria.artisticStyle = detectedStyles;
      extractedEntities['artistic_style'] = {
        value: detectedStyles.join(', '),
        confidence: 0.85,
        context: 'Detected from artistic style keywords',
      };
      reasoning.push(`Detected artistic styles: ${detectedStyles.join(', ')}`);
    }

    // Technical Parameters Analysis
    const techPatterns = {
      '4k': ['4k', 'ultra hd', 'high resolution', 'detailed'],
      hdr: ['hdr', 'high dynamic range', 'bright', 'contrast'],
      oil_painting: ['oil painting', 'painted', 'brush strokes', 'traditional'],
      digital_art: ['digital', 'cgi', 'rendered', 'computer generated'],
      watercolor: ['watercolor', 'painted', 'soft', 'fluid'],
      sketch: ['sketch', 'drawing', 'pencil', 'line art'],
    };

    const detectedTech = this.detectPatterns(normalizedInput, techPatterns);
    if (detectedTech.length > 0) {
      searchCriteria.technicalParameters = detectedTech;
      extractedEntities['technical_parameters'] = {
        value: detectedTech.join(', '),
        confidence: 0.75,
        context: 'Detected from technical specification keywords',
      };
      reasoning.push(`Detected technical parameters: ${detectedTech.join(', ')}`);
    }

    // Emotional Atmosphere Analysis
    const atmospherePatterns = {
      dark: ['dark', 'gloomy', 'mysterious', 'shadowy', 'somber'],
      cheerful: ['cheerful', 'happy', 'bright', 'joyful', 'uplifting'],
      dramatic: ['dramatic', 'intense', 'powerful', 'striking', 'bold'],
      peaceful: ['peaceful', 'calm', 'serene', 'tranquil', 'relaxing'],
      mysterious: ['mysterious', 'enigmatic', 'cryptic', 'hidden', 'secret'],
      energetic: ['energetic', 'dynamic', 'vibrant', 'lively', 'active'],
    };

    const detectedAtmosphere = this.detectPatterns(normalizedInput, atmospherePatterns);
    if (detectedAtmosphere.length > 0) {
      searchCriteria.emotionalAtmosphere = detectedAtmosphere;
      extractedEntities['emotional_atmosphere'] = {
        value: detectedAtmosphere.join(', '),
        confidence: 0.8,
        context: 'Detected from emotional/atmospheric keywords',
      };
      reasoning.push(`Detected emotional atmosphere: ${detectedAtmosphere.join(', ')}`);
    }

    // Generation Model Analysis
    const modelPatterns = {
      midjourney: ['midjourney', 'mj', 'discord bot'],
      'dall-e': ['dall-e', 'dalle', 'openai'],
      stable_diffusion: ['stable diffusion', 'sd', 'diffusion model'],
      adobe_firefly: ['adobe firefly', 'firefly', 'adobe'],
      leonardo: ['leonardo', 'leonardo ai'],
    };

    const detectedModels = this.detectPatterns(normalizedInput, modelPatterns);
    if (detectedModels.length > 0) {
      searchCriteria.generationModel = detectedModels;
      extractedEntities['generation_model'] = {
        value: detectedModels.join(', '),
        confidence: 0.9,
        context: 'Detected from AI model references',
      };
      reasoning.push(`Detected generation models: ${detectedModels.join(', ')}`);
    }

    // Adjust confidence based on number of detected entities
    const entityCount = Object.keys(extractedEntities).length;
    if (entityCount >= 3) {
      confidence = Math.min(confidence + 0.2, 1.0);
    } else if (entityCount >= 2) {
      confidence = Math.min(confidence + 0.1, 1.0);
    }

    return {
      searchCriteria,
      confidence,
      reasoning: reasoning.join('; '),
      extractedEntities,
    };
  }

  private detectPatterns(input: string, patterns: Record<string, string[]>): string[] {
    const detected: string[] = [];

    for (const [key, keywords] of Object.entries(patterns)) {
      for (const keyword of keywords) {
        if (input.includes(keyword)) {
          detected.push(key);
          break; // Only add each pattern once
        }
      }
    }

    return detected;
  }

  // Enhanced analysis with context understanding
  async analyzeWithContext(
    userInput: string,
    context?: {
      previousSearches?: string[];
      userPreferences?: TagDimensionsMetadata;
    }
  ): Promise<AIAnalysisResult> {
    const baseAnalysis = await this.analyzeUserRequirements(userInput);

    if (context) {
      // Enhance with contextual information
      if (context.userPreferences) {
        this.enhanceWithUserPreferences(baseAnalysis, context.userPreferences);
      }

      if (context.previousSearches) {
        this.enhanceWithSearchHistory(baseAnalysis, context.previousSearches);
      }
    }

    return baseAnalysis;
  }

  private enhanceWithUserPreferences(
    analysis: AIAnalysisResult,
    preferences: TagDimensionsMetadata
  ): void {
    // Boost confidence for preferred dimensions
    const dimensions = [
      'industryDomain',
      'applicationScenario',
      'subjectContent',
      'artisticStyle',
      'technicalParameters',
      'emotionalAtmosphere',
      'generationModel',
    ] as const;

    for (const dimension of dimensions) {
      if (preferences[dimension] && preferences[dimension]!.length > 0) {
        if (analysis.searchCriteria[dimension]) {
          analysis.confidence = Math.min(analysis.confidence + 0.05, 1.0);
        }
      }
    }
  }

  private enhanceWithSearchHistory(analysis: AIAnalysisResult, history: string[]): void {
    // Analyze search history for patterns
    const historyText = history.join(' ').toLowerCase();

    // Check for recurring themes
    const recurringPatterns = this.detectPatterns(historyText, {
      gaming: ['game', 'gaming', 'character'],
      fantasy: ['fantasy', 'magical', 'dragon'],
      portrait: ['portrait', 'character', 'face'],
    });

    if (recurringPatterns.length > 0) {
      analysis.confidence = Math.min(analysis.confidence + 0.03, 1.0);
    }
  }
}
