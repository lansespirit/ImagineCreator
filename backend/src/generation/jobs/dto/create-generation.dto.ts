import { IsArray, IsIn, IsInt, IsNumber, IsObject, IsOptional, IsPositive, IsString, Max, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import type { ModelStrategy } from '../../providers/types';

export class ReferenceImageDto {
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsString()
  imageBase64?: string;

  @IsOptional()
  @IsString()
  maskUrl?: string;

  @IsOptional()
  @IsString()
  maskBase64?: string;
}

export class CreateGenerationDto {
  @IsString()
  prompt!: string;

  @IsOptional()
  @IsString()
  negative_prompt?: string;

  @IsOptional()
  @IsInt()
  @Min(256)
  @Max(4096)
  width?: number;

  @IsOptional()
  @IsInt()
  @Min(256)
  @Max(4096)
  height?: number;

  @IsOptional()
  @IsIn(['standard', 'hd'])
  quality?: 'standard' | 'hd';

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(8)
  count?: number;

  @IsOptional()
  @IsNumber()
  seed?: number;

  @IsOptional()
  @IsNumber()
  cfg_scale?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100)
  steps?: number;

  @IsOptional()
  @IsString()
  style?: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ReferenceImageDto)
  refs?: ReferenceImageDto[];

  @IsOptional()
  @IsObject()
  safety?: { level?: 'strict' | 'standard' | 'off'; allowNSFW?: boolean };

  @IsOptional()
  @IsIn(['auto', 'openai', 'google', 'flux'])
  model_strategy?: ModelStrategy;
}

