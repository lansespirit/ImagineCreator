import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtAuthGuard, Public } from '../../src/auth/jwt-auth.guard';

describe('JwtAuthGuard', () => {
  let guard: JwtAuthGuard;
  let reflector: Reflector;

  const mockExecutionContext: Partial<ExecutionContext> = {
    getHandler: jest.fn(),
    getClass: jest.fn(),
    switchToHttp: jest.fn(() => ({
      getRequest: jest.fn(() => ({
        headers: {},
        user: null,
      })),
      getResponse: jest.fn(),
    })),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtAuthGuard,
        {
          provide: Reflector,
          useValue: {
            getAllAndOverride: jest.fn(),
          },
        },
      ],
    }).compile();

    guard = module.get<JwtAuthGuard>(JwtAuthGuard);
    reflector = module.get<Reflector>(Reflector);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('canActivate', () => {
    it('should return true for public routes', () => {
      // Arrange
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(true);

      // Act
      const result = guard.canActivate(mockExecutionContext as ExecutionContext);

      // Assert
      expect(result).toBe(true);
      expect(reflector.getAllAndOverride).toHaveBeenCalledWith('isPublic', [
        mockExecutionContext.getHandler(),
        mockExecutionContext.getClass(),
      ]);
    });

    it('should call super.canActivate for protected routes', () => {
      // Arrange
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
      
      // Mock the parent class method
      const superCanActivateSpy = jest.spyOn(Object.getPrototypeOf(Object.getPrototypeOf(guard)), 'canActivate');
      superCanActivateSpy.mockReturnValue(true);

      // Act
      const result = guard.canActivate(mockExecutionContext as ExecutionContext);

      // Assert
      expect(reflector.getAllAndOverride).toHaveBeenCalledWith('isPublic', [
        mockExecutionContext.getHandler(),
        mockExecutionContext.getClass(),
      ]);
      expect(superCanActivateSpy).toHaveBeenCalledWith(mockExecutionContext);
    });

    it('should call super.canActivate when isPublic is undefined', () => {
      // Arrange
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(undefined);
      
      // Mock the parent class method
      const superCanActivateSpy = jest.spyOn(Object.getPrototypeOf(Object.getPrototypeOf(guard)), 'canActivate');
      superCanActivateSpy.mockReturnValue(true);

      // Act
      const result = guard.canActivate(mockExecutionContext as ExecutionContext);

      // Assert
      expect(superCanActivateSpy).toHaveBeenCalledWith(mockExecutionContext);
    });

    it('should call super.canActivate when isPublic is null', () => {
      // Arrange
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(null);
      
      // Mock the parent class method
      const superCanActivateSpy = jest.spyOn(Object.getPrototypeOf(Object.getPrototypeOf(guard)), 'canActivate');
      superCanActivateSpy.mockReturnValue(true);

      // Act
      const result = guard.canActivate(mockExecutionContext as ExecutionContext);

      // Assert
      expect(superCanActivateSpy).toHaveBeenCalledWith(mockExecutionContext);
    });

    it('should handle async result from super.canActivate', async () => {
      // Arrange
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
      
      // Mock the parent class method to return a Promise
      const superCanActivateSpy = jest.spyOn(Object.getPrototypeOf(Object.getPrototypeOf(guard)), 'canActivate');
      superCanActivateSpy.mockReturnValue(Promise.resolve(true));

      // Act
      const result = await guard.canActivate(mockExecutionContext as ExecutionContext);

      // Assert
      expect(result).toBe(true);
      expect(superCanActivateSpy).toHaveBeenCalledWith(mockExecutionContext);
    });

    it('should propagate errors from super.canActivate', async () => {
      // Arrange
      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(false);
      
      // Mock the parent class method to throw an error
      const superCanActivateSpy = jest.spyOn(Object.getPrototypeOf(Object.getPrototypeOf(guard)), 'canActivate');
      superCanActivateSpy.mockRejectedValue(new Error('Authentication failed'));

      // Act & Assert
      await expect(guard.canActivate(mockExecutionContext as ExecutionContext)).rejects.toThrow('Authentication failed');
    });
  });

  describe('Reflector integration', () => {
    it('should check both handler and class for isPublic metadata', () => {
      // Arrange
      const handler = jest.fn();
      const clazz = jest.fn();
      const contextWithHandlerAndClass: Partial<ExecutionContext> = {
        ...mockExecutionContext,
        getHandler: jest.fn(() => handler),
        getClass: jest.fn(() => clazz),
      };

      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(true);

      // Act
      guard.canActivate(contextWithHandlerAndClass as ExecutionContext);

      // Assert
      expect(reflector.getAllAndOverride).toHaveBeenCalledWith('isPublic', [handler, clazz]);
    });

    it('should prioritize handler metadata over class metadata', () => {
      // Arrange
      jest.spyOn(reflector, 'getAllAndOverride').mockImplementation((key, targets) => {
        // Simulate reflector behavior where handler metadata takes precedence
        if (targets[0] === mockExecutionContext.getHandler()) {
          return true; // Handler has @Public()
        }
        return false; // Class doesn't have @Public()
      });

      // Act
      const result = guard.canActivate(mockExecutionContext as ExecutionContext);

      // Assert
      expect(result).toBe(true);
    });
  });

  describe('Integration with different route types', () => {
    it('should work with controller methods', () => {
      // Arrange
      class TestController {
        @Public()
        publicMethod() {}
        
        protectedMethod() {}
      }

      const publicContext: Partial<ExecutionContext> = {
        ...mockExecutionContext,
        getHandler: () => TestController.prototype.publicMethod,
        getClass: () => TestController,
      };

      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(true);

      // Act
      const result = guard.canActivate(publicContext as ExecutionContext);

      // Assert
      expect(result).toBe(true);
    });

    it('should work with class-level decorators', () => {
      // Arrange
      @Public()
      class PublicController {
        method() {}
      }

      const classContext: Partial<ExecutionContext> = {
        ...mockExecutionContext,
        getHandler: () => PublicController.prototype.method,
        getClass: () => PublicController,
      };

      jest.spyOn(reflector, 'getAllAndOverride').mockReturnValue(true);

      // Act
      const result = guard.canActivate(classContext as ExecutionContext);

      // Assert
      expect(result).toBe(true);
    });
  });
});

describe('Public Decorator', () => {
  it('should create SetMetadata decorator with isPublic key', () => {
    // Arrange
    const { SetMetadata } = require('@nestjs/common');
    const setMetadataSpy = jest.spyOn({ SetMetadata }, 'SetMetadata');

    // Act
    const decorator = Public();

    // Assert
    expect(typeof decorator).toBe('function');
    expect(setMetadataSpy).toHaveBeenCalledWith('isPublic', true);
  });

  it('should be applicable to methods and classes', () => {
    // Test that the decorator can be applied without errors
    
    // Method application
    class TestClass {
      @Public()
      testMethod() {}
    }

    // Class application
    @Public()
    class TestClassWithDecorator {}

    // Assert - If this doesn't throw, the decorator is working
    expect(() => new TestClass()).not.toThrow();
    expect(() => new TestClassWithDecorator()).not.toThrow();
  });
});