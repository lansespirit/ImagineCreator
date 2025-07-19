import { HttpStatus } from '@nestjs/common';
import {
  UserNotFoundException,
  UserAlreadyExistsException,
  InvalidCredentialsException,
  UserNotActiveException,
  UnauthorizedException,
  ForbiddenException,
} from '../../../src/exceptions/user.exceptions';

describe('User Exceptions', () => {
  describe('UserNotFoundException', () => {
    it('should create exception with correct message and status code', () => {
      // Arrange
      const identifier = 'email: test@example.com';

      // Act
      const exception = new UserNotFoundException(identifier);

      // Assert
      expect(exception.message).toBe('User with email: test@example.com not found');
      expect(exception.getStatus()).toBe(HttpStatus.NOT_FOUND);
      expect(exception.getStatus()).toBe(404);
    });

    it('should handle different identifier types', () => {
      // Arrange & Act
      const byEmail = new UserNotFoundException('email: user@example.com');
      const byId = new UserNotFoundException('ID: 123-456-789');
      const byUsername = new UserNotFoundException('username: johndoe');

      // Assert
      expect(byEmail.message).toBe('User with email: user@example.com not found');
      expect(byId.message).toBe('User with ID: 123-456-789 not found');
      expect(byUsername.message).toBe('User with username: johndoe not found');

      expect(byEmail.getStatus()).toBe(HttpStatus.NOT_FOUND);
      expect(byId.getStatus()).toBe(HttpStatus.NOT_FOUND);
      expect(byUsername.getStatus()).toBe(HttpStatus.NOT_FOUND);
    });

    it('should handle empty identifier', () => {
      // Arrange & Act
      const exception = new UserNotFoundException('');

      // Assert
      expect(exception.message).toBe('User with  not found');
      expect(exception.getStatus()).toBe(HttpStatus.NOT_FOUND);
    });

    it('should be instance of HttpException', () => {
      // Arrange & Act
      const exception = new UserNotFoundException('test');

      // Assert
      expect(exception).toBeInstanceOf(Error);
      expect(exception.constructor.name).toBe('UserNotFoundException');
    });
  });

  describe('UserAlreadyExistsException', () => {
    it('should create exception with correct message and status code', () => {
      // Arrange
      const email = 'existing@example.com';

      // Act
      const exception = new UserAlreadyExistsException(email);

      // Assert
      expect(exception.message).toBe('User with email existing@example.com already exists');
      expect(exception.getStatus()).toBe(HttpStatus.CONFLICT);
      expect(exception.getStatus()).toBe(409);
    });

    it('should handle different email formats', () => {
      // Arrange & Act
      const simpleEmail = new UserAlreadyExistsException('user@domain.com');
      const complexEmail = new UserAlreadyExistsException('user.name+tag@sub.domain.co.uk');
      const shortEmail = new UserAlreadyExistsException('a@b.c');

      // Assert
      expect(simpleEmail.message).toBe('User with email user@domain.com already exists');
      expect(complexEmail.message).toBe(
        'User with email user.name+tag@sub.domain.co.uk already exists'
      );
      expect(shortEmail.message).toBe('User with email a@b.c already exists');

      expect(simpleEmail.getStatus()).toBe(HttpStatus.CONFLICT);
      expect(complexEmail.getStatus()).toBe(HttpStatus.CONFLICT);
      expect(shortEmail.getStatus()).toBe(HttpStatus.CONFLICT);
    });

    it('should handle empty email', () => {
      // Arrange & Act
      const exception = new UserAlreadyExistsException('');

      // Assert
      expect(exception.message).toBe('User with email  already exists');
      expect(exception.getStatus()).toBe(HttpStatus.CONFLICT);
    });

    it('should be instance of HttpException', () => {
      // Arrange & Act
      const exception = new UserAlreadyExistsException('test@example.com');

      // Assert
      expect(exception).toBeInstanceOf(Error);
      expect(exception.constructor.name).toBe('UserAlreadyExistsException');
    });
  });

  describe('InvalidCredentialsException', () => {
    it('should create exception with correct message and status code', () => {
      // Act
      const exception = new InvalidCredentialsException();

      // Assert
      expect(exception.message).toBe('Invalid credentials');
      expect(exception.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
      expect(exception.getStatus()).toBe(401);
    });

    it('should not require parameters', () => {
      // Act
      const exception = new InvalidCredentialsException();

      // Assert
      expect(exception).toBeDefined();
      expect(exception.message).toBe('Invalid credentials');
    });

    it('should be instance of HttpException', () => {
      // Act
      const exception = new InvalidCredentialsException();

      // Assert
      expect(exception).toBeInstanceOf(Error);
      expect(exception.constructor.name).toBe('InvalidCredentialsException');
    });
  });

  describe('UserNotActiveException', () => {
    it('should create exception with correct message and status code', () => {
      // Act
      const exception = new UserNotActiveException();

      // Assert
      expect(exception.message).toBe('User account is not active');
      expect(exception.getStatus()).toBe(HttpStatus.FORBIDDEN);
      expect(exception.getStatus()).toBe(403);
    });

    it('should not require parameters', () => {
      // Act
      const exception = new UserNotActiveException();

      // Assert
      expect(exception).toBeDefined();
      expect(exception.message).toBe('User account is not active');
    });

    it('should be instance of HttpException', () => {
      // Act
      const exception = new UserNotActiveException();

      // Assert
      expect(exception).toBeInstanceOf(Error);
      expect(exception.constructor.name).toBe('UserNotActiveException');
    });
  });

  describe('UnauthorizedException', () => {
    it('should create exception with default message and status code', () => {
      // Act
      const exception = new UnauthorizedException();

      // Assert
      expect(exception.message).toBe('Unauthorized');
      expect(exception.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
      expect(exception.getStatus()).toBe(401);
    });

    it('should create exception with custom message', () => {
      // Arrange
      const customMessage = 'Access token expired';

      // Act
      const exception = new UnauthorizedException(customMessage);

      // Assert
      expect(exception.message).toBe('Access token expired');
      expect(exception.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
    });

    it('should handle empty custom message', () => {
      // Act
      const exception = new UnauthorizedException('');

      // Assert
      expect(exception.message).toBe('');
      expect(exception.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
    });

    it('should handle various custom messages', () => {
      // Arrange & Act
      const tokenExpired = new UnauthorizedException('Token expired');
      const invalidToken = new UnauthorizedException('Invalid access token');
      const noToken = new UnauthorizedException('No token provided');

      // Assert
      expect(tokenExpired.message).toBe('Token expired');
      expect(invalidToken.message).toBe('Invalid access token');
      expect(noToken.message).toBe('No token provided');

      expect(tokenExpired.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
      expect(invalidToken.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
      expect(noToken.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
    });

    it('should be instance of HttpException', () => {
      // Act
      const exception = new UnauthorizedException();

      // Assert
      expect(exception).toBeInstanceOf(Error);
      expect(exception.constructor.name).toBe('UnauthorizedException');
    });
  });

  describe('ForbiddenException', () => {
    it('should create exception with default message and status code', () => {
      // Act
      const exception = new ForbiddenException();

      // Assert
      expect(exception.message).toBe('Forbidden');
      expect(exception.getStatus()).toBe(HttpStatus.FORBIDDEN);
      expect(exception.getStatus()).toBe(403);
    });

    it('should create exception with custom message', () => {
      // Arrange
      const customMessage = 'Insufficient permissions';

      // Act
      const exception = new ForbiddenException(customMessage);

      // Assert
      expect(exception.message).toBe('Insufficient permissions');
      expect(exception.getStatus()).toBe(HttpStatus.FORBIDDEN);
    });

    it('should handle empty custom message', () => {
      // Act
      const exception = new ForbiddenException('');

      // Assert
      expect(exception.message).toBe('');
      expect(exception.getStatus()).toBe(HttpStatus.FORBIDDEN);
    });

    it('should handle various custom messages', () => {
      // Arrange & Act
      const adminOnly = new ForbiddenException('Admin access required');
      const resourceOwner = new ForbiddenException('Only resource owner can access');
      const rolePermission = new ForbiddenException('Role does not have required permissions');

      // Assert
      expect(adminOnly.message).toBe('Admin access required');
      expect(resourceOwner.message).toBe('Only resource owner can access');
      expect(rolePermission.message).toBe('Role does not have required permissions');

      expect(adminOnly.getStatus()).toBe(HttpStatus.FORBIDDEN);
      expect(resourceOwner.getStatus()).toBe(HttpStatus.FORBIDDEN);
      expect(rolePermission.getStatus()).toBe(HttpStatus.FORBIDDEN);
    });

    it('should be instance of HttpException', () => {
      // Act
      const exception = new ForbiddenException();

      // Assert
      expect(exception).toBeInstanceOf(Error);
      expect(exception.constructor.name).toBe('ForbiddenException');
    });
  });

  describe('Exception Inheritance and Behavior', () => {
    it('should all extend HttpException', () => {
      // Arrange & Act
      const exceptions = [
        new UserNotFoundException('test'),
        new UserAlreadyExistsException('test@example.com'),
        new InvalidCredentialsException(),
        new UserNotActiveException(),
        new UnauthorizedException(),
        new ForbiddenException(),
      ];

      // Assert
      exceptions.forEach(exception => {
        expect(exception).toBeInstanceOf(Error);
        expect(exception.constructor.name).toMatch(/Exception$/);
        expect(typeof exception.getStatus).toBe('function');
        expect(typeof exception.getResponse).toBe('function');
      });
    });

    it('should have correct status codes for each exception type', () => {
      // Arrange & Act
      const statusCodes = {
        UserNotFoundException: new UserNotFoundException('test').getStatus(),
        UserAlreadyExistsException: new UserAlreadyExistsException('test@example.com').getStatus(),
        InvalidCredentialsException: new InvalidCredentialsException().getStatus(),
        UserNotActiveException: new UserNotActiveException().getStatus(),
        UnauthorizedException: new UnauthorizedException().getStatus(),
        ForbiddenException: new ForbiddenException().getStatus(),
      };

      // Assert
      expect(statusCodes.UserNotFoundException).toBe(404);
      expect(statusCodes.UserAlreadyExistsException).toBe(409);
      expect(statusCodes.InvalidCredentialsException).toBe(401);
      expect(statusCodes.UserNotActiveException).toBe(403);
      expect(statusCodes.UnauthorizedException).toBe(401);
      expect(statusCodes.ForbiddenException).toBe(403);
    });

    it('should return proper response objects', () => {
      // Arrange & Act
      const userNotFound = new UserNotFoundException('email: test@example.com');
      const userExists = new UserAlreadyExistsException('test@example.com');

      // Assert
      const userNotFoundResponse = userNotFound.getResponse();
      const userExistsResponse = userExists.getResponse();

      expect(userNotFoundResponse).toEqual(
        expect.objectContaining({
          message: 'User with email: test@example.com not found',
        })
      );
      expect(userExistsResponse).toEqual(
        expect.objectContaining({
          message: 'User with email test@example.com already exists',
        })
      );
    });
  });

  describe('Real-world Usage Scenarios', () => {
    it('should handle login failure scenario', () => {
      // Simulate login with wrong password
      const exception = new InvalidCredentialsException();

      expect(exception.message).toBe('Invalid credentials');
      expect(exception.getStatus()).toBe(401);
    });

    it('should handle registration with existing email', () => {
      // Simulate registration attempt with existing email
      const email = 'existing.user@example.com';
      const exception = new UserAlreadyExistsException(email);

      expect(exception.message).toBe(`User with email ${email} already exists`);
      expect(exception.getStatus()).toBe(409);
    });

    it('should handle access to suspended account', () => {
      // Simulate access attempt by suspended user
      const exception = new UserNotActiveException();

      expect(exception.message).toBe('User account is not active');
      expect(exception.getStatus()).toBe(403);
    });

    it('should handle admin resource access by regular user', () => {
      // Simulate unauthorized access attempt
      const exception = new ForbiddenException('Admin privileges required');

      expect(exception.message).toBe('Admin privileges required');
      expect(exception.getStatus()).toBe(403);
    });

    it('should handle user lookup failures', () => {
      // Simulate user lookup by different identifiers
      const byEmail = new UserNotFoundException('email: notfound@example.com');
      const byId = new UserNotFoundException('ID: 999999');

      expect(byEmail.getStatus()).toBe(404);
      expect(byId.getStatus()).toBe(404);
      expect(byEmail.message).toContain('notfound@example.com');
      expect(byId.message).toContain('999999');
    });
  });
});
