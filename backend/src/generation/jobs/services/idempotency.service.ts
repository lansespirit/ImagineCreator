import { Inject, Injectable } from '@nestjs/common';
import { createHash, randomUUID } from 'crypto';
import type IORedis from 'ioredis';
import { REDIS_TOKEN } from '../infra/redis.provider';

@Injectable()
export class IdempotencyService {
  constructor(@Inject(REDIS_TOKEN) private readonly redis: IORedis) {}

  private key(userId: string, idempotencyKey: string): string {
    return `idem:${userId}:${idempotencyKey}`;
  }

  async get(userId: string, idempotencyKey: string): Promise<string | null> {
    const k = this.key(userId, idempotencyKey);
    return this.redis.get(k);
  }

  async setIfAbsent(userId: string, idempotencyKey: string, jobId: string, ttlSec: number): Promise<boolean> {
    const k = this.key(userId, idempotencyKey);
    const ok = await this.redis.set(k, jobId, 'EX', ttlSec, 'NX');
    return ok === 'OK';
  }
}
