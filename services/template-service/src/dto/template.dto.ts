import {
  IsString,
  IsOptional,
  IsArray,
  IsNumber,
  IsBoolean,
  IsUUID,
  IsEnum,
} from 'class-validator';
import { Type } from 'class-transformer';
import { TagDimensionsMetadata } from '../types/tag-dimensions.types';

export class CreateTemplateDto {
  @IsString()
  title!: string;

  @IsString()
  description!: string;

  @IsString()
  promptText!: string;

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  modelCompatibility?: string[];

  @IsOptional()
  @Type(() => Object)
  parameters?: Record<string, any>;

  @IsOptional()
  @Type(() => Object)
  metadata?: Record<string, any>;

  @IsOptional()
  @IsNumber()
  price?: number;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}

export class UpdateTemplateDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  promptText?: string;

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  modelCompatibility?: string[];

  @IsOptional()
  @Type(() => Object)
  parameters?: Record<string, any>;

  @IsOptional()
  @Type(() => Object)
  metadata?: Record<string, any>;

  @IsOptional()
  @IsNumber()
  price?: number;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}

export class TemplateSearchDto {
  @IsOptional()
  @IsString()
  query?: string;

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @Type(() => Object)
  tagsDimensions?: TagDimensionsMetadata;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  modelCompatibility?: string[];

  @IsOptional()
  @IsNumber()
  minPrice?: number;

  @IsOptional()
  @IsNumber()
  maxPrice?: number;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @IsOptional()
  @IsNumber()
  limit?: number;

  @IsOptional()
  @IsNumber()
  offset?: number;

  @IsOptional()
  @IsEnum(['createdAt', 'updatedAt', 'rating', 'usageCount', 'price'])
  sortBy?: 'createdAt' | 'updatedAt' | 'rating' | 'usageCount' | 'price';

  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  sortOrder?: 'ASC' | 'DESC';
}

export class SimilarTemplatesDto {
  @IsString()
  promptText!: string;

  @IsOptional()
  @IsNumber()
  limit?: number;

  @IsOptional()
  @IsNumber()
  threshold?: number;
}

export class UpdateTagsDto {
  @Type(() => Object)
  tagsDimensions!: TagDimensionsMetadata;
}

export class AddTagsDto {
  @IsString()
  dimension!: keyof TagDimensionsMetadata;

  @IsArray()
  @IsString({ each: true })
  tags!: string[];
}

export class RemoveTagsDto {
  @IsString()
  dimension!: keyof TagDimensionsMetadata;

  @IsArray()
  @IsString({ each: true })
  tags!: string[];
}
