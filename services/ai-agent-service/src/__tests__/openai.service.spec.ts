import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { OpenAIService } from '../services/openai.service';
import { ImageGenerationRequest } from '../interfaces/image-generation.interface';

// Mock OpenAI SDK
const mockOpenAI = {
  images: {
    generate: jest.fn(),
    createVariation: jest.fn(),
    edit: jest.fn(),
  },
  models: {
    list: jest.fn(),
  },
};

jest.mock('openai', () => {
  return jest.fn().mockImplementation(() => mockOpenAI);
});

describe('OpenAIService', () => {
  let service: OpenAIService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OpenAIService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn().mockReturnValue('test-api-key'),
          },
        },
      ],
    }).compile();

    service = module.get<OpenAIService>(OpenAIService);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.resetAllMocks();
  });

  describe('Service Initialization', () => {
    it('should be defined', () => {
      expect(service).toBeDefined();
    });

    it('should throw error when API key is missing', async () => {
      const moduleWithoutApiKey: TestingModule = await Test.createTestingModule({
        providers: [
          OpenAIService,
          {
            provide: ConfigService,
            useValue: {
              get: jest.fn().mockReturnValue(undefined),
            },
          },
        ],
      }).compile();

      expect(() => {
        moduleWithoutApiKey.get<OpenAIService>(OpenAIService);
      }).toThrow('OPENAI_API_KEY is required');
    });
  });

  describe('Image Generation', () => {
    it('should generate image successfully', async () => {
      const mockResponse = {
        data: [
          {
            url: 'https://example.com/image.png',
            revised_prompt: 'A beautiful sunset over mountains, highly detailed',
          },
        ],
      };

      mockOpenAI.images.generate.mockResolvedValue(mockResponse);

      const request: ImageGenerationRequest = {
        prompt: 'A beautiful sunset over mountains',
        model: 'dall-e-3',
        size: '1024x1024',
        quality: 'standard',
        style: 'vivid',
        n: 1,
      };

      const result = await service.generateImage(request);

      expect(result.success).toBe(true);
      expect(result.imageUrl).toBe('https://example.com/image.png');
      expect(result.revisedPrompt).toBe('A beautiful sunset over mountains, highly detailed');
      expect(result.metadata).toEqual({
        model: 'dall-e-3',
        size: '1024x1024',
        quality: 'standard',
        style: 'vivid',
        generatedAt: expect.any(String),
      });
    });

    it('should handle API errors gracefully', async () => {
      mockOpenAI.images.generate.mockRejectedValue(new Error('API Error'));

      const request: ImageGenerationRequest = {
        prompt: 'A beautiful sunset over mountains',
      };

      const result = await service.generateImage(request);

      expect(result.success).toBe(false);
      expect(result.error).toEqual({
        code: 'GENERATION_FAILED',
        message: 'API Error',
        details: expect.any(Error),
      });
    });

    it('should handle missing image URL in response', async () => {
      const mockResponse = {
        data: [{}], // No URL in response
      };

      mockOpenAI.images.generate.mockResolvedValue(mockResponse);

      const request: ImageGenerationRequest = {
        prompt: 'A beautiful sunset over mountains',
      };

      const result = await service.generateImage(request);

      expect(result.success).toBe(false);
      expect(result.error?.message).toBe('No image URL returned from OpenAI');
    });

    it('should use default parameters when not provided', async () => {
      const mockResponse = {
        data: [
          {
            url: 'https://example.com/image.png',
          },
        ],
      };

      mockOpenAI.images.generate.mockResolvedValue(mockResponse);

      const request: ImageGenerationRequest = {
        prompt: 'A beautiful sunset over mountains',
      };

      await service.generateImage(request);

      expect(mockOpenAI.images.generate).toHaveBeenCalledWith({
        model: 'dall-e-3',
        prompt: 'A beautiful sunset over mountains',
        size: '1024x1024',
        quality: 'standard',
        style: 'vivid',
        n: 1,
        response_format: 'url',
      });
    });
  });

  describe('Image Variations', () => {
    it('should generate image variations successfully', async () => {
      const mockResponse = {
        data: [
          {
            url: 'https://example.com/variation.png',
          },
        ],
      };

      mockOpenAI.images.createVariation.mockResolvedValue(mockResponse);

      const imageBuffer = Buffer.from('fake-image-data');
      const request = { size: '1024x1024' as const };

      const result = await service.generateImageVariations(imageBuffer, request);

      expect(result.success).toBe(true);
      expect(result.imageUrl).toBe('https://example.com/variation.png');
      expect(result.metadata?.type).toBe('variation');
      expect(result.metadata?.model).toBe('dall-e-2');
    });

    it('should handle variation errors gracefully', async () => {
      mockOpenAI.images.createVariation.mockRejectedValue(new Error('Variation Error'));

      const imageBuffer = Buffer.from('fake-image-data');
      const request = {};

      const result = await service.generateImageVariations(imageBuffer, request);

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('VARIATION_FAILED');
      expect(result.error?.message).toBe('Variation Error');
    });
  });

  describe('Image Editing', () => {
    it('should edit image successfully', async () => {
      const mockResponse = {
        data: [
          {
            url: 'https://example.com/edited.png',
          },
        ],
      };

      mockOpenAI.images.edit.mockResolvedValue(mockResponse);

      const imageBuffer = Buffer.from('fake-image-data');
      const maskBuffer = Buffer.from('fake-mask-data');
      const request: ImageGenerationRequest = {
        prompt: 'Add a rainbow to the sky',
        size: '1024x1024',
      };

      const result = await service.editImage(imageBuffer, maskBuffer, request);

      expect(result.success).toBe(true);
      expect(result.imageUrl).toBe('https://example.com/edited.png');
      expect(result.metadata?.type).toBe('edit');
      expect(result.metadata?.model).toBe('dall-e-2');
    });

    it('should handle edit errors gracefully', async () => {
      mockOpenAI.images.edit.mockRejectedValue(new Error('Edit Error'));

      const imageBuffer = Buffer.from('fake-image-data');
      const maskBuffer = Buffer.from('fake-mask-data');
      const request: ImageGenerationRequest = {
        prompt: 'Add a rainbow to the sky',
      };

      const result = await service.editImage(imageBuffer, maskBuffer, request);

      expect(result.success).toBe(false);
      expect(result.error?.code).toBe('EDIT_FAILED');
      expect(result.error?.message).toBe('Edit Error');
    });
  });

  describe('Health Check', () => {
    it('should return true when API is healthy', async () => {
      mockOpenAI.models.list.mockResolvedValue({ data: [] });

      const result = await service.healthCheck();

      expect(result).toBe(true);
    });

    it('should return false when API is unhealthy', async () => {
      mockOpenAI.models.list.mockRejectedValue(new Error('API Error'));

      const result = await service.healthCheck();

      expect(result).toBe(false);
    });
  });

  describe('Parameter Validation', () => {
    it('should handle all supported image sizes', async () => {
      const mockResponse = {
        data: [
          {
            url: 'https://example.com/image.png',
          },
        ],
      };

      mockOpenAI.images.generate.mockResolvedValue(mockResponse);

      const sizes = ['256x256', '512x512', '1024x1024', '1792x1024', '1024x1792'] as const;

      for (const size of sizes) {
        const request: ImageGenerationRequest = {
          prompt: 'Test image',
          size,
        };

        const result = await service.generateImage(request);
        expect(result.success).toBe(true);
      }
    });

    it('should handle different model types', async () => {
      const mockResponse = {
        data: [
          {
            url: 'https://example.com/image.png',
          },
        ],
      };

      mockOpenAI.images.generate.mockResolvedValue(mockResponse);

      const models = ['dall-e-2', 'dall-e-3'] as const;

      for (const model of models) {
        const request: ImageGenerationRequest = {
          prompt: 'Test image',
          model,
        };

        const result = await service.generateImage(request);
        expect(result.success).toBe(true);
      }
    });

    it('should handle different quality settings', async () => {
      const mockResponse = {
        data: [
          {
            url: 'https://example.com/image.png',
          },
        ],
      };

      mockOpenAI.images.generate.mockResolvedValue(mockResponse);

      const qualities = ['standard', 'hd'] as const;

      for (const quality of qualities) {
        const request: ImageGenerationRequest = {
          prompt: 'Test image',
          quality,
        };

        const result = await service.generateImage(request);
        expect(result.success).toBe(true);
      }
    });

    it('should handle different style settings', async () => {
      const mockResponse = {
        data: [
          {
            url: 'https://example.com/image.png',
          },
        ],
      };

      mockOpenAI.images.generate.mockResolvedValue(mockResponse);

      const styles = ['vivid', 'natural'] as const;

      for (const style of styles) {
        const request: ImageGenerationRequest = {
          prompt: 'Test image',
          style,
        };

        const result = await service.generateImage(request);
        expect(result.success).toBe(true);
      }
    });
  });

  describe('Metadata Handling', () => {
    it('should include proper metadata in successful responses', async () => {
      const mockResponse = {
        data: [
          {
            url: 'https://example.com/image.png',
            revised_prompt: 'Enhanced prompt',
          },
        ],
      };

      mockOpenAI.images.generate.mockResolvedValue(mockResponse);

      const request: ImageGenerationRequest = {
        prompt: 'Test image',
        model: 'dall-e-3',
        size: '1024x1024',
        quality: 'hd',
        style: 'natural',
      };

      const result = await service.generateImage(request);

      expect(result.metadata).toEqual({
        model: 'dall-e-3',
        size: '1024x1024',
        quality: 'hd',
        style: 'natural',
        generatedAt: expect.any(String),
      });
    });

    it('should handle metadata in variations', async () => {
      const mockResponse = {
        data: [
          {
            url: 'https://example.com/variation.png',
          },
        ],
      };

      mockOpenAI.images.createVariation.mockResolvedValue(mockResponse);

      const imageBuffer = Buffer.from('fake-image-data');
      const request = { size: '512x512' as const };

      const result = await service.generateImageVariations(imageBuffer, request);

      expect(result.metadata).toEqual({
        model: 'dall-e-2',
        size: '512x512',
        type: 'variation',
        generatedAt: expect.any(String),
      });
    });

    it('should handle metadata in edits', async () => {
      const mockResponse = {
        data: [
          {
            url: 'https://example.com/edited.png',
          },
        ],
      };

      mockOpenAI.images.edit.mockResolvedValue(mockResponse);

      const imageBuffer = Buffer.from('fake-image-data');
      const maskBuffer = Buffer.from('fake-mask-data');
      const request: ImageGenerationRequest = {
        prompt: 'Edit this image',
        size: '256x256',
      };

      const result = await service.editImage(imageBuffer, maskBuffer, request);

      expect(result.metadata).toEqual({
        model: 'dall-e-2',
        size: '256x256',
        type: 'edit',
        generatedAt: expect.any(String),
      });
    });
  });
});
