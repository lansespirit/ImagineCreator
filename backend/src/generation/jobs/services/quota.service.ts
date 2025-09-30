import { Inject, Injectable } from '@nestjs/common';
import type IORedis from 'ioredis';
import { REDIS_TOKEN } from '../infra/redis.provider';

@Injectable()
export class QuotaService {
  constructor(@Inject(REDIS_TOKEN) private readonly redis: IORedis) {}

  private key(prefix: string, userId: string, windowSec: number) {
    const bucket = Math.floor(Date.now() / (windowSec * 1000));
    return `quota:${prefix}:${userId}:${bucket}`;
  }

  async consumeImages(userId: string, count: number, limitPerMinute: number): Promise<boolean> {
    if (!limitPerMinute || limitPerMinute <= 0) return true;
    const k = this.key('img', userId, 60);
    const v = await this.redis.incrby(k, count);
    if (v === count) await this.redis.expire(k, 60);
    return v <= limitPerMinute;
  }

  async consumeMPx(userId: string, mpx: number, limitPerMinute: number): Promise<boolean> {
    if (!limitPerMinute || limitPerMinute <= 0) return true;
    const scaled = Math.ceil(mpx * 100); // store as integer (0.01 MPx units)
    const k = this.key('mpx', userId, 60);
    const v = await this.redis.incrby(k, scaled);
    if (v === scaled) await this.redis.expire(k, 60);
    return v <= Math.floor(limitPerMinute * 100);
  }
}

