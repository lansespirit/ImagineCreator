import { HttpStatus } from '@nestjs/common';
import { BaseException } from './base.exception';
import { ErrorCode, ErrorSeverity, ErrorCategory } from '../types/enums';

export class FileNotFoundException extends BaseException {
  constructor(filePath: string, details?: Record<string, any>) {
    super(`File not found: ${filePath}`, HttpStatus.NOT_FOUND, {
      code: ErrorCode.FILE_NOT_FOUND,
      category: ErrorCategory.FILE_HANDLING,
      severity: ErrorSeverity.LOW,
      details: { filePath, ...details },
    });
  }
}

export class FileTooLargeException extends BaseException {
  constructor(filename: string, size: number, maxSize: number, details?: Record<string, any>) {
    super(
      `File ${filename} is too large: ${size} bytes (max: ${maxSize} bytes)`,
      HttpStatus.PAYLOAD_TOO_LARGE,
      {
        code: ErrorCode.FILE_TOO_LARGE,
        category: ErrorCategory.FILE_HANDLING,
        severity: ErrorSeverity.LOW,
        details: { filename, size, maxSize, ...details },
      }
    );
  }
}

export class InvalidFileTypeException extends BaseException {
  constructor(
    filename: string,
    receivedType: string,
    allowedTypes: string[],
    details?: Record<string, any>
  ) {
    super(
      `Invalid file type for ${filename}: ${receivedType}. Allowed types: ${allowedTypes.join(', ')}`,
      HttpStatus.UNSUPPORTED_MEDIA_TYPE,
      {
        code: ErrorCode.INVALID_FILE_TYPE,
        category: ErrorCategory.FILE_HANDLING,
        severity: ErrorSeverity.LOW,
        details: { filename, receivedType, allowedTypes, ...details },
      }
    );
  }
}

export class StorageException extends BaseException {
  constructor(operation: string, error: Error, details?: Record<string, any>) {
    super(`Storage operation failed: ${operation}`, HttpStatus.INTERNAL_SERVER_ERROR, {
      code: ErrorCode.STORAGE_ERROR,
      category: ErrorCategory.SYSTEM,
      severity: ErrorSeverity.HIGH,
      details: { operation, originalError: error.message, ...details },
    });
  }
}

export class UploadFailedException extends BaseException {
  constructor(filename: string, reason: string, details?: Record<string, any>) {
    super(`Upload failed for ${filename}: ${reason}`, HttpStatus.INTERNAL_SERVER_ERROR, {
      code: ErrorCode.UPLOAD_FAILED,
      category: ErrorCategory.FILE_HANDLING,
      severity: ErrorSeverity.MEDIUM,
      details: { filename, reason, ...details },
    });
  }
}
