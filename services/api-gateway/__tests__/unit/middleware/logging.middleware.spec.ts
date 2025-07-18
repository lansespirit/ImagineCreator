import { LoggingMiddleware } from '../../../src/middleware/logging.middleware';
import { Request, Response, NextFunction } from 'express';
import { Logger } from '@nestjs/common';

describe('LoggingMiddleware', () => {
  let middleware: LoggingMiddleware;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockNext: NextFunction;
  let loggerSpy: jest.SpyInstance;

  beforeEach(() => {
    middleware = new LoggingMiddleware();
    
    mockRequest = {
      method: 'GET',
      originalUrl: '/api/test',
      ip: '127.0.0.1',
      headers: {},
    };

    mockResponse = {
      on: jest.fn(),
      getHeader: jest.fn(),
      statusCode: 200,
    };

    mockNext = jest.fn();

    // Spy on the logger
    loggerSpy = jest.spyOn(Logger.prototype, 'log').mockImplementation();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('use', () => {
    it('should log incoming request with generated request ID', () => {
      // Act
      middleware.use(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(loggerSpy).toHaveBeenCalledWith(
        expect.stringMatching(/\[.+\] GET \/api\/test - 127\.0\.0\.1 - unknown - Auth: none/)
      );
      expect(mockRequest.headers!['x-request-id']).toBeDefined();
      expect(typeof mockRequest.headers!['x-request-id']).toBe('string');
      expect(mockNext).toHaveBeenCalledTimes(1);
    });

    it('should use existing request ID if present', () => {
      // Arrange
      const existingRequestId = 'existing-123';
      mockRequest.headers = { 'x-request-id': existingRequestId };

      // Act
      middleware.use(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(loggerSpy).toHaveBeenCalledWith(
        expect.stringContaining(`[${existingRequestId}]`)
      );
      expect(mockRequest.headers['x-request-id']).toBe(existingRequestId);
    });

    it('should log request with user agent', () => {
      // Arrange
      mockRequest.headers = { 'user-agent': 'Mozilla/5.0 Test Browser' };

      // Act
      middleware.use(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(loggerSpy).toHaveBeenCalledWith(
        expect.stringContaining('Mozilla/5.0 Test Browser')
      );
    });

    it('should mask authorization header', () => {
      // Arrange
      mockRequest.headers = { 'authorization': 'Bearer real-jwt-token' };

      // Act
      middleware.use(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(loggerSpy).toHaveBeenCalledWith(
        expect.stringContaining('Auth: Bearer ***')
      );
      expect(loggerSpy).not.toHaveBeenCalledWith(
        expect.stringContaining('real-jwt-token')
      );
    });

    it('should show "none" for no authorization', () => {
      // Act
      middleware.use(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(loggerSpy).toHaveBeenCalledWith(
        expect.stringContaining('Auth: none')
      );
    });

    it('should set up response finish listener', () => {
      // Act
      middleware.use(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(mockResponse.on).toHaveBeenCalledWith('finish', expect.any(Function));
    });

    it('should log response details on finish', () => {
      // Arrange
      let finishCallback: () => void;
      (mockResponse.on as jest.Mock).mockImplementation((event, callback) => {
        if (event === 'finish') {
          finishCallback = callback;
        }
      });
      mockResponse.statusCode = 201;
      (mockResponse.getHeader as jest.Mock).mockReturnValue('150');

      // Act
      middleware.use(mockRequest as Request, mockResponse as Response, mockNext);
      
      // Simulate response finish after some time
      setTimeout(() => finishCallback(), 100);
      
      // Trigger the finish callback immediately for testing
      finishCallback!();

      // Assert
      expect(loggerSpy).toHaveBeenCalledWith(
        expect.stringMatching(/\[.+\] GET \/api\/test - 201 - \d+ms - 150bytes/)
      );
    });

    it('should handle missing content-length header', () => {
      // Arrange
      let finishCallback: () => void;
      (mockResponse.on as jest.Mock).mockImplementation((event, callback) => {
        if (event === 'finish') {
          finishCallback = callback;
        }
      });
      (mockResponse.getHeader as jest.Mock).mockReturnValue(undefined);

      // Act
      middleware.use(mockRequest as Request, mockResponse as Response, mockNext);
      finishCallback!();

      // Assert
      expect(loggerSpy).toHaveBeenCalledWith(
        expect.stringContaining('0bytes')
      );
    });

    it('should handle different HTTP methods', () => {
      // Arrange
      const methods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];

      // Act & Assert
      methods.forEach(method => {
        mockRequest.method = method;
        middleware.use(mockRequest as Request, mockResponse as Response, mockNext);
        
        expect(loggerSpy).toHaveBeenCalledWith(
          expect.stringContaining(`${method} /api/test`)
        );
      });
    });

    it('should handle different status codes', () => {
      // Arrange
      let finishCallback: () => void;
      (mockResponse.on as jest.Mock).mockImplementation((event, callback) => {
        if (event === 'finish') {
          finishCallback = callback;
        }
      });

      const statusCodes = [200, 201, 400, 404, 500];

      // Act & Assert
      statusCodes.forEach(statusCode => {
        mockResponse.statusCode = statusCode;
        middleware.use(mockRequest as Request, mockResponse as Response, mockNext);
        finishCallback!();
        
        expect(loggerSpy).toHaveBeenCalledWith(
          expect.stringContaining(`- ${statusCode} -`)
        );
      });
    });

    it('should handle missing IP address', () => {
      // Arrange
      (mockRequest as any).ip = undefined;

      // Act
      middleware.use(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(loggerSpy).toHaveBeenCalledWith(
        expect.stringContaining('- undefined -')
      );
    });

    it('should handle long URLs', () => {
      // Arrange
      const longUrl = '/api/very/long/path/with/many/segments/and/query?param1=value1&param2=value2&param3=value3';
      mockRequest.originalUrl = longUrl;

      // Act
      middleware.use(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(loggerSpy).toHaveBeenCalledWith(
        expect.stringContaining(longUrl)
      );
    });
  });

  describe('generateRequestId', () => {
    it('should generate unique request IDs', () => {
      // Act
      const id1 = (middleware as any).generateRequestId();
      const id2 = (middleware as any).generateRequestId();
      const id3 = (middleware as any).generateRequestId();

      // Assert
      expect(id1).not.toBe(id2);
      expect(id2).not.toBe(id3);
      expect(id1).not.toBe(id3);
      expect(typeof id1).toBe('string');
      expect(id1.length).toBeGreaterThan(0);
    });

    it('should generate valid alphanumeric strings', () => {
      // Act
      const id = (middleware as any).generateRequestId();

      // Assert
      expect(id).toMatch(/^[a-z0-9]+$/);
    });
  });

  describe('Integration scenarios', () => {
    it('should handle rapid sequential requests', () => {
      // Act
      for (let i = 0; i < 10; i++) {
        middleware.use(mockRequest as Request, mockResponse as Response, mockNext);
      }

      // Assert
      expect(loggerSpy).toHaveBeenCalledTimes(10);
      expect(mockNext).toHaveBeenCalledTimes(10);
    });

    it('should work with complex request headers', () => {
      // Arrange
      mockRequest.headers = {
        'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        'x-request-id': 'custom-request-id',
        'x-forwarded-for': '192.168.1.1, 10.0.0.1',
        'content-type': 'application/json',
        'accept': 'application/json, text/plain, */*',
      };

      // Act
      middleware.use(mockRequest as Request, mockResponse as Response, mockNext);

      // Assert
      expect(loggerSpy).toHaveBeenCalledWith(
        expect.stringContaining('[custom-request-id]')
      );
      expect(loggerSpy).toHaveBeenCalledWith(
        expect.stringContaining('Auth: Bearer ***')
      );
    });

    it('should measure timing accurately', (done) => {
      // Arrange
      let finishCallback: () => void;
      (mockResponse.on as jest.Mock).mockImplementation((event, callback) => {
        if (event === 'finish') {
          finishCallback = callback;
        }
      });

      // Act
      middleware.use(mockRequest as Request, mockResponse as Response, mockNext);

      // Simulate delay and then finish
      setTimeout(() => {
        finishCallback();
        
        // Assert that timing was captured
        expect(loggerSpy).toHaveBeenCalledWith(
          expect.stringMatching(/\[.+\] GET \/api\/test - 200 - \d+ms - 0bytes/)
        );
        
        // Extract the timing from the log call
        const logCall = loggerSpy.mock.calls.find(call => call[0].includes('200 -'));
        const timingMatch = logCall[0].match(/- (\d+)ms/);
        const timing = parseInt(timingMatch[1]);
        
        // Should be at least 10ms due to setTimeout
        expect(timing).toBeGreaterThanOrEqual(10);
        done();
      }, 50);
    });
  });
});