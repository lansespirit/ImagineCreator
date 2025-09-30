import { IsArray, IsIn, IsInt, IsNumber, IsObject, IsOptional, IsString, Max, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class EditImageDto {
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

export class BaseEditVariationDto {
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
  @IsObject()
  safety?: { level?: 'strict' | 'standard' | 'off'; allowNSFW?: boolean };
}

export class CreateEditDto extends BaseEditVariationDto {
  @ValidateNested()
  @Type(() => EditImageDto)
  image!: EditImageDto;
}

export class CreateVariationDto extends BaseEditVariationDto {
  @ValidateNested()
  @Type(() => EditImageDto)
  image!: EditImageDto;
}

