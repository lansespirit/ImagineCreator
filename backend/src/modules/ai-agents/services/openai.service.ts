import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';
import {
  ImageGenerationRequest,
  ImageGenerationResponse,
} from '../interfaces/image-generation.interface';
import { Readable } from 'stream';

// Helper function to convert Buffer to Stream for OpenAI API
function bufferToStream(buffer: Buffer): NodeJS.ReadableStream {
  const stream = new Readable();
  stream.push(buffer);
  stream.push(null);
  return stream;
}

@Injectable()
export class OpenAIService {
  private readonly logger = new Logger(OpenAIService.name);
  private readonly openai: OpenAI;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is required');
    }

    this.openai = new OpenAI({
      apiKey: apiKey,
    });
  }

  /**
   * Generate image using OpenAI DALL-E 3
   */
  async generateImage(request: ImageGenerationRequest): Promise<ImageGenerationResponse> {
    try {
      this.logger.log(`Generating image with prompt: ${request.prompt}`);

      const response = await this.openai.images.generate({
        model: request.model || 'dall-e-3',
        prompt: request.prompt,
        size: request.size || '1024x1024',
        quality: request.quality || 'standard',
        style: request.style || 'vivid',
        n: request.n || 1,
        response_format: 'url',
      });

      const imageUrl = response.data?.[0]?.url;
      if (!imageUrl) {
        return {
          success: false,
          error: {
            code: 'NO_IMAGE_URL',
            message: 'No image URL returned from OpenAI',
            details: response,
          },
        };
      }

      this.logger.log(`Successfully generated image: ${imageUrl}`);

      return {
        success: true,
        imageUrl,
        revisedPrompt: response.data?.[0]?.revised_prompt || '',
        metadata: {
          model: request.model || 'dall-e-3',
          size: request.size || '1024x1024',
          quality: request.quality || 'standard',
          style: request.style || 'vivid',
          generatedAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      this.logger.error('Failed to generate image', error);

      return {
        success: false,
        error: {
          code: 'GENERATION_FAILED',
          message: error instanceof Error ? error.message : 'Unknown error',
          details: error,
        },
      };
    }
  }

  /**
   * Generate image variations using OpenAI DALL-E 2
   */
  async generateImageVariations(
    imageBuffer: Buffer,
    request: Partial<ImageGenerationRequest>
  ): Promise<ImageGenerationResponse> {
    try {
      this.logger.log('Generating image variations');

      // Convert Buffer to Stream for OpenAI API
      const imageStream = bufferToStream(imageBuffer);

      // Only support sizes that DALL-E 2 supports for variations
      const supportedSize = ['256x256', '512x512', '1024x1024'].includes(
        request.size || '1024x1024'
      )
        ? (request.size as '256x256' | '512x512' | '1024x1024')
        : '1024x1024';

      const response = await this.openai.images.createVariation({
        image: imageStream as any,
        model: 'dall-e-2', // Only DALL-E 2 supports variations
        size: supportedSize,
        n: request.n || 1,
        response_format: 'url',
      });

      const imageUrl = response.data?.[0]?.url;
      if (!imageUrl) {
        return {
          success: false,
          error: {
            code: 'NO_IMAGE_URL',
            message: 'No image URL returned from OpenAI',
            details: response,
          },
        };
      }

      this.logger.log(`Successfully generated image variation: ${imageUrl}`);

      return {
        success: true,
        imageUrl,
        metadata: {
          model: 'dall-e-2',
          size: supportedSize,
          type: 'variation',
          generatedAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      this.logger.error('Failed to generate image variations', error);

      return {
        success: false,
        error: {
          code: 'VARIATION_FAILED',
          message: error instanceof Error ? error.message : 'Unknown error',
          details: error,
        },
      };
    }
  }

  /**
   * Edit image using OpenAI DALL-E 2
   */
  async editImage(
    imageBuffer: Buffer,
    maskBuffer: Buffer,
    request: ImageGenerationRequest
  ): Promise<ImageGenerationResponse> {
    try {
      this.logger.log(`Editing image with prompt: ${request.prompt}`);

      // Convert Buffers to Streams for OpenAI API
      const imageStream = bufferToStream(imageBuffer);
      const maskStream = bufferToStream(maskBuffer);

      // Only support sizes that DALL-E 2 supports for edits
      const supportedSize = ['256x256', '512x512', '1024x1024'].includes(
        request.size || '1024x1024'
      )
        ? (request.size as '256x256' | '512x512' | '1024x1024')
        : '1024x1024';

      const response = await this.openai.images.edit({
        image: imageStream as any,
        mask: maskStream as any,
        prompt: request.prompt,
        model: 'dall-e-2', // Only DALL-E 2 supports edits
        size: supportedSize,
        n: request.n || 1,
        response_format: 'url',
      });

      const imageUrl = response.data?.[0]?.url;
      if (!imageUrl) {
        return {
          success: false,
          error: {
            code: 'NO_IMAGE_URL',
            message: 'No image URL returned from OpenAI',
            details: response,
          },
        };
      }

      this.logger.log(`Successfully edited image: ${imageUrl}`);

      return {
        success: true,
        imageUrl,
        metadata: {
          model: 'dall-e-2',
          size: supportedSize,
          type: 'edit',
          generatedAt: new Date().toISOString(),
        },
      };
    } catch (error) {
      this.logger.error('Failed to edit image', error);

      return {
        success: false,
        error: {
          code: 'EDIT_FAILED',
          message: error instanceof Error ? error.message : 'Unknown error',
          details: error,
        },
      };
    }
  }

  /**
   * Check if the OpenAI API is available
   */
  async healthCheck(): Promise<boolean> {
    try {
      // Simple API call to check if the service is available
      await this.openai.models.list();
      return true;
    } catch (error) {
      this.logger.error('OpenAI API health check failed', error);
      return false;
    }
  }
}
