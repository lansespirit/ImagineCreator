import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

export interface ErrorResponse {
  success: false;
  statusCode: number;
  error: string;
  message: string | string[];
  timestamp: string;
  path: string;
  requestId?: string;
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const requestId = request.headers['x-request-id'] as string;

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';
    let error = 'Internal Server Error';

    // Check if exception is HttpException-like (duck typing)
    // This handles cases where instanceof fails due to module resolution issues
    if (
      exception instanceof HttpException ||
      (exception &&
        typeof exception === 'object' &&
        'getStatus' in exception &&
        'getResponse' in exception &&
        typeof (exception as any).getStatus === 'function' &&
        typeof (exception as any).getResponse === 'function')
    ) {
      const httpException = exception as HttpException;
      status = httpException.getStatus();
      const errorResponse = httpException.getResponse();

      if (typeof errorResponse === 'object' && errorResponse !== null) {
        const errorObj = errorResponse as Record<string, unknown>;
        message = (errorObj['message'] as string | string[]) ?? httpException.message;
        error = (errorObj['error'] as string) ?? httpException.name;
      } else {
        message = errorResponse as string;
        error = httpException.name;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
      error = exception.name;
    }

    const errorResponse: ErrorResponse = {
      success: false,
      statusCode: status,
      error,
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
      requestId,
    };

    // Log error with structured data
    this.logger.error('Exception occurred', {
      statusCode: status,
      error,
      message,
      path: request.url,
      method: request.method,
      requestId,
      userAgent: request.get('User-Agent'),
      ip: request.ip,
      timestamp: errorResponse.timestamp,
      stack: exception instanceof Error ? exception.stack : undefined,
    });

    // Send error response
    response.status(status).json(errorResponse);
  }
}
