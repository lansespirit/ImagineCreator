import { HttpException, HttpStatus } from '@nestjs/common';
import { ErrorCode, ErrorSeverity, ErrorCategory } from '../types/enums';

export interface ErrorMetadata {
  code: ErrorCode;
  category: ErrorCategory;
  severity: ErrorSeverity;
  details?: Record<string, any> | undefined;
  timestamp?: Date;
  requestId?: string;
  userId?: string;
  correlationId?: string;
  stack?: string;
}

/**
 * Base exception class for all custom exceptions in the system
 * Provides consistent error structure and metadata handling
 */
export abstract class BaseException extends HttpException {
  public readonly errorCode: ErrorCode;
  public readonly category: ErrorCategory;
  public readonly severity: ErrorSeverity;
  public readonly details?: Record<string, any> | undefined;
  public readonly timestamp: Date;
  public readonly requestId?: string | undefined;
  public readonly userId?: string | undefined;
  public readonly correlationId?: string | undefined;

  constructor(message: string, statusCode: HttpStatus, metadata: ErrorMetadata) {
    super(
      {
        statusCode,
        error: metadata.code,
        message,
        category: metadata.category,
        severity: metadata.severity,
        details: metadata.details,
        timestamp: metadata.timestamp || new Date(),
        requestId: metadata.requestId,
        userId: metadata.userId,
        correlationId: metadata.correlationId,
      },
      statusCode
    );

    this.errorCode = metadata.code;
    this.category = metadata.category;
    this.severity = metadata.severity;
    this.details = metadata.details ?? undefined;
    this.timestamp = metadata.timestamp || new Date();
    this.requestId = metadata.requestId ?? undefined;
    this.userId = metadata.userId ?? undefined;
    this.correlationId = metadata.correlationId ?? undefined;

    // Ensure the name of this error is the same as the class name
    this.name = this.constructor.name;

    // Capture stack trace if available
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }

  /**
   * Get a JSON representation of the error
   */
  toJSON(): Record<string, any> {
    return {
      name: this.name,
      message: this.message,
      statusCode: this.getStatus(),
      errorCode: this.errorCode,
      category: this.category,
      severity: this.severity,
      details: this.details,
      timestamp: this.timestamp,
      requestId: this.requestId,
      userId: this.userId,
      correlationId: this.correlationId,
      stack: this.stack,
    };
  }

  /**
   * Get a user-friendly error message
   */
  getUserFriendlyMessage(): string {
    return this.message;
  }

  /**
   * Check if error should be logged
   */
  shouldLog(): boolean {
    return this.severity === ErrorSeverity.HIGH || this.severity === ErrorSeverity.CRITICAL;
  }

  /**
   * Check if error should be reported to external monitoring
   */
  shouldReport(): boolean {
    return this.severity === ErrorSeverity.CRITICAL;
  }
}
