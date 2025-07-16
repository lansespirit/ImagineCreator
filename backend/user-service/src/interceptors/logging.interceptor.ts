import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request, Response } from 'express';
import { CustomLoggerService } from '../loggers/logger.config';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(private readonly logger: CustomLoggerService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const { method, url, headers, ip } = request;
    const userAgent = request.get('User-Agent') ?? '';
    const requestId = headers['x-request-id'] as string;
    const startTime = Date.now();

    // Log incoming request
    this.logger.logRequest({
      method,
      url,
      userAgent,
      ...(ip && { ip }),
      requestId,
      timestamp: new Date().toISOString(),
    });

    return next.handle().pipe(
      tap({
        next: _data => {
          const responseTime = Date.now() - startTime;

          // Log successful response
          this.logger.logResponse({
            method,
            url,
            statusCode: response.statusCode,
            responseTime,
            requestId,
            timestamp: new Date().toISOString(),
          });
        },
        error: error => {
          const responseTime = Date.now() - startTime;

          // Log error response
          this.logger.error('Request failed', error.stack, 'HTTP', {
            method,
            url,
            statusCode: (error as Error & { status?: number }).status ?? 500,
            responseTime,
            requestId,
            userAgent,
            ...(ip && { ip }),
            timestamp: new Date().toISOString(),
          });
        },
      })
    );
  }
}
