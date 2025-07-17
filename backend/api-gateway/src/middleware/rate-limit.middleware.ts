import { Injectable, NestMiddleware, HttpException, HttpStatus } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { RateLimiterMemory } from 'rate-limiter-flexible';
import { ConfigService } from '@nestjs/config';
import { GatewayConfig } from '../config/gateway.config';

@Injectable()
export class RateLimitMiddleware implements NestMiddleware {
  private rateLimiter: RateLimiterMemory;

  constructor(private configService: ConfigService<{ gateway: GatewayConfig }>) {
    const config = this.configService.get('gateway.rateLimit', { infer: true });
    
    this.rateLimiter = new RateLimiterMemory({
      keyPrefix: 'api_gateway',
      points: config?.max || 100,
      duration: Math.floor((config?.windowMs || 15 * 60 * 1000) / 1000),
      blockDuration: 60, // Block for 1 minute
    });
  }

  async use(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const key = this.getClientIdentifier(req);
      await this.rateLimiter.consume(key);
      next();
    } catch (rejRes: any) {
      const remainingPoints = rejRes.remainingPoints || 0;
      const msBeforeNext = rejRes.msBeforeNext || 0;

      res.set({
        'X-RateLimit-Limit': String(this.rateLimiter.points),
        'X-RateLimit-Remaining': String(remainingPoints),
        'X-RateLimit-Reset': String(Math.round(msBeforeNext / 1000)),
      });

      throw new HttpException(
        {
          statusCode: HttpStatus.TOO_MANY_REQUESTS,
          message: 'Rate limit exceeded',
          error: 'Too Many Requests',
        },
        HttpStatus.TOO_MANY_REQUESTS
      );
    }
  }

  private getClientIdentifier(req: Request): string {
    // Try to get IP from various headers
    const forwarded = req.get('x-forwarded-for');
    const realIp = req.get('x-real-ip');
    const clientIp = forwarded?.split(',')[0] || realIp || req.connection.remoteAddress || req.ip;
    
    // For authenticated requests, use user ID
    const user = (req as any).user;
    if (user && user.sub) {
      return `user:${user.sub}`;
    }
    
    return `ip:${clientIp || 'unknown'}`;
  }
}