import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggingMiddleware implements NestMiddleware {
  private readonly logger = new Logger('APIGateway');

  use(req: Request, res: Response, next: NextFunction): void {
    const start = Date.now();
    const { method, originalUrl, ip, headers } = req;
    
    // Generate request ID if not present
    const requestId = headers['x-request-id'] || this.generateRequestId();
    req.headers['x-request-id'] = requestId;

    const userAgent = headers['user-agent'] || 'unknown';
    const authorization = headers['authorization'] ? 'Bearer ***' : 'none';

    this.logger.log(
      `[${requestId}] ${method} ${originalUrl} - ${ip} - ${userAgent} - Auth: ${authorization}`
    );

    res.on('finish', () => {
      const duration = Date.now() - start;
      const { statusCode } = res;
      const contentLength = res.getHeader('content-length') || 0;

      this.logger.log(
        `[${requestId}] ${method} ${originalUrl} - ${statusCode} - ${duration}ms - ${contentLength}bytes`
      );
    });

    next();
  }

  private generateRequestId(): string {
    return Math.random().toString(36).substr(2, 9);
  }
}