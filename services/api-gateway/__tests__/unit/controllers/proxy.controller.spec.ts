import { Test, TestingModule } from '@nestjs/testing';
import { ProxyController } from '../../../src/controllers/proxy.controller';
import { ProxyService } from '../../../src/services/proxy.service';
import { Request, Response } from 'express';

describe('ProxyController', () => {
  let controller: ProxyController;
  let proxyService: ProxyService;

  const mockProxyService = {
    proxyRequest: jest.fn(),
    healthCheck: jest.fn(),
  };

  const mockRequest: Partial<Request> = {
    method: 'GET',
    path: '/users/profile',
    headers: {},
    query: {},
    body: {},
  };

  const mockResponse: Partial<Response> = {
    status: jest.fn().mockReturnThis(),
    send: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProxyController],
      providers: [
        {
          provide: ProxyService,
          useValue: mockProxyService,
        },
      ],
    }).compile();

    controller = module.get<ProxyController>(ProxyController);
    proxyService = module.get<ProxyService>(ProxyService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getHealth', () => {
    it('should return health status with services information', async () => {
      // Arrange
      const mockServiceHealth = {
        'user-service': { status: 'healthy', responseTime: 100 },
        'template-service': { status: 'healthy', responseTime: 150 },
        'ai-agent-service': { status: 'unhealthy', error: 'Connection refused' },
      };

      jest.spyOn(proxyService, 'healthCheck').mockResolvedValue(mockServiceHealth);

      // Act
      const result = await controller.getHealth();

      // Assert
      expect(result).toEqual({
        status: 'OK',
        timestamp: expect.any(String),
        services: mockServiceHealth,
      });

      expect(proxyService.healthCheck).toHaveBeenCalledTimes(1);
      expect(new Date(result.timestamp)).toBeInstanceOf(Date);
    });

    it('should handle health check service errors', async () => {
      // Arrange
      jest.spyOn(proxyService, 'healthCheck').mockRejectedValue(new Error('Health check failed'));

      // Act & Assert
      await expect(controller.getHealth()).rejects.toThrow('Health check failed');
    });
  });

  describe('User Service Proxy Routes', () => {
    it('should proxy to user service base route', async () => {
      // Arrange
      jest.spyOn(proxyService, 'proxyRequest').mockResolvedValue(undefined);

      // Act
      await controller.proxyToUserServiceBase(mockRequest as Request, mockResponse as Response);

      // Assert
      expect(proxyService.proxyRequest).toHaveBeenCalledWith(
        'user-service',
        mockRequest,
        mockResponse
      );
    });

    it('should proxy to user service nested routes', async () => {
      // Arrange
      const nestedRequest = { ...mockRequest, path: '/users/profile/settings' };
      jest.spyOn(proxyService, 'proxyRequest').mockResolvedValue(undefined);

      // Act
      await controller.proxyToUserService(nestedRequest as Request, mockResponse as Response);

      // Assert
      expect(proxyService.proxyRequest).toHaveBeenCalledWith(
        'user-service',
        nestedRequest,
        mockResponse
      );
    });

    it('should handle proxy errors for user service', async () => {
      // Arrange
      jest.spyOn(proxyService, 'proxyRequest').mockRejectedValue(new Error('Proxy failed'));

      // Act & Assert
      await expect(
        controller.proxyToUserServiceBase(mockRequest as Request, mockResponse as Response)
      ).rejects.toThrow('Proxy failed');
    });
  });

  describe('AI Agent Service Proxy Routes', () => {
    it('should proxy to AI agent service base route', async () => {
      // Arrange
      const aiAgentRequest = { ...mockRequest, path: '/ai-agents' };
      jest.spyOn(proxyService, 'proxyRequest').mockResolvedValue(undefined);

      // Act
      await controller.proxyToAiAgentServiceBase(
        aiAgentRequest as Request,
        mockResponse as Response
      );

      // Assert
      expect(proxyService.proxyRequest).toHaveBeenCalledWith(
        'ai-agent-service',
        aiAgentRequest,
        mockResponse
      );
    });

    it('should proxy to AI agent service nested routes', async () => {
      // Arrange
      const nestedRequest = { ...mockRequest, path: '/ai-agents/analyze' };
      jest.spyOn(proxyService, 'proxyRequest').mockResolvedValue(undefined);

      // Act
      await controller.proxyToAiAgentService(nestedRequest as Request, mockResponse as Response);

      // Assert
      expect(proxyService.proxyRequest).toHaveBeenCalledWith(
        'ai-agent-service',
        nestedRequest,
        mockResponse
      );
    });
  });

  describe('Template Service Proxy Routes', () => {
    it('should proxy to template service base route', async () => {
      // Arrange
      const templateRequest = { ...mockRequest, path: '/templates' };
      jest.spyOn(proxyService, 'proxyRequest').mockResolvedValue(undefined);

      // Act
      await controller.proxyToTemplateServiceBase(
        templateRequest as Request,
        mockResponse as Response
      );

      // Assert
      expect(proxyService.proxyRequest).toHaveBeenCalledWith(
        'template-service',
        templateRequest,
        mockResponse
      );
    });

    it('should proxy to template service nested routes', async () => {
      // Arrange
      const nestedRequest = { ...mockRequest, path: '/templates/search' };
      jest.spyOn(proxyService, 'proxyRequest').mockResolvedValue(undefined);

      // Act
      await controller.proxyToTemplateService(nestedRequest as Request, mockResponse as Response);

      // Assert
      expect(proxyService.proxyRequest).toHaveBeenCalledWith(
        'template-service',
        nestedRequest,
        mockResponse
      );
    });

    it('should handle POST requests to template service', async () => {
      // Arrange
      const postRequest = {
        ...mockRequest,
        method: 'POST',
        path: '/templates/create',
        body: { title: 'New Template', content: 'Template content' },
      };
      jest.spyOn(proxyService, 'proxyRequest').mockResolvedValue(undefined);

      // Act
      await controller.proxyToTemplateService(postRequest as Request, mockResponse as Response);

      // Assert
      expect(proxyService.proxyRequest).toHaveBeenCalledWith(
        'template-service',
        postRequest,
        mockResponse
      );
    });
  });

  describe('Generation Service Proxy Routes', () => {
    it('should proxy to generation service base route', async () => {
      // Arrange
      const generationRequest = { ...mockRequest, path: '/generations' };
      jest.spyOn(proxyService, 'proxyRequest').mockResolvedValue(undefined);

      // Act
      await controller.proxyToGenerationServiceBase(
        generationRequest as Request,
        mockResponse as Response
      );

      // Assert
      expect(proxyService.proxyRequest).toHaveBeenCalledWith(
        'generation-service',
        generationRequest,
        mockResponse
      );
    });

    it('should proxy to generation service nested routes', async () => {
      // Arrange
      const nestedRequest = { ...mockRequest, path: '/generations/status/123' };
      jest.spyOn(proxyService, 'proxyRequest').mockResolvedValue(undefined);

      // Act
      await controller.proxyToGenerationService(nestedRequest as Request, mockResponse as Response);

      // Assert
      expect(proxyService.proxyRequest).toHaveBeenCalledWith(
        'generation-service',
        nestedRequest,
        mockResponse
      );
    });

    it('should handle POST requests to generation service', async () => {
      // Arrange
      const postRequest = {
        ...mockRequest,
        method: 'POST',
        path: '/generations/create',
        body: { templateId: '123', parameters: { style: 'realistic' } },
      };
      jest.spyOn(proxyService, 'proxyRequest').mockResolvedValue(undefined);

      // Act
      await controller.proxyToGenerationService(postRequest as Request, mockResponse as Response);

      // Assert
      expect(proxyService.proxyRequest).toHaveBeenCalledWith(
        'generation-service',
        postRequest,
        mockResponse
      );
    });
  });

  describe('Route Matching', () => {
    it('should match exact service base paths', async () => {
      // Arrange
      const exactPaths = [
        { path: '/users', service: 'user-service' },
        { path: '/templates', service: 'template-service' },
        { path: '/ai-agents', service: 'ai-agent-service' },
        { path: '/generations', service: 'generation-service' },
      ];

      jest.spyOn(proxyService, 'proxyRequest').mockResolvedValue(undefined);

      // Act & Assert
      for (const { path, service } of exactPaths) {
        const request = { ...mockRequest, path };

        if (service === 'user-service') {
          await controller.proxyToUserServiceBase(request as Request, mockResponse as Response);
        } else if (service === 'template-service') {
          await controller.proxyToTemplateServiceBase(request as Request, mockResponse as Response);
        } else if (service === 'ai-agent-service') {
          await controller.proxyToAiAgentServiceBase(request as Request, mockResponse as Response);
        } else if (service === 'generation-service') {
          await controller.proxyToGenerationServiceBase(
            request as Request,
            mockResponse as Response
          );
        }

        expect(proxyService.proxyRequest).toHaveBeenCalledWith(service, request, mockResponse);
      }
    });

    it('should match nested service paths', async () => {
      // Arrange
      const nestedPaths = [
        { path: '/users/profile/edit', service: 'user-service' },
        { path: '/templates/search/advanced', service: 'template-service' },
        { path: '/ai-agents/analyze/image', service: 'ai-agent-service' },
        { path: '/generations/status/progress', service: 'generation-service' },
      ];

      jest.spyOn(proxyService, 'proxyRequest').mockResolvedValue(undefined);

      // Act & Assert
      for (const { path, service } of nestedPaths) {
        const request = { ...mockRequest, path };

        if (service === 'user-service') {
          await controller.proxyToUserService(request as Request, mockResponse as Response);
        } else if (service === 'template-service') {
          await controller.proxyToTemplateService(request as Request, mockResponse as Response);
        } else if (service === 'ai-agent-service') {
          await controller.proxyToAiAgentService(request as Request, mockResponse as Response);
        } else if (service === 'generation-service') {
          await controller.proxyToGenerationService(request as Request, mockResponse as Response);
        }

        expect(proxyService.proxyRequest).toHaveBeenCalledWith(service, request, mockResponse);
      }
    });
  });

  describe('HTTP Method Support', () => {
    it('should support all HTTP methods', async () => {
      // Arrange
      const methods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];
      jest.spyOn(proxyService, 'proxyRequest').mockResolvedValue(undefined);

      // Act & Assert
      for (const method of methods) {
        const request = { ...mockRequest, method, path: '/users/profile' };

        await controller.proxyToUserService(request as Request, mockResponse as Response);

        expect(proxyService.proxyRequest).toHaveBeenCalledWith(
          'user-service',
          request,
          mockResponse
        );
      }

      expect(proxyService.proxyRequest).toHaveBeenCalledTimes(methods.length);
    });
  });

  describe('Error Handling', () => {
    it('should propagate service errors', async () => {
      // Arrange
      const serviceError = new Error('Service is down');
      jest.spyOn(proxyService, 'proxyRequest').mockRejectedValue(serviceError);

      // Act & Assert
      await expect(
        controller.proxyToUserService(mockRequest as Request, mockResponse as Response)
      ).rejects.toThrow('Service is down');
    });

    it('should handle concurrent requests to different services', async () => {
      // Arrange
      jest.spyOn(proxyService, 'proxyRequest').mockResolvedValue(undefined);

      const requests = [
        { request: { ...mockRequest, path: '/users/1' }, method: 'proxyToUserService' },
        { request: { ...mockRequest, path: '/templates/1' }, method: 'proxyToTemplateService' },
        {
          request: { ...mockRequest, path: '/ai-agents/analyze' },
          method: 'proxyToAiAgentService',
        },
      ];

      // Act
      const promises = requests.map(({ request, method }) => {
        if (method === 'proxyToUserService') {
          return controller.proxyToUserService(request as Request, mockResponse as Response);
        } else if (method === 'proxyToTemplateService') {
          return controller.proxyToTemplateService(request as Request, mockResponse as Response);
        } else if (method === 'proxyToAiAgentService') {
          return controller.proxyToAiAgentService(request as Request, mockResponse as Response);
        }
        return Promise.resolve();
      });

      await Promise.all(promises);

      // Assert
      expect(proxyService.proxyRequest).toHaveBeenCalledTimes(3);
    });
  });
});
