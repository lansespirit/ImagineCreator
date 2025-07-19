import { HttpStatus } from '@nestjs/common';
import { BaseException } from './base.exception';
import { ErrorCode, ErrorSeverity, ErrorCategory } from '../types/enums';

export class TemplateNotFoundException extends BaseException {
  constructor(templateId: string, details?: Record<string, any>) {
    super(`Template not found: ${templateId}`, HttpStatus.NOT_FOUND, {
      code: ErrorCode.TEMPLATE_NOT_FOUND,
      category: ErrorCategory.BUSINESS_LOGIC,
      severity: ErrorSeverity.LOW,
      details: { templateId, ...details },
    });
  }
}

export class TemplateInvalidException extends BaseException {
  constructor(templateId: string, reason: string, details?: Record<string, any>) {
    super(`Template ${templateId} is invalid: ${reason}`, HttpStatus.BAD_REQUEST, {
      code: ErrorCode.TEMPLATE_INVALID,
      category: ErrorCategory.VALIDATION,
      severity: ErrorSeverity.LOW,
      details: { templateId, reason, ...details },
    });
  }
}

export class TemplateAccessDeniedException extends BaseException {
  constructor(templateId: string, userId: string, details?: Record<string, any>) {
    super(`Access denied to template ${templateId} for user ${userId}`, HttpStatus.FORBIDDEN, {
      code: ErrorCode.TEMPLATE_ACCESS_DENIED,
      category: ErrorCategory.AUTHORIZATION,
      severity: ErrorSeverity.MEDIUM,
      details: { templateId, userId, ...details },
    });
  }
}
