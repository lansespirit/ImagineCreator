import { HttpStatus } from '@nestjs/common';
import { BaseException } from './base.exception';
import { ErrorCode, ErrorSeverity, ErrorCategory } from '../types/enums';

export class MetricsCollectionFailedException extends BaseException {
  constructor(metricType: string, reason: string, details?: Record<string, any>) {
    super(
      `Metrics collection failed for ${metricType}: ${reason}`,
      HttpStatus.INTERNAL_SERVER_ERROR,
      {
        code: ErrorCode.METRICS_COLLECTION_FAILED,
        category: ErrorCategory.SYSTEM,
        severity: ErrorSeverity.MEDIUM,
        details: { metricType, reason, ...details },
      }
    );
  }
}

export class ExportFailedException extends BaseException {
  constructor(format: string, reason: string, details?: Record<string, any>) {
    super(`Export failed for format ${format}: ${reason}`, HttpStatus.INTERNAL_SERVER_ERROR, {
      code: ErrorCode.EXPORT_FAILED,
      category: ErrorCategory.SYSTEM,
      severity: ErrorSeverity.MEDIUM,
      details: { format, reason, ...details },
    });
  }
}

export class InvalidDateRangeException extends BaseException {
  constructor(startDate: Date, endDate: Date, details?: Record<string, any>) {
    super(
      `Invalid date range: start date ${startDate.toISOString()} is after end date ${endDate.toISOString()}`,
      HttpStatus.BAD_REQUEST,
      {
        code: ErrorCode.INVALID_DATE_RANGE,
        category: ErrorCategory.VALIDATION,
        severity: ErrorSeverity.LOW,
        details: { startDate, endDate, ...details },
      }
    );
  }
}
