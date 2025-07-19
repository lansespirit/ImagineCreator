import {
  IsOptional,
  IsString,
  IsArray,
  IsNumber,
  IsBoolean,
  IsEnum,
  Min,
  Max,
} from 'class-validator';
import { TagDimensionsMetadata } from '../types/tag-dimensions.types';

export class SearchCriteriaDto {
  @IsOptional()
  @IsString()
  query?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  industryDomain?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  applicationScenario?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  subjectContent?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  artisticStyle?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  technicalParameters?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  emotionalAtmosphere?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  generationModel?: string[];

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  minRating?: number;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @IsOptional()
  @IsString()
  categoryId?: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(100)
  limit?: number = 20;

  @IsOptional()
  @IsNumber()
  @Min(0)
  offset?: number = 0;

  @IsOptional()
  @IsEnum(['relevance', 'rating', 'usage', 'created_at'])
  sortBy?: 'relevance' | 'rating' | 'usage' | 'created_at' = 'relevance';

  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc' = 'desc';
}

export class MatchingWeightsDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  exactMatch?: number = 0.4;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  partialMatch?: number = 0.3;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  semanticSimilarity?: number = 0.2;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1)
  popularityBoost?: number = 0.1;
}

export class SearchResultDto {
  id!: string;
  title!: string;
  description?: string | undefined;
  promptText!: string;
  rating!: number;
  usageCount!: number;
  price!: number;
  tagsDimensions!: TagDimensionsMetadata;
  relevanceScore!: number;
  matchingTags!: {
    dimension: keyof TagDimensionsMetadata;
    tags: string[];
    matchType: 'exact' | 'partial' | 'semantic';
  }[];
  createdAt!: Date;
  creatorId?: string | undefined;
}
