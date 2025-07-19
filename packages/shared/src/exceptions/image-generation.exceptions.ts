import { HttpStatus } from '@nestjs/common';
import { BaseException } from './base.exception';
import { ErrorCode, ErrorSeverity, ErrorCategory } from '../types/enums';

export class ImageGenerationFailedException extends BaseException {
  constructor(reason: string, details?: Record<string, any>) {
    super(`Image generation failed: ${reason}`, HttpStatus.INTERNAL_SERVER_ERROR, {
      code: ErrorCode.IMAGE_GENERATION_FAILED,
      category: ErrorCategory.EXTERNAL_SERVICE,
      severity: ErrorSeverity.HIGH,
      details: { reason, ...details },
    });
  }
}

export class PromptTooLongException extends BaseException {
  constructor(length: number, maxLength: number, details?: Record<string, any>) {
    super(`Prompt is too long: ${length} characters (max: ${maxLength})`, HttpStatus.BAD_REQUEST, {
      code: ErrorCode.PROMPT_TOO_LONG,
      category: ErrorCategory.VALIDATION,
      severity: ErrorSeverity.LOW,
      details: { length, maxLength, ...details },
    });
  }
}

export class PromptInvalidException extends BaseException {
  constructor(reason: string, details?: Record<string, any>) {
    super(`Invalid prompt: ${reason}`, HttpStatus.BAD_REQUEST, {
      code: ErrorCode.PROMPT_INVALID,
      category: ErrorCategory.VALIDATION,
      severity: ErrorSeverity.LOW,
      details: { reason, ...details },
    });
  }
}

export class InvalidModelException extends BaseException {
  constructor(model: string, supportedModels: string[], details?: Record<string, any>) {
    super(
      `Invalid model: ${model}. Supported models: ${supportedModels.join(', ')}`,
      HttpStatus.BAD_REQUEST,
      {
        code: ErrorCode.INVALID_MODEL,
        category: ErrorCategory.VALIDATION,
        severity: ErrorSeverity.LOW,
        details: { model, supportedModels, ...details },
      }
    );
  }
}

export class InvalidImageSizeException extends BaseException {
  constructor(size: string, supportedSizes: string[], details?: Record<string, any>) {
    super(
      `Invalid image size: ${size}. Supported sizes: ${supportedSizes.join(', ')}`,
      HttpStatus.BAD_REQUEST,
      {
        code: ErrorCode.INVALID_IMAGE_SIZE,
        category: ErrorCategory.VALIDATION,
        severity: ErrorSeverity.LOW,
        details: { size, supportedSizes, ...details },
      }
    );
  }
}

export class InvalidImageFormatException extends BaseException {
  constructor(format: string, supportedFormats: string[], details?: Record<string, any>) {
    super(
      `Invalid image format: ${format}. Supported formats: ${supportedFormats.join(', ')}`,
      HttpStatus.BAD_REQUEST,
      {
        code: ErrorCode.INVALID_IMAGE_FORMAT,
        category: ErrorCategory.VALIDATION,
        severity: ErrorSeverity.LOW,
        details: { format, supportedFormats, ...details },
      }
    );
  }
}

export class ImageProcessingFailedException extends BaseException {
  constructor(operation: string, reason: string, details?: Record<string, any>) {
    super(
      `Image processing failed during ${operation}: ${reason}`,
      HttpStatus.INTERNAL_SERVER_ERROR,
      {
        code: ErrorCode.IMAGE_PROCESSING_FAILED,
        category: ErrorCategory.SYSTEM,
        severity: ErrorSeverity.HIGH,
        details: { operation, reason, ...details },
      }
    );
  }
}

export class BatchSizeExceededException extends BaseException {
  constructor(requested: number, maxSize: number, details?: Record<string, any>) {
    super(`Batch size ${requested} exceeds maximum allowed: ${maxSize}`, HttpStatus.BAD_REQUEST, {
      code: ErrorCode.BATCH_SIZE_EXCEEDED,
      category: ErrorCategory.VALIDATION,
      severity: ErrorSeverity.LOW,
      details: { requested, maxSize, ...details },
    });
  }
}

export class OpenAIAPIException extends BaseException {
  constructor(apiError: string, statusCode: number, details?: Record<string, any>) {
    super(
      `OpenAI API error: ${apiError}`,
      statusCode >= 500 ? HttpStatus.INTERNAL_SERVER_ERROR : HttpStatus.BAD_REQUEST,
      {
        code: ErrorCode.OPENAI_API_ERROR,
        category: ErrorCategory.EXTERNAL_SERVICE,
        severity: statusCode >= 500 ? ErrorSeverity.HIGH : ErrorSeverity.MEDIUM,
        details: { apiError, statusCode, ...details },
      }
    );
  }
}

export class RateLimitExceededException extends BaseException {
  constructor(
    service: string,
    resetTime?: Date,
    remaining?: number,
    details?: Record<string, any>
  ) {
    super(`Rate limit exceeded for ${service}`, HttpStatus.TOO_MANY_REQUESTS, {
      code: ErrorCode.RATE_LIMIT_EXCEEDED,
      category: ErrorCategory.RATE_LIMITING,
      severity: ErrorSeverity.MEDIUM,
      details: { service, resetTime, remaining, ...details },
    });
  }
}

export class QuotaExceededException extends BaseException {
  constructor(quotaType: string, current: number, limit: number, details?: Record<string, any>) {
    super(`${quotaType} quota exceeded: ${current}/${limit}`, HttpStatus.FORBIDDEN, {
      code: ErrorCode.QUOTA_EXCEEDED,
      category: ErrorCategory.RATE_LIMITING,
      severity: ErrorSeverity.MEDIUM,
      details: { quotaType, current, limit, ...details },
    });
  }
}

export class DailyLimitExceededException extends BaseException {
  constructor(
    limitType: string,
    current: number,
    limit: number,
    resetTime: Date,
    details?: Record<string, any>
  ) {
    super(
      `Daily ${limitType} limit exceeded: ${current}/${limit}. Resets at ${resetTime.toISOString()}`,
      HttpStatus.FORBIDDEN,
      {
        code: ErrorCode.DAILY_LIMIT_EXCEEDED,
        category: ErrorCategory.RATE_LIMITING,
        severity: ErrorSeverity.MEDIUM,
        details: { limitType, current, limit, resetTime, ...details },
      }
    );
  }
}
