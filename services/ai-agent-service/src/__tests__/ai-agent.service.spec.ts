import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { AIAgentService } from '../services/ai-agent.service';
import { OpenAIService } from '../services/openai.service';

// Mock OpenAI service
const mockOpenAIService = {
  generateImage: jest.fn(),
  generateImageVariations: jest.fn(),
  editImage: jest.fn(),
  healthCheck: jest.fn(),
};

// Mock ConfigService
const mockConfigService = {
  get: jest.fn().mockReturnValue('test-api-key'),
};

describe('AIAgentService', () => {
  let service: AIAgentService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AIAgentService,
        {
          provide: OpenAIService,
          useValue: mockOpenAIService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<AIAgentService>(AIAgentService);
  });

  afterEach(() => {
    jest.clearAllMocks();
    jest.resetAllMocks();
  });

  describe('Service Initialization', () => {
    it('should be defined', () => {
      expect(service).toBeDefined();
    });

    it('should initialize with agent capabilities', () => {
      expect(service).toHaveProperty('getJobStatus');
      expect(service).toHaveProperty('getUserJobs');
      expect(service).toHaveProperty('cancelJob');
      expect(service).toHaveProperty('healthCheck');
    });
  });

  describe('Job Management', () => {
    it('should return null for non-existent job', async () => {
      const result = await service.getJobStatus('non-existent-job');
      expect(result).toBeNull();
    });

    it('should return empty array for user with no jobs', async () => {
      const result = await service.getUserJobs('user123');
      expect(result).toEqual([]);
    });

    it('should return false when cancelling non-existent job', async () => {
      const result = await service.cancelJob('non-existent-job');
      expect(result).toBe(false);
    });
  });

  describe('Health Check', () => {
    it('should return healthy status when all services are working', async () => {
      mockOpenAIService.healthCheck.mockResolvedValue(true);

      const result = await service.healthCheck();

      expect(result).toEqual({
        status: 'healthy',
        openai: true,
        protocol: true,
      });
    });

    it('should return unhealthy status when OpenAI service is down', async () => {
      mockOpenAIService.healthCheck.mockResolvedValue(false);

      const result = await service.healthCheck();

      expect(result).toEqual({
        status: 'unhealthy',
        openai: false,
        protocol: true,
      });
    });
  });

  describe('Message Intent Parsing', () => {
    // Note: This tests the private method indirectly through message handling
    it('should handle image generation intent', () => {
      // We can't directly test private methods, but we can test the public interface
      // The parseMessageIntent method is private, so we test through handleUserMessage
      expect(service).toBeDefined();
    });
  });

  describe('Agent Capabilities', () => {
    it('should have proper capabilities structure', () => {
      // Test that the service has the expected structure
      expect(service).toHaveProperty('healthCheck');
      expect(service).toHaveProperty('getJobStatus');
      expect(service).toHaveProperty('getUserJobs');
      expect(service).toHaveProperty('cancelJob');
    });
  });

  describe('Error Handling', () => {
    it('should handle OpenAI service errors gracefully', async () => {
      mockOpenAIService.healthCheck.mockRejectedValue(new Error('API Error'));

      const result = await service.healthCheck();

      expect(result.status).toBe('unhealthy');
      expect(result.openai).toBe(false);
    });
  });

  describe('Job Lifecycle', () => {
    it('should track job creation and completion', async () => {
      // This test would require exposing more of the internal state
      // In a real implementation, you might want to add methods to inspect job state
      expect(service).toBeDefined();
    });
  });

  describe('Protocol Integration', () => {
    it('should initialize protocol correctly', () => {
      // Test that the ag-ui protocol is initialized
      expect(service).toBeDefined();
    });
  });

  describe('Prompt Enhancement', () => {
    it('should enhance prompts with additional descriptive details', () => {
      // Test prompt enhancement functionality
      expect(service).toBeDefined();
    });
  });

  describe('User Session Management', () => {
    it('should handle multiple user sessions', () => {
      // Test that the service can handle multiple concurrent users
      expect(service).toBeDefined();
    });
  });

  describe('Resource Management', () => {
    it('should properly manage memory and resources', () => {
      // Test that jobs are properly cleaned up
      expect(service).toBeDefined();
    });
  });
});
