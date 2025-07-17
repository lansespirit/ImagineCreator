import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { BadGatewayException } from '@nestjs/common';
import { ProxyService } from '../../src/services/proxy.service';
import { of, throwError } from 'rxjs';
import { AxiosResponse, AxiosError } from 'axios';

describe('ProxyService', () => {
  let service: ProxyService;
  let httpService: HttpService;
  let configService: ConfigService;

  const mockServices = [
    {
      name: 'user-service',
      url: 'http://localhost:8091',
      prefix: '/users',
      timeout: 30000,
      healthCheck: '/health',
    },
    {
      name: 'template-service',
      url: 'http://localhost:8093',
      prefix: '/templates',
      timeout: 30000,
      healthCheck: '/health',
    },
    {
      name: 'ai-agent-service',
      url: 'http://localhost:8092',
      prefix: '/ai-agents',
      timeout: 30000,
      healthCheck: '/health',
    },
  ];

  const mockRequest = {
    method: 'GET',
    path: '/users/profile',
    headers: {
      'authorization': 'Bearer test-token',
      'content-type': 'application/json',
      'accept': 'application/json',
    },
    query: { limit: '10' },
    body: {},
    get: jest.fn((header: string) => {
      if (header === 'host') return 'localhost:8090';
      return mockRequest.headers[header.toLowerCase()];
    }),
  };

  const mockResponse = {
    status: jest.fn().mockReturnThis(),
    send: jest.fn().mockReturnThis(),
    setHeader: jest.fn().mockReturnThis(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProxyService,
        {
          provide: HttpService,
          useValue: {
            request: jest.fn(),
            get: jest.fn(),
          },
        },
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              if (key === 'gateway.services') {
                return mockServices;
              }
              return undefined;
            }),
          },
        },
      ],
    }).compile();

    service = module.get<ProxyService>(ProxyService);
    httpService = module.get<HttpService>(HttpService);
    configService = module.get<ConfigService>(ConfigService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('proxyRequest', () => {
    it('should successfully proxy GET request to user service', async () => {
      // Arrange
      const mockAxiosResponse: Partial<AxiosResponse> = {
        status: 200,
        data: { id: '1', email: 'test@example.com' },
        headers: { 'content-type': 'application/json' },
      };

      jest.spyOn(httpService, 'request').mockReturnValue(of(mockAxiosResponse as AxiosResponse));

      // Act
      await service.proxyRequest('user-service', mockRequest as any, mockResponse as any);

      // Assert
      expect(httpService.request).toHaveBeenCalledWith({
        method: 'GET',
        url: 'http://localhost:8091/api/users/profile',
        headers: {
          'authorization': 'Bearer test-token',
          'content-type': 'application/json',
          'accept': 'application/json',
          'x-gateway-forwarded': 'true',
          'x-forwarded-host': 'localhost:8090',
        },
        timeout: 30000,
        maxRedirects: 5,
        validateStatus: expect.any(Function),
        params: { limit: '10' },
      });

      expect(mockResponse.setHeader).toHaveBeenCalledWith('content-type', 'application/json');
      expect(mockResponse.status).toHaveBeenCalledWith(200);
      expect(mockResponse.send).toHaveBeenCalledWith({ id: '1', email: 'test@example.com' });
    });

    it('should successfully proxy POST request with body', async () => {
      // Arrange
      const postRequest = {
        ...mockRequest,
        method: 'POST',
        path: '/users/register',
        body: { email: 'new@example.com', password: 'password123' },
      };

      const mockAxiosResponse: Partial<AxiosResponse> = {
        status: 201,
        data: { id: '2', email: 'new@example.com' },
        headers: {},
      };

      jest.spyOn(httpService, 'request').mockReturnValue(of(mockAxiosResponse as AxiosResponse));

      // Act
      await service.proxyRequest('user-service', postRequest as any, mockResponse as any);

      // Assert
      expect(httpService.request).toHaveBeenCalledWith(
        expect.objectContaining({
          method: 'POST',
          url: 'http://localhost:8091/api/users/register',
          data: { email: 'new@example.com', password: 'password123' },
        })
      );

      expect(mockResponse.status).toHaveBeenCalledWith(201);
    });

    it('should throw BadGatewayException for unknown service', async () => {
      // Act & Assert
      await expect(
        service.proxyRequest('unknown-service', mockRequest as any, mockResponse as any)
      ).rejects.toThrow(BadGatewayException);
      
      await expect(
        service.proxyRequest('unknown-service', mockRequest as any, mockResponse as any)
      ).rejects.toThrow('Service unknown-service not found');
    });

    it('should handle service connection errors', async () => {
      // Arrange
      const connectionError = new Error('Connection refused');
      (connectionError as any).code = 'ECONNREFUSED';

      jest.spyOn(httpService, 'request').mockReturnValue(throwError(() => connectionError));

      // Act & Assert
      await expect(
        service.proxyRequest('user-service', mockRequest as any, mockResponse as any)
      ).rejects.toThrow(BadGatewayException);
      
      await expect(
        service.proxyRequest('user-service', mockRequest as any, mockResponse as any)
      ).rejects.toThrow('Service user-service is unavailable');
    });

    it('should forward error responses from services', async () => {
      // Arrange
      const errorResponse = {
        status: 404,
        data: { error: 'User not found' },
      };

      const axiosError = new Error('Request failed') as any;
      axiosError.response = errorResponse;

      jest.spyOn(httpService, 'request').mockReturnValue(throwError(() => axiosError));

      // Act
      await service.proxyRequest('user-service', mockRequest as any, mockResponse as any);

      // Assert
      expect(mockResponse.status).toHaveBeenCalledWith(404);
      expect(mockResponse.send).toHaveBeenCalledWith({ error: 'User not found' });
    });

    it('should handle generic errors', async () => {
      // Arrange
      const genericError = new Error('Something went wrong');
      jest.spyOn(httpService, 'request').mockReturnValue(throwError(() => genericError));

      // Act & Assert
      await expect(
        service.proxyRequest('user-service', mockRequest as any, mockResponse as any)
      ).rejects.toThrow(BadGatewayException);
      
      await expect(
        service.proxyRequest('user-service', mockRequest as any, mockResponse as any)
      ).rejects.toThrow('Proxy error: Something went wrong');
    });

    it('should build correct target URL for nested paths', async () => {
      // Arrange
      const nestedRequest = {
        ...mockRequest,
        path: '/users/profile/settings',
      };

      const mockAxiosResponse: Partial<AxiosResponse> = {
        status: 200,
        data: {},
        headers: {},
      };

      jest.spyOn(httpService, 'request').mockReturnValue(of(mockAxiosResponse as AxiosResponse));

      // Act
      await service.proxyRequest('user-service', nestedRequest as any, mockResponse as any);

      // Assert
      expect(httpService.request).toHaveBeenCalledWith(
        expect.objectContaining({
          url: 'http://localhost:8091/api/users/profile/settings',
        })
      );
    });

    it('should filter out transfer-encoding header', async () => {
      // Arrange
      const mockAxiosResponse: Partial<AxiosResponse> = {
        status: 200,
        data: {},
        headers: {
          'content-type': 'application/json',
          'transfer-encoding': 'chunked',
          'content-length': '100',
        },
      };

      jest.spyOn(httpService, 'request').mockReturnValue(of(mockAxiosResponse as AxiosResponse));

      // Act
      await service.proxyRequest('user-service', mockRequest as any, mockResponse as any);

      // Assert
      expect(mockResponse.setHeader).toHaveBeenCalledWith('content-type', 'application/json');
      expect(mockResponse.setHeader).toHaveBeenCalledWith('content-length', '100');
      expect(mockResponse.setHeader).not.toHaveBeenCalledWith('transfer-encoding', 'chunked');
    });
  });

  describe('buildTargetUrl', () => {
    it('should build correct URL for user service', () => {
      // Arrange
      const service = mockServices[0];
      const request = { path: '/users/profile' };

      // Act
      const result = (ProxyService.prototype as any).buildTargetUrl.call(
        { services: mockServices },
        service,
        request
      );

      // Assert
      expect(result).toBe('http://localhost:8091/api/users/profile');
    });

    it('should handle trailing slashes in service URL', () => {
      // Arrange
      const serviceWithTrailingSlash = {
        ...mockServices[0],
        url: 'http://localhost:8091/',
      };
      const request = { path: '/users/profile' };

      // Act
      const result = (ProxyService.prototype as any).buildTargetUrl.call(
        { services: mockServices },
        serviceWithTrailingSlash,
        request
      );

      // Assert
      expect(result).toBe('http://localhost:8091/api/users/profile');
    });
  });

  describe('buildHeaders', () => {
    it('should forward common headers', () => {
      // Arrange
      const request = {
        headers: {
          'authorization': 'Bearer token',
          'content-type': 'application/json',
          'accept': 'application/json',
          'user-agent': 'Test Agent',
          'x-custom-header': 'should-not-be-forwarded',
        },
        get: jest.fn((header: string) => {
          if (header === 'host') return 'localhost:8090';
          return request.headers[header.toLowerCase()];
        }),
      };

      // Act
      const result = (ProxyService.prototype as any).buildHeaders.call(null, request);

      // Assert
      expect(result).toEqual({
        'authorization': 'Bearer token',
        'content-type': 'application/json',
        'accept': 'application/json',
        'user-agent': 'Test Agent',
        'x-gateway-forwarded': 'true',
        'x-forwarded-host': 'localhost:8090',
      });
    });

    it('should handle array header values', () => {
      // Arrange
      const request = {
        headers: {
          'accept': ['application/json', 'text/html'],
        },
        get: jest.fn(() => 'localhost:8090'),
      };

      // Act
      const result = (ProxyService.prototype as any).buildHeaders.call(null, request);

      // Assert
      expect(result['accept']).toBe('application/json');
    });
  });

  describe('healthCheck', () => {
    it('should return health status for all services', async () => {
      // Arrange
      const healthyResponse = { status: 'ok' };
      jest.spyOn(httpService, 'get').mockImplementation((url: string) => {
        return of({
          data: healthyResponse,
          status: 200,
          config: { timeout: 5000 },
        } as AxiosResponse);
      });

      // Act
      const result = await service.healthCheck();

      // Assert
      expect(result).toEqual({
        'user-service': { status: 'healthy', responseTime: 5000 },
        'template-service': { status: 'healthy', responseTime: 5000 },
        'ai-agent-service': { status: 'healthy', responseTime: 5000 },
      });

      expect(httpService.get).toHaveBeenCalledTimes(3);
      expect(httpService.get).toHaveBeenCalledWith(
        'http://localhost:8091/health',
        { timeout: 5000 }
      );
    });

    it('should handle unhealthy services', async () => {
      // Arrange
      jest.spyOn(httpService, 'get').mockImplementation((url: string) => {
        if (url.includes('8091')) {
          return of({ data: { status: 'ok' }, status: 200, config: { timeout: 5000 } } as AxiosResponse);
        } else {
          return throwError(() => new Error('Service unavailable'));
        }
      });

      // Act
      const result = await service.healthCheck();

      // Assert
      expect(result).toEqual({
        'user-service': { status: 'healthy', responseTime: 5000 },
        'template-service': { status: 'unhealthy', error: 'Service unavailable' },
        'ai-agent-service': { status: 'unhealthy', error: 'Service unavailable' },
      });
    });

    it('should handle health check timeout', async () => {
      // Arrange
      const timeoutError = new Error('Timeout');
      jest.spyOn(httpService, 'get').mockReturnValue(throwError(() => timeoutError));

      // Act
      const result = await service.healthCheck();

      // Assert
      expect(result).toEqual({
        'user-service': { status: 'unhealthy', error: 'Timeout' },
        'template-service': { status: 'unhealthy', error: 'Timeout' },
        'ai-agent-service': { status: 'unhealthy', error: 'Timeout' },
      });
    });
  });
});