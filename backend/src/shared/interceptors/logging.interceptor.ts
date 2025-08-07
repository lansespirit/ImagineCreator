import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Request, Response } from 'express';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const ctx = context.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();
    
    const { method, url, ip } = request;
    const userAgent = request.get('User-Agent') || '';
    const startTime = Date.now();

    // Log incoming request
    this.logger.log(`[${method}] ${url} - ${ip} - ${userAgent}`);

    return next.handle().pipe(
      tap(() => {
        const { statusCode } = response;
        const contentLength = response.get('content-length') || '0';
        const responseTime = Date.now() - startTime;

        // Log response
        this.logger.log(
          `[${method}] ${url} - ${statusCode} - ${contentLength}bytes - ${responseTime}ms`,
        );

        // Log slow requests (> 1000ms)
        if (responseTime > 1000) {
          this.logger.warn(
            `Slow request detected: [${method}] ${url} - ${responseTime}ms`,
          );
        }
      }),
    );
  }
}