import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, HttpStatus } from '@nestjs/common';
import { AIAgentController } from '../controllers/ai-agent.controller';
import { AIAgentService } from '../services/ai-agent.service';
import { OpenAIService } from '../services/openai.service';
import { CreateImageGenerationDto } from '../dto/image-generation.dto';
import { ImageGenerationJob } from '../interfaces/image-generation.interface';

// Mock services
const mockAIAgentService = {
  getJobStatus: jest.fn(),
  getUserJobs: jest.fn(),
  cancelJob: jest.fn(),
  healthCheck: jest.fn(),
};

const mockOpenAIService = {
  generateImage: jest.fn(),
  generateImageVariations: jest.fn(),
  editImage: jest.fn(),
};

describe('AIAgentController', () => {
  let controller: AIAgentController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AIAgentController],
      providers: [
        {
          provide: AIAgentService,
          useValue: mockAIAgentService,
        },
        {
          provide: OpenAIService,
          useValue: mockOpenAIService,
        },
      ],
    }).compile();

    controller = module.get<AIAgentController>(AIAgentController);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.resetAllMocks();
  });

  describe('Controller Initialization', () => {
    it('should be defined', () => {
      expect(controller).toBeDefined();
    });
  });

  describe('generateImage', () => {
    it('should generate image successfully', async () => {
      const createImageDto: CreateImageGenerationDto = {
        prompt: 'A beautiful sunset over mountains',
        model: 'dall-e-3',
        size: '1024x1024',
        quality: 'standard',
        style: 'vivid',
        n: 1,
      };

      const mockResponse = {
        success: true,
        imageUrl: 'https://example.com/image.png',
        revisedPrompt: 'A beautiful sunset over mountains, highly detailed',
        metadata: {
          model: 'dall-e-3',
          size: '1024x1024',
          quality: 'standard',
          style: 'vivid',
          generatedAt: '2023-01-01T00:00:00Z',
        },
      };

      mockOpenAIService.generateImage.mockResolvedValue(mockResponse);

      const mockRequest = {
        user: { id: 'user123' },
      } as any;

      const result = await controller.generateImage(createImageDto, mockRequest);

      expect(result).toEqual({
        success: true,
        imageUrl: 'https://example.com/image.png',
        revisedPrompt: 'A beautiful sunset over mountains, highly detailed',
        metadata: mockResponse.metadata,
      });

      expect(mockOpenAIService.generateImage).toHaveBeenCalledWith({
        prompt: 'A beautiful sunset over mountains',
        model: 'dall-e-3',
        size: '1024x1024',
        quality: 'standard',
        style: 'vivid',
        n: 1,
        metadata: {
          userId: 'user123',
        },
      });
    });

    it('should handle anonymous user', async () => {
      const createImageDto: CreateImageGenerationDto = {
        prompt: 'A beautiful sunset over mountains',
      };

      const mockResponse = {
        success: true,
        imageUrl: 'https://example.com/image.png',
        metadata: {
          model: 'dall-e-3',
          size: '1024x1024',
          quality: 'standard',
          style: 'vivid',
          generatedAt: '2023-01-01T00:00:00Z',
        },
      };

      mockOpenAIService.generateImage.mockResolvedValue(mockResponse);

      const mockRequest = {} as any; // No user in request

      await controller.generateImage(createImageDto, mockRequest);

      expect(mockOpenAIService.generateImage).toHaveBeenCalledWith({
        prompt: 'A beautiful sunset over mountains',
        model: 'dall-e-3',
        size: '1024x1024',
        quality: 'standard',
        style: 'vivid',
        n: 1,
        metadata: {
          userId: 'anonymous',
        },
      });
    });

    it('should handle OpenAI service errors', async () => {
      const createImageDto: CreateImageGenerationDto = {
        prompt: 'A beautiful sunset over mountains',
      };

      const mockResponse = {
        success: false,
        error: {
          code: 'GENERATION_FAILED',
          message: 'API Error',
        },
      };

      mockOpenAIService.generateImage.mockResolvedValue(mockResponse);

      const mockRequest = {
        user: { id: 'user123' },
      } as any;

      await expect(controller.generateImage(createImageDto, mockRequest)).rejects.toThrow(
        HttpException
      );
    });

    it('should handle service exceptions', async () => {
      const createImageDto: CreateImageGenerationDto = {
        prompt: 'A beautiful sunset over mountains',
      };

      mockOpenAIService.generateImage.mockRejectedValue(new Error('Service Error'));

      const mockRequest = {
        user: { id: 'user123' },
      } as any;

      await expect(controller.generateImage(createImageDto, mockRequest)).rejects.toThrow(
        HttpException
      );
    });

    it('should use default values when not provided', async () => {
      const createImageDto: CreateImageGenerationDto = {
        prompt: 'A beautiful sunset over mountains',
      };

      const mockResponse = {
        success: true,
        imageUrl: 'https://example.com/image.png',
        metadata: {
          model: 'dall-e-3',
          size: '1024x1024',
          quality: 'standard',
          style: 'vivid',
          generatedAt: '2023-01-01T00:00:00Z',
        },
      };

      mockOpenAIService.generateImage.mockResolvedValue(mockResponse);

      const mockRequest = {
        user: { id: 'user123' },
      } as any;

      await controller.generateImage(createImageDto, mockRequest);

      expect(mockOpenAIService.generateImage).toHaveBeenCalledWith({
        prompt: 'A beautiful sunset over mountains',
        model: 'dall-e-3',
        size: '1024x1024',
        quality: 'standard',
        style: 'vivid',
        n: 1,
        metadata: {
          userId: 'user123',
        },
      });
    });
  });

  describe('generateVariations', () => {
    it('should generate variations successfully', async () => {
      const requestBody = {
        imageBuffer: Buffer.from('fake-image-data'),
        options: {
          size: '1024x1024' as const,
        },
      };

      const mockResponse = {
        success: true,
        imageUrl: 'https://example.com/variation.png',
        metadata: {
          model: 'dall-e-2',
          size: '1024x1024',
          type: 'variation',
          generatedAt: '2023-01-01T00:00:00Z',
        },
      };

      mockOpenAIService.generateImageVariations.mockResolvedValue(mockResponse);

      const result = await controller.generateVariations(requestBody);

      expect(result).toEqual({
        success: true,
        imageUrl: 'https://example.com/variation.png',
        metadata: mockResponse.metadata,
      });

      expect(mockOpenAIService.generateImageVariations).toHaveBeenCalledWith(
        requestBody.imageBuffer,
        requestBody.options
      );
    });

    it('should handle variation errors', async () => {
      const requestBody = {
        imageBuffer: Buffer.from('fake-image-data'),
        options: {},
      };

      const mockResponse = {
        success: false,
        error: {
          code: 'VARIATION_FAILED',
          message: 'Variation Error',
        },
      };

      mockOpenAIService.generateImageVariations.mockResolvedValue(mockResponse);

      await expect(controller.generateVariations(requestBody)).rejects.toThrow(HttpException);
    });
  });

  describe('editImage', () => {
    it('should edit image successfully', async () => {
      const requestBody = {
        imageBuffer: Buffer.from('fake-image-data'),
        maskBuffer: Buffer.from('fake-mask-data'),
        request: {
          prompt: 'Add a rainbow to the sky',
          size: '1024x1024' as const,
        },
      };

      const mockResponse = {
        success: true,
        imageUrl: 'https://example.com/edited.png',
        metadata: {
          model: 'dall-e-2',
          size: '1024x1024',
          type: 'edit',
          generatedAt: '2023-01-01T00:00:00Z',
        },
      };

      mockOpenAIService.editImage.mockResolvedValue(mockResponse);

      const result = await controller.editImage(requestBody);

      expect(result).toEqual({
        success: true,
        imageUrl: 'https://example.com/edited.png',
        metadata: mockResponse.metadata,
      });

      expect(mockOpenAIService.editImage).toHaveBeenCalledWith(
        requestBody.imageBuffer,
        requestBody.maskBuffer,
        requestBody.request
      );
    });

    it('should handle edit errors', async () => {
      const requestBody = {
        imageBuffer: Buffer.from('fake-image-data'),
        maskBuffer: Buffer.from('fake-mask-data'),
        request: {
          prompt: 'Add a rainbow to the sky',
          size: '1024x1024' as const,
        },
      };

      const mockResponse = {
        success: false,
        error: {
          code: 'EDIT_FAILED',
          message: 'Edit Error',
        },
      };

      mockOpenAIService.editImage.mockResolvedValue(mockResponse);

      await expect(controller.editImage(requestBody)).rejects.toThrow(HttpException);
    });
  });

  describe('getJobStatus', () => {
    it('should return job status successfully', async () => {
      const mockJob: ImageGenerationJob = {
        id: 'job123',
        userId: 'user123',
        request: {
          prompt: 'Test prompt',
        },
        status: 'completed',
        createdAt: new Date('2023-01-01T00:00:00Z'),
        updatedAt: new Date('2023-01-01T00:01:00Z'),
        completedAt: new Date('2023-01-01T00:01:00Z'),
      };

      mockAIAgentService.getJobStatus.mockResolvedValue(mockJob);

      const result = await controller.getJobStatus('job123');

      expect(result).toEqual({
        id: 'job123',
        status: 'completed',
        createdAt: mockJob.createdAt,
        updatedAt: mockJob.updatedAt,
        completedAt: mockJob.completedAt,
        response: undefined,
        error: undefined,
      });

      expect(mockAIAgentService.getJobStatus).toHaveBeenCalledWith('job123');
    });

    it('should handle job not found', async () => {
      mockAIAgentService.getJobStatus.mockResolvedValue(null);

      await expect(controller.getJobStatus('non-existent-job')).rejects.toThrow(HttpException);
    });
  });

  describe('getUserJobs', () => {
    it('should return user jobs successfully', async () => {
      const mockJobs: ImageGenerationJob[] = [
        {
          id: 'job1',
          userId: 'user123',
          request: { prompt: 'Test prompt 1' },
          status: 'completed',
          createdAt: new Date('2023-01-01T00:00:00Z'),
          updatedAt: new Date('2023-01-01T00:01:00Z'),
        },
        {
          id: 'job2',
          userId: 'user123',
          request: { prompt: 'Test prompt 2' },
          status: 'processing',
          createdAt: new Date('2023-01-01T00:02:00Z'),
          updatedAt: new Date('2023-01-01T00:02:00Z'),
        },
      ];

      mockAIAgentService.getUserJobs.mockResolvedValue(mockJobs);

      const result = await controller.getUserJobs('user123');

      expect(result).toHaveLength(2);
      expect(result[0]!.id).toBe('job1');
      expect(result[1]!.id).toBe('job2');

      expect(mockAIAgentService.getUserJobs).toHaveBeenCalledWith('user123');
    });

    it('should return empty array for user with no jobs', async () => {
      mockAIAgentService.getUserJobs.mockResolvedValue([]);

      const result = await controller.getUserJobs('user123');

      expect(result).toEqual([]);
    });
  });

  describe('cancelJob', () => {
    it('should cancel job successfully', async () => {
      mockAIAgentService.cancelJob.mockResolvedValue(true);

      const result = await controller.cancelJob('job123');

      expect(result).toEqual({ success: true });
      expect(mockAIAgentService.cancelJob).toHaveBeenCalledWith('job123');
    });

    it('should handle job not found', async () => {
      mockAIAgentService.cancelJob.mockResolvedValue(false);

      await expect(controller.cancelJob('non-existent-job')).rejects.toThrow(HttpException);
    });
  });

  describe('healthCheck', () => {
    it('should return health status', async () => {
      const mockHealth = {
        status: 'healthy',
        openai: true,
        protocol: true,
      };

      mockAIAgentService.healthCheck.mockResolvedValue(mockHealth);

      const result = await controller.healthCheck();

      expect(result).toEqual(mockHealth);
      expect(mockAIAgentService.healthCheck).toHaveBeenCalled();
    });

    it('should handle unhealthy service', async () => {
      mockAIAgentService.healthCheck.mockRejectedValue(new Error('Service Error'));

      await expect(controller.healthCheck()).rejects.toThrow(HttpException);
    });
  });

  describe('getCapabilities', () => {
    it('should return agent capabilities', async () => {
      const result = await controller.getCapabilities();

      expect(result).toEqual({
        models: ['dall-e-2', 'dall-e-3'],
        sizes: ['256x256', '512x512', '1024x1024', '1792x1024', '1024x1792'],
        qualities: ['standard', 'hd'],
        styles: ['vivid', 'natural'],
        features: ['image_generation', 'image_editing', 'image_variations', 'prompt_enhancement'],
        maxPromptLength: 4000,
        maxImagesPerRequest: 1,
      });
    });
  });

  describe('Error Handling', () => {
    it('should handle internal server errors', async () => {
      const createImageDto: CreateImageGenerationDto = {
        prompt: 'A beautiful sunset over mountains',
      };

      mockOpenAIService.generateImage.mockRejectedValue(new Error('Internal Error'));

      const mockRequest = {
        user: { id: 'user123' },
      } as any;

      await expect(controller.generateImage(createImageDto, mockRequest)).rejects.toThrow(
        HttpException
      );
    });

    it('should preserve HttpException errors', async () => {
      const createImageDto: CreateImageGenerationDto = {
        prompt: 'A beautiful sunset over mountains',
      };

      const httpException = new HttpException('Custom Error', HttpStatus.BAD_REQUEST);
      mockOpenAIService.generateImage.mockRejectedValue(httpException);

      const mockRequest = {
        user: { id: 'user123' },
      } as any;

      await expect(controller.generateImage(createImageDto, mockRequest)).rejects.toThrow(
        httpException
      );
    });
  });
});
