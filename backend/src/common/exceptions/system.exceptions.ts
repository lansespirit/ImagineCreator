import { HttpStatus } from '@nestjs/common';
import { BaseException } from './base.exception';
import { ErrorCode, ErrorSeverity, ErrorCategory } from '../enums';

export class DatabaseException extends BaseException {
  constructor(operation: string, error: Error, details?: Record<string, any>) {
    super(`Database operation failed: ${operation}`, HttpStatus.INTERNAL_SERVER_ERROR, {
      code: ErrorCode.DATABASE_ERROR,
      category: ErrorCategory.SYSTEM,
      severity: ErrorSeverity.CRITICAL,
      details: { operation, originalError: error.message, ...details },
    });
  }
}

export class RedisException extends BaseException {
  constructor(operation: string, error: Error, details?: Record<string, any>) {
    super(`Redis operation failed: ${operation}`, HttpStatus.INTERNAL_SERVER_ERROR, {
      code: ErrorCode.REDIS_ERROR,
      category: ErrorCategory.SYSTEM,
      severity: ErrorSeverity.HIGH,
      details: { operation, originalError: error.message, ...details },
    });
  }
}

export class MessageQueueException extends BaseException {
  constructor(operation: string, error: Error, details?: Record<string, any>) {
    super(`Message queue operation failed: ${operation}`, HttpStatus.INTERNAL_SERVER_ERROR, {
      code: ErrorCode.MESSAGE_QUEUE_ERROR,
      category: ErrorCategory.SYSTEM,
      severity: ErrorSeverity.HIGH,
      details: { operation, originalError: error.message, ...details },
    });
  }
}

export class ExternalServiceException extends BaseException {
  constructor(serviceName: string, operation: string, error: Error, details?: Record<string, any>) {
    super(`External service ${serviceName} failed: ${operation}`, HttpStatus.BAD_GATEWAY, {
      code: ErrorCode.EXTERNAL_SERVICE_ERROR,
      category: ErrorCategory.EXTERNAL_SERVICE,
      severity: ErrorSeverity.HIGH,
      details: { serviceName, operation, originalError: error.message, ...details },
    });
  }
}

export class ServiceUnavailableException extends BaseException {
  constructor(serviceName: string, details?: Record<string, any>) {
    super(`Service ${serviceName} is currently unavailable`, HttpStatus.SERVICE_UNAVAILABLE, {
      code: ErrorCode.SERVICE_UNAVAILABLE,
      category: ErrorCategory.SYSTEM,
      severity: ErrorSeverity.HIGH,
      details: { serviceName, ...details },
    });
  }
}

export class TimeoutException extends BaseException {
  constructor(operation: string, timeoutMs: number, details?: Record<string, any>) {
    super(`Operation ${operation} timed out after ${timeoutMs}ms`, HttpStatus.REQUEST_TIMEOUT, {
      code: ErrorCode.TIMEOUT_ERROR,
      category: ErrorCategory.SYSTEM,
      severity: ErrorSeverity.MEDIUM,
      details: { operation, timeoutMs, ...details },
    });
  }
}

export class InternalServerException extends BaseException {
  constructor(message: string, details?: Record<string, any>) {
    super(message, HttpStatus.INTERNAL_SERVER_ERROR, {
      code: ErrorCode.INTERNAL_SERVER_ERROR,
      category: ErrorCategory.SYSTEM,
      severity: ErrorSeverity.CRITICAL,
      details,
    });
  }
}

export class ValidationException extends BaseException {
  constructor(field: string, value: any, constraint: string, details?: Record<string, any>) {
    super(`Validation failed for field '${field}': ${constraint}`, HttpStatus.BAD_REQUEST, {
      code: ErrorCode.VALIDATION_ERROR,
      category: ErrorCategory.VALIDATION,
      severity: ErrorSeverity.LOW,
      details: { field, value, constraint, ...details },
    });
  }
}

export class InvalidRequestFormatException extends BaseException {
  constructor(expectedFormat: string, receivedFormat: string, details?: Record<string, any>) {
    super(
      `Invalid request format. Expected: ${expectedFormat}, Received: ${receivedFormat}`,
      HttpStatus.BAD_REQUEST,
      {
        code: ErrorCode.INVALID_REQUEST_FORMAT,
        category: ErrorCategory.VALIDATION,
        severity: ErrorSeverity.LOW,
        details: { expectedFormat, receivedFormat, ...details },
      }
    );
  }
}

export class MissingRequiredFieldsException extends BaseException {
  constructor(missingFields: string[], details?: Record<string, any>) {
    super(`Missing required fields: ${missingFields.join(', ')}`, HttpStatus.BAD_REQUEST, {
      code: ErrorCode.MISSING_REQUIRED_FIELDS,
      category: ErrorCategory.VALIDATION,
      severity: ErrorSeverity.LOW,
      details: { missingFields, ...details },
    });
  }
}

export class InvalidQueryParametersException extends BaseException {
  constructor(invalidParams: string[], details?: Record<string, any>) {
    super(`Invalid query parameters: ${invalidParams.join(', ')}`, HttpStatus.BAD_REQUEST, {
      code: ErrorCode.INVALID_QUERY_PARAMETERS,
      category: ErrorCategory.VALIDATION,
      severity: ErrorSeverity.LOW,
      details: { invalidParams, ...details },
    });
  }
}
