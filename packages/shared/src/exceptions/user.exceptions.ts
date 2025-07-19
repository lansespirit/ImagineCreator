import { HttpStatus } from '@nestjs/common';
import { BaseException } from './base.exception';
import { ErrorCode, ErrorSeverity, ErrorCategory } from '../types/enums';

export class UserNotFoundException extends BaseException {
  constructor(identifier: string, details?: Record<string, any>) {
    super(`User with ${identifier} not found`, HttpStatus.NOT_FOUND, {
      code: ErrorCode.USER_NOT_FOUND,
      category: ErrorCategory.USER,
      severity: ErrorSeverity.LOW,
      details: details ? { identifier, ...details } : { identifier },
    });
  }
}

export class UserAlreadyExistsException extends BaseException {
  constructor(email: string, details?: Record<string, any>) {
    super(`User with email ${email} already exists`, HttpStatus.CONFLICT, {
      code: ErrorCode.USER_ALREADY_EXISTS,
      category: ErrorCategory.USER,
      severity: ErrorSeverity.MEDIUM,
      details: details ? { email, ...details } : { email },
    });
  }
}

export class ForbiddenException extends BaseException {
  constructor(message: string = 'Forbidden', details?: Record<string, any>) {
    super(message, HttpStatus.FORBIDDEN, {
      code: ErrorCode.FORBIDDEN,
      category: ErrorCategory.AUTHORIZATION,
      severity: ErrorSeverity.MEDIUM,
      details: details ?? undefined,
    });
  }
}

export class InvalidCredentialsException extends BaseException {
  constructor(details?: Record<string, any>) {
    super('Invalid credentials', HttpStatus.UNAUTHORIZED, {
      code: ErrorCode.INVALID_CREDENTIALS,
      category: ErrorCategory.AUTHENTICATION,
      severity: ErrorSeverity.MEDIUM,
      details: details ?? undefined,
    });
  }
}

export class UserNotActiveException extends BaseException {
  constructor(userId: string, status: string, details?: Record<string, any>) {
    super('User account is not active', HttpStatus.FORBIDDEN, {
      code: ErrorCode.USER_INACTIVE,
      category: ErrorCategory.USER,
      severity: ErrorSeverity.MEDIUM,
      details: details ? { userId, status, ...details } : { userId, status },
    });
  }
}

export class UserSuspendedException extends BaseException {
  constructor(userId: string, reason?: string, details?: Record<string, any>) {
    super('User account is suspended', HttpStatus.FORBIDDEN, {
      code: ErrorCode.USER_SUSPENDED,
      category: ErrorCategory.USER,
      severity: ErrorSeverity.HIGH,
      details: details ? { userId, reason, ...details } : { userId, reason },
    });
  }
}

export class EmailNotVerifiedException extends BaseException {
  constructor(email: string, details?: Record<string, any>) {
    super('Email address is not verified', HttpStatus.FORBIDDEN, {
      code: ErrorCode.EMAIL_NOT_VERIFIED,
      category: ErrorCategory.AUTHENTICATION,
      severity: ErrorSeverity.MEDIUM,
      details: details ? { email, ...details } : { email },
    });
  }
}

export class UnauthorizedException extends BaseException {
  constructor(message: string = 'Unauthorized', details?: Record<string, any>) {
    super(message, HttpStatus.UNAUTHORIZED, {
      code: ErrorCode.UNAUTHORIZED,
      category: ErrorCategory.AUTHENTICATION,
      severity: ErrorSeverity.MEDIUM,
      details: details ?? undefined,
    });
  }
}

export class TokenExpiredException extends BaseException {
  constructor(tokenType: string = 'access', details?: Record<string, any>) {
    super(`${tokenType} token has expired`, HttpStatus.UNAUTHORIZED, {
      code: ErrorCode.TOKEN_EXPIRED,
      category: ErrorCategory.AUTHENTICATION,
      severity: ErrorSeverity.LOW,
      details: details ? { tokenType, ...details } : { tokenType },
    });
  }
}

export class TokenInvalidException extends BaseException {
  constructor(tokenType: string = 'access', details?: Record<string, any>) {
    super(`${tokenType} token is invalid`, HttpStatus.UNAUTHORIZED, {
      code: ErrorCode.TOKEN_INVALID,
      category: ErrorCategory.AUTHENTICATION,
      severity: ErrorSeverity.MEDIUM,
      details: details ? { tokenType, ...details } : { tokenType },
    });
  }
}

export class InsufficientPermissionsException extends BaseException {
  constructor(requiredPermission: string, details?: Record<string, any>) {
    super(`Insufficient permissions: ${requiredPermission} required`, HttpStatus.FORBIDDEN, {
      code: ErrorCode.INSUFFICIENT_PERMISSIONS,
      category: ErrorCategory.AUTHORIZATION,
      severity: ErrorSeverity.MEDIUM,
      details: details ? { requiredPermission, ...details } : { requiredPermission },
    });
  }
}

export class InvalidUserDataException extends BaseException {
  constructor(field: string, value: any, details?: Record<string, any>) {
    super(`Invalid user data: ${field}`, HttpStatus.BAD_REQUEST, {
      code: ErrorCode.INVALID_USER_DATA,
      category: ErrorCategory.VALIDATION,
      severity: ErrorSeverity.LOW,
      details: details ? { field, value, ...details } : { field, value },
    });
  }
}
