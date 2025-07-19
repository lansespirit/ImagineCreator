import { IsString, IsOptional, IsInt, IsIn, IsObject, MaxLength, Min, Max } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import {
  OpenAIModel,
  ImageSize,
  ImageQuality,
  ImageStyle,
  ImageGenerationType,
} from '@imagine-creator/shared';

export class CreateImageGenerationDto {
  @IsString()
  @MaxLength(4000, { message: 'Prompt must be less than 4000 characters' })
  prompt!: string;

  @IsOptional()
  @IsIn([OpenAIModel.DALL_E_2, OpenAIModel.DALL_E_3])
  model?: OpenAIModel;

  @IsOptional()
  @IsIn([
    ImageSize.SMALL,
    ImageSize.MEDIUM,
    ImageSize.LARGE,
    ImageSize.PORTRAIT,
    ImageSize.LANDSCAPE,
  ])
  size?: ImageSize;

  @IsOptional()
  @IsIn([ImageQuality.STANDARD, ImageQuality.HD])
  quality?: ImageQuality;

  @IsOptional()
  @IsIn([ImageStyle.VIVID, ImageStyle.NATURAL])
  style?: ImageStyle;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1) // OpenAI API currently limits to 1 image per request
  @Transform(({ value }) => parseInt(value))
  n?: number;

  @IsOptional()
  @IsObject()
  metadata?: {
    userId?: string;
    projectId?: string;
    templateId?: string;
    tags?: string[];
  };
}

export class ImageGenerationResponseDto {
  success!: boolean;
  imageUrl?: string;
  revisedPrompt?: string;
  metadata?: {
    model: string;
    size: string;
    quality?: string;
    style?: string;
    type?: ImageGenerationType;
    generatedAt: string;
    processingTime?: number;
  };
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

export class JobStatusDto {
  id!: string;
  status!: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt!: Date;
  updatedAt!: Date;
  completedAt!: Date;
  response?: ImageGenerationResponseDto;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

export class EnhancePromptDto {
  @IsString()
  @MaxLength(4000, { message: 'Prompt must be less than 4000 characters' })
  prompt!: string;

  @IsOptional()
  @IsString()
  style?: string;

  @IsOptional()
  @IsString()
  mood?: string;

  @IsOptional()
  @IsString()
  artStyle?: string;
}

export class EnhancePromptResponseDto {
  originalPrompt!: string;
  enhancedPrompt!: string;
  suggestions!: string[];
  metadata?: {
    enhancementType: string;
    confidence: number;
    appliedSuggestions: string[];
  };
}

export class AgentMessageDto {
  @IsString()
  userId!: string;

  @IsString()
  @MaxLength(4000, { message: 'Message must be less than 4000 characters' })
  content!: string;

  @IsOptional()
  @IsString()
  conversationId?: string;

  @IsOptional()
  @IsObject()
  metadata?: {
    imageData?: string; // Base64 encoded image
    imageFormat?: string;
    attachments?: any[];
  };
}

export class AgentResponseDto {
  id!: string;
  agentId!: string;
  userId!: string;
  timestamp!: Date;
  type!: string;
  content!: string;
  data?: any;
}

export class ImageEditDto {
  @IsString()
  @MaxLength(4000, { message: 'Prompt must be less than 4000 characters' })
  prompt!: string;

  @IsOptional()
  @IsIn([ImageSize.SMALL, ImageSize.MEDIUM, ImageSize.LARGE])
  size?: ImageSize.SMALL | ImageSize.MEDIUM | ImageSize.LARGE;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1)
  @Transform(({ value }) => parseInt(value))
  n?: number;

  @IsOptional()
  @IsObject()
  metadata?: {
    userId?: string;
    projectId?: string;
    originalImageId?: string;
  };
}

export class ImageVariationDto {
  @IsOptional()
  @IsIn([ImageSize.SMALL, ImageSize.MEDIUM, ImageSize.LARGE])
  size?: ImageSize.SMALL | ImageSize.MEDIUM | ImageSize.LARGE;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1)
  @Transform(({ value }) => parseInt(value))
  n?: number;

  @IsOptional()
  @IsObject()
  metadata?: {
    userId?: string;
    projectId?: string;
    originalImageId?: string;
  };
}

export class BatchImageGenerationDto {
  @IsString({ each: true })
  @MaxLength(4000, { each: true, message: 'Each prompt must be less than 4000 characters' })
  prompts!: string[];

  @IsOptional()
  @IsIn([OpenAIModel.DALL_E_2, OpenAIModel.DALL_E_3])
  model?: OpenAIModel;

  @IsOptional()
  @IsIn([
    ImageSize.SMALL,
    ImageSize.MEDIUM,
    ImageSize.LARGE,
    ImageSize.PORTRAIT,
    ImageSize.LANDSCAPE,
  ])
  size?: ImageSize;

  @IsOptional()
  @IsIn([ImageQuality.STANDARD, ImageQuality.HD])
  quality?: ImageQuality;

  @IsOptional()
  @IsIn([ImageStyle.VIVID, ImageStyle.NATURAL])
  style?: ImageStyle;

  @IsOptional()
  @IsObject()
  metadata?: {
    userId?: string;
    projectId?: string;
    batchId?: string;
  };
}

export class BatchImageGenerationResponseDto {
  batchId!: string;
  totalJobs!: number;
  completedJobs!: number;
  failedJobs!: number;
  results!: ImageGenerationResponseDto[];
  status!: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt!: Date;
  updatedAt!: Date;
}
