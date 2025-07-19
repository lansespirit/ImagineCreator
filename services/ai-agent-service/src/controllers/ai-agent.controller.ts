import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Delete,
  HttpStatus,
  HttpException,
  Logger,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { AIAgentService } from '../services/ai-agent.service';
import { OpenAIService } from '../services/openai.service';
import { ImageGenerationRequest } from '../interfaces/image-generation.interface';
import {
  CreateImageGenerationDto,
  ImageGenerationResponseDto,
  JobStatusDto,
} from '../dto/image-generation.dto';

// Define user type for request
interface AuthenticatedRequest extends Request {
  user?: { id: string };
}

@Controller('ai-agent')
export class AIAgentController {
  private readonly logger = new Logger(AIAgentController.name);

  constructor(
    private readonly aiAgentService: AIAgentService,
    private readonly openaiService: OpenAIService
  ) {}

  /**
   * Generate image directly via API
   */
  @Post('generate-image')
  async generateImage(
    @Body() createImageDto: CreateImageGenerationDto,
    @Req() req: AuthenticatedRequest
  ): Promise<ImageGenerationResponseDto> {
    try {
      this.logger.log(`Image generation request: ${createImageDto.prompt}`);

      const request: ImageGenerationRequest = {
        prompt: createImageDto.prompt,
        model: createImageDto.model || 'dall-e-3',
        size: createImageDto.size || '1024x1024',
        quality: createImageDto.quality || 'standard',
        style: createImageDto.style || 'vivid',
        n: createImageDto.n || 1,
        metadata: {
          userId: req.user?.id || 'anonymous',
          ...createImageDto.metadata,
        },
      };

      const response = await this.openaiService.generateImage(request);

      if (!response.success) {
        throw new HttpException(
          response.error?.message || 'Image generation failed',
          HttpStatus.BAD_REQUEST
        );
      }

      return {
        success: true,
        imageUrl: response.imageUrl!,
        revisedPrompt: response.revisedPrompt || '',
        metadata: response.metadata!,
      };
    } catch (error) {
      this.logger.error('Error generating image', error);

      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        'Internal server error during image generation',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Generate image variations
   */
  @Post('generate-variations')
  async generateVariations(
    @Body() body: { imageBuffer: Buffer; options?: Partial<ImageGenerationRequest> }
  ): Promise<ImageGenerationResponseDto> {
    try {
      this.logger.log('Image variation generation request');

      const response = await this.openaiService.generateImageVariations(
        body.imageBuffer,
        body.options || {}
      );

      if (!response.success) {
        throw new HttpException(
          response.error?.message || 'Image variation generation failed',
          HttpStatus.BAD_REQUEST
        );
      }

      return {
        success: true,
        imageUrl: response.imageUrl!,
        metadata: response.metadata!,
      };
    } catch (error) {
      this.logger.error('Error generating image variations', error);

      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        'Internal server error during image variation generation',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Edit image
   */
  @Post('edit-image')
  async editImage(
    @Body() body: { imageBuffer: Buffer; maskBuffer: Buffer; request: ImageGenerationRequest }
  ): Promise<ImageGenerationResponseDto> {
    try {
      this.logger.log(`Image edit request: ${body.request.prompt}`);

      const response = await this.openaiService.editImage(
        body.imageBuffer,
        body.maskBuffer,
        body.request
      );

      if (!response.success) {
        throw new HttpException(
          response.error?.message || 'Image editing failed',
          HttpStatus.BAD_REQUEST
        );
      }

      return {
        success: true,
        imageUrl: response.imageUrl!,
        metadata: response.metadata!,
      };
    } catch (error) {
      this.logger.error('Error editing image', error);

      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        'Internal server error during image editing',
        HttpStatus.INTERNAL_SERVER_ERROR
      );
    }
  }

  /**
   * Get job status
   */
  @Get('jobs/:jobId')
  async getJobStatus(@Param('jobId') jobId: string): Promise<JobStatusDto> {
    try {
      const job = await this.aiAgentService.getJobStatus(jobId);

      if (!job) {
        throw new HttpException('Job not found', HttpStatus.NOT_FOUND);
      }

      return {
        id: job.id,
        status: job.status,
        createdAt: job.createdAt,
        updatedAt: job.updatedAt,
        completedAt: job.completedAt || new Date(),
        response: job.response
          ? {
              success: job.response.success,
              imageUrl: job.response.imageUrl || '',
              revisedPrompt: job.response.revisedPrompt || '',
              metadata: job.response.metadata || {
                model: '',
                size: '',
                generatedAt: new Date().toISOString(),
              },
              error: job.response.error
                ? {
                    code: job.response.error.code,
                    message: job.response.error.message,
                    details: job.response.error.details,
                  }
                : undefined,
            }
          : undefined,
        error: job.error,
      };
    } catch (error) {
      this.logger.error(`Error getting job status for ${jobId}`, error);

      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException('Internal server error', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * Get user's jobs
   */
  @Get('users/:userId/jobs')
  async getUserJobs(@Param('userId') userId: string): Promise<JobStatusDto[]> {
    try {
      const jobs = await this.aiAgentService.getUserJobs(userId);

      return jobs.map(job => ({
        id: job.id,
        status: job.status,
        createdAt: job.createdAt,
        updatedAt: job.updatedAt,
        completedAt: job.completedAt || new Date(),
        response: job.response
          ? {
              success: job.response.success,
              imageUrl: job.response.imageUrl || '',
              revisedPrompt: job.response.revisedPrompt || '',
              metadata: job.response.metadata || {
                model: '',
                size: '',
                generatedAt: new Date().toISOString(),
              },
              error: job.response.error
                ? {
                    code: job.response.error.code,
                    message: job.response.error.message,
                    details: job.response.error.details,
                  }
                : undefined,
            }
          : undefined,
        error: job.error,
      }));
    } catch (error) {
      this.logger.error(`Error getting jobs for user ${userId}`, error);

      throw new HttpException('Internal server error', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * Cancel job
   */
  @Delete('jobs/:jobId')
  async cancelJob(@Param('jobId') jobId: string): Promise<{ success: boolean }> {
    try {
      const success = await this.aiAgentService.cancelJob(jobId);

      if (!success) {
        throw new HttpException('Job not found or cannot be cancelled', HttpStatus.BAD_REQUEST);
      }

      return { success: true };
    } catch (error) {
      this.logger.error(`Error cancelling job ${jobId}`, error);

      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException('Internal server error', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * Health check
   */
  @Get('health')
  async healthCheck(): Promise<{ status: string; openai: boolean; protocol: boolean }> {
    try {
      return await this.aiAgentService.healthCheck();
    } catch (error) {
      this.logger.error('Health check failed', error);

      throw new HttpException('Service unhealthy', HttpStatus.SERVICE_UNAVAILABLE);
    }
  }

  /**
   * Get agent capabilities
   */
  @Get('capabilities')
  async getCapabilities(): Promise<any> {
    return {
      models: ['dall-e-2', 'dall-e-3'],
      sizes: ['256x256', '512x512', '1024x1024', '1792x1024', '1024x1792'],
      qualities: ['standard', 'hd'],
      styles: ['vivid', 'natural'],
      features: ['image_generation', 'image_editing', 'image_variations', 'prompt_enhancement'],
      maxPromptLength: 4000,
      maxImagesPerRequest: 1,
    };
  }
}
