import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { HttpException, HttpStatus } from '@nestjs/common';
import { RateLimitMiddleware } from '../../src/middleware/rate-limit.middleware';
import { Request, Response, NextFunction } from 'express';
import { RateLimiterMemory } from 'rate-limiter-flexible';

jest.mock('rate-limiter-flexible');

describe('RateLimitMiddleware', () => {
  let middleware: RateLimitMiddleware;
  let configService: ConfigService;
  let mockRateLimiter: jest.Mocked<RateLimiterMemory>;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;

  beforeEach(async () => {
    // Mock RateLimiterMemory
    mockRateLimiter = {
      consume: jest.fn(),
      points: 100,
    } as any;

    (RateLimiterMemory as jest.Mock).mockImplementation(() => mockRateLimiter);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RateLimitMiddleware,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              if (key === 'gateway.rateLimit') {
                return {
                  max: 100,
                  windowMs: 15 * 60 * 1000, // 15 minutes
                };
              }
              return undefined;
            }),
          },
        },
      ],
    }).compile();

    middleware = module.get<RateLimitMiddleware>(RateLimitMiddleware);
    configService = module.get<ConfigService>(ConfigService);

    mockRequest = {
      ip: '127.0.0.1',
      connection: { remoteAddress: '127.0.0.1' },
      get: jest.fn((header: string) => {
        if (header === 'x-forwarded-for') return undefined;
        if (header === 'x-real-ip') return undefined;
        return undefined;
      }),
    };

    mockResponse = {
      set: jest.fn(),
    };

    mockNext = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('should initialize with default config values', () => {
      // Assert
      expect(RateLimiterMemory).toHaveBeenCalledWith({
        keyPrefix: 'api_gateway',
        points: 100,
        duration: 900, // 15 minutes in seconds
        blockDuration: 60,
      });
    });

    it('should use fallback values when config is missing', async () => {
      // Arrange
      const mockConfigServiceWithNoConfig = {
        get: jest.fn(() => undefined),
      };

      const module = await Test.createTestingModule({
        providers: [
          RateLimitMiddleware,
          {
            provide: ConfigService,
            useValue: mockConfigServiceWithNoConfig,
          },
        ],
      }).compile();

      // Act
      module.get<RateLimitMiddleware>(RateLimitMiddleware);

      // Assert
      expect(RateLimiterMemory).toHaveBeenCalledWith({
        keyPrefix: 'api_gateway',
        points: 100, // default
        duration: 900, // default 15 minutes
        blockDuration: 60,
      });
    });

    it('should use custom config values when provided', async () => {
      // Arrange
      const customConfig = {
        max: 50,
        windowMs: 5 * 60 * 1000, // 5 minutes
      };

      const mockConfigServiceWithCustom = {
        get: jest.fn(() => customConfig),
      };

      const module = await Test.createTestingModule({
        providers: [
          RateLimitMiddleware,
          {
            provide: ConfigService,
            useValue: mockConfigServiceWithCustom,
          },
        ],
      }).compile();

      // Act
      module.get<RateLimitMiddleware>(RateLimitMiddleware);

      // Assert
      expect(RateLimiterMemory).toHaveBeenCalledWith({
        keyPrefix: 'api_gateway',
        points: 50,
        duration: 300, // 5 minutes in seconds
        blockDuration: 60,
      });
    });
  });

  describe('use', () => {
    it('should call next() when rate limit is not exceeded', async () => {
      // Arrange
      mockRateLimiter.consume.mockResolvedValue(undefined as any);

      // Act
      await middleware.use(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockRateLimiter.consume).toHaveBeenCalledWith('ip:127.0.0.1');
      expect(mockNext).toHaveBeenCalledTimes(1);
      expect(mockResponse.set).not.toHaveBeenCalled();
    });

    it('should throw HttpException when rate limit is exceeded', async () => {
      // Arrange
      const rejRes = {
        remainingPoints: 0,
        msBeforeNext: 60000,
      };
      mockRateLimiter.consume.mockRejectedValue(rejRes);

      // Act & Assert
      await expect(
        middleware.use(mockRequest as Request, mockResponse as Response, mockNext)
      ).rejects.toThrow(HttpException);

      await expect(
        middleware.use(mockRequest as Request, mockResponse as Response, mockNext)
      ).rejects.toThrow('Rate limit exceeded');

      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should set rate limit headers when exceeded', async () => {
      // Arrange
      const rejRes = {
        remainingPoints: 5,
        msBeforeNext: 30000,
      };
      mockRateLimiter.consume.mockRejectedValue(rejRes);

      // Act
      try {
        await middleware.use(mockRequest as Request, mockResponse as Response, mockNext);
      } catch (error) {
        // Expected to throw
      }

      // Assert
      expect(mockResponse.set).toHaveBeenCalledWith({
        'X-RateLimit-Limit': '100',
        'X-RateLimit-Remaining': '5',
        'X-RateLimit-Reset': '30',
      });
    });

    it('should handle missing remainingPoints and msBeforeNext', async () => {
      // Arrange
      const rejRes = {}; // Empty rejection response
      mockRateLimiter.consume.mockRejectedValue(rejRes);

      // Act
      try {
        await middleware.use(mockRequest as Request, mockResponse as Response, mockNext);
      } catch (error) {
        // Expected to throw
      }

      // Assert
      expect(mockResponse.set).toHaveBeenCalledWith({
        'X-RateLimit-Limit': '100',
        'X-RateLimit-Remaining': '0',
        'X-RateLimit-Reset': '0',
      });
    });

    it('should throw correct HttpException structure', async () => {
      // Arrange
      const rejRes = { remainingPoints: 0, msBeforeNext: 60000 };
      mockRateLimiter.consume.mockRejectedValue(rejRes);

      // Act & Assert
      try {
        await middleware.use(mockRequest as Request, mockResponse as Response, mockNext);
        fail('Should have thrown an exception');
      } catch (error) {
        expect(error).toBeInstanceOf(HttpException);
        expect(error.getStatus()).toBe(HttpStatus.TOO_MANY_REQUESTS);
        expect(error.getResponse()).toEqual({
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: 'Rate limit exceeded',
          error: 'Too Many Requests',
        });
      }
    });
  });

  describe('getClientIdentifier', () => {
    it('should return IP-based identifier for unauthenticated requests', async () => {
      // Arrange
      mockRateLimiter.consume.mockResolvedValue(undefined as any);

      // Act
      await middleware.use(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockRateLimiter.consume).toHaveBeenCalledWith('ip:127.0.0.1');
    });

    it('should return user-based identifier for authenticated requests', async () => {
      // Arrange
      (mockRequest as any).user = { sub: 'user-123' };
      mockRateLimiter.consume.mockResolvedValue(undefined as any);

      // Act
      await middleware.use(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockRateLimiter.consume).toHaveBeenCalledWith('user:user-123');
    });

    it('should prefer x-forwarded-for header for IP', async () => {
      // Arrange
      (mockRequest.get as jest.Mock).mockImplementation((header: string) => {
        if (header === 'x-forwarded-for') return '192.168.1.1, 10.0.0.1';
        return undefined;
      });
      mockRateLimiter.consume.mockResolvedValue(undefined as any);

      // Act
      await middleware.use(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockRateLimiter.consume).toHaveBeenCalledWith('ip:192.168.1.1');
    });

    it('should use x-real-ip header as fallback', async () => {
      // Arrange
      (mockRequest.get as jest.Mock).mockImplementation((header: string) => {
        if (header === 'x-real-ip') return '192.168.1.2';
        return undefined;
      });
      mockRateLimiter.consume.mockResolvedValue(undefined as any);

      // Act
      await middleware.use(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockRateLimiter.consume).toHaveBeenCalledWith('ip:192.168.1.2');
    });

    it('should use connection.remoteAddress as fallback', async () => {
      // Arrange
      mockRequest.ip = undefined;
      mockRequest.connection = { remoteAddress: '192.168.1.3' } as any;
      mockRateLimiter.consume.mockResolvedValue(undefined as any);

      // Act
      await middleware.use(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockRateLimiter.consume).toHaveBeenCalledWith('ip:192.168.1.3');
    });

    it('should use req.ip as final fallback', async () => {
      // Arrange
      mockRequest.connection = undefined as any;
      (mockRequest.get as jest.Mock).mockReturnValue(undefined);
      mockRateLimiter.consume.mockResolvedValue(undefined as any);

      // Act
      await middleware.use(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockRateLimiter.consume).toHaveBeenCalledWith('ip:127.0.0.1');
    });

    it('should handle unknown IP gracefully', async () => {
      // Arrange
      mockRequest.ip = undefined;
      mockRequest.connection = undefined as any;
      (mockRequest.get as jest.Mock).mockReturnValue(undefined);
      mockRateLimiter.consume.mockResolvedValue(undefined as any);

      // Act
      await middleware.use(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockRateLimiter.consume).toHaveBeenCalledWith('ip:unknown');
    });

    it('should handle x-forwarded-for with multiple IPs', async () => {
      // Arrange
      (mockRequest.get as jest.Mock).mockImplementation((header: string) => {
        if (header === 'x-forwarded-for') return '192.168.1.1, 10.0.0.1, 172.16.0.1';
        return undefined;
      });
      mockRateLimiter.consume.mockResolvedValue(undefined as any);

      // Act
      await middleware.use(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockRateLimiter.consume).toHaveBeenCalledWith('ip:192.168.1.1');
    });

    it('should ignore user without sub property', async () => {
      // Arrange
      (mockRequest as any).user = { id: 'user-123' }; // No 'sub' property
      mockRateLimiter.consume.mockResolvedValue(undefined as any);

      // Act
      await middleware.use(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockRateLimiter.consume).toHaveBeenCalledWith('ip:127.0.0.1');
    });
  });

  describe('Integration scenarios', () => {
    it('should handle rapid requests from same IP', async () => {
      // Arrange
      mockRateLimiter.consume
        .mockResolvedValueOnce(undefined as any)
        .mockResolvedValueOnce(undefined as any)
        .mockRejectedValueOnce({ remainingPoints: 0, msBeforeNext: 60000 });

      // Act & Assert
      // First request should pass
      await middleware.use(mockRequest as Request, mockResponse as Response, mockNext);
      expect(mockNext).toHaveBeenCalledTimes(1);

      // Second request should pass
      await middleware.use(mockRequest as Request, mockResponse as Response, mockNext);
      expect(mockNext).toHaveBeenCalledTimes(2);

      // Third request should be rate limited
      await expect(
        middleware.use(mockRequest as Request, mockResponse as Response, mockNext)
      ).rejects.toThrow(HttpException);
      expect(mockNext).toHaveBeenCalledTimes(2);
    });

    it('should handle requests from different IPs independently', async () => {
      // Arrange
      const request1 = { ...mockRequest, ip: '127.0.0.1' };
      const request2 = { ...mockRequest, ip: '192.168.1.1' };
      mockRateLimiter.consume.mockResolvedValue(undefined as any);

      // Act
      await middleware.use(request1 as Request, mockResponse as Response, mockNext);
      await middleware.use(request2 as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockRateLimiter.consume).toHaveBeenCalledWith('ip:127.0.0.1');
      expect(mockRateLimiter.consume).toHaveBeenCalledWith('ip:192.168.1.1');
      expect(mockNext).toHaveBeenCalledTimes(2);
    });

    it('should handle authenticated vs unauthenticated requests differently', async () => {
      // Arrange
      const unauthenticatedRequest = { ...mockRequest };
      const authenticatedRequest = { ...mockRequest, user: { sub: 'user-123' } };
      mockRateLimiter.consume.mockResolvedValue(undefined as any);

      // Act
      await middleware.use(unauthenticatedRequest as Request, mockResponse as Response, mockNext);
      await middleware.use(authenticatedRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockRateLimiter.consume).toHaveBeenCalledWith('ip:127.0.0.1');
      expect(mockRateLimiter.consume).toHaveBeenCalledWith('user:user-123');
      expect(mockNext).toHaveBeenCalledTimes(2);
    });
  });
});