import { IsString, IsOptional, IsEnum, IsNumber, Min, Max, MinLength, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export enum ImageModel {
  DALL_E_2 = 'dall-e-2',
  DALL_E_3 = 'dall-e-3',
}

export enum ImageSize {
  SMALL = '256x256',
  MEDIUM = '512x512',
  LARGE = '1024x1024',
  HD_LANDSCAPE = '1792x1024',
  HD_PORTRAIT = '1024x1792',
}

export enum ImageQuality {
  STANDARD = 'standard',
  HD = 'hd',
}

export enum ImageStyle {
  VIVID = 'vivid',
  NATURAL = 'natural',
}

export class GenerateImageDto {
  @ApiProperty({ 
    description: 'The prompt for image generation',
    minLength: 3,
    maxLength: 4000,
    example: 'A serene landscape with mountains and a lake at sunset'
  })
  @IsString()
  @MinLength(3)
  @MaxLength(4000)
  prompt!: string;

  @ApiPropertyOptional({ 
    description: 'The AI model to use',
    enum: ImageModel,
    default: ImageModel.DALL_E_3
  })
  @IsOptional()
  @IsEnum(ImageModel)
  model?: ImageModel;

  @ApiPropertyOptional({ 
    description: 'The size of the generated image',
    enum: ImageSize,
    default: ImageSize.LARGE
  })
  @IsOptional()
  @IsEnum(ImageSize)
  size?: ImageSize;

  @ApiPropertyOptional({ 
    description: 'The quality of the generated image',
    enum: ImageQuality,
    default: ImageQuality.STANDARD
  })
  @IsOptional()
  @IsEnum(ImageQuality)
  quality?: ImageQuality;

  @ApiPropertyOptional({ 
    description: 'The style of the generated image',
    enum: ImageStyle,
    default: ImageStyle.VIVID
  })
  @IsOptional()
  @IsEnum(ImageStyle)
  style?: ImageStyle;

  @ApiPropertyOptional({ 
    description: 'Number of images to generate',
    minimum: 1,
    maximum: 10,
    default: 1
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(10)
  n?: number;

  @ApiPropertyOptional({ 
    description: 'Template ID to use as base'
  })
  @IsOptional()
  @IsString()
  templateId?: string;
}