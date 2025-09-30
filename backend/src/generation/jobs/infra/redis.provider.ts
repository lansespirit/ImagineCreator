import { Provider } from '@nestjs/common';
import IORedis from 'ioredis';

export const REDIS_TOKEN = Symbol('GENERATION_REDIS');

export const RedisProvider: Provider = {
  provide: REDIS_TOKEN,
  useFactory: () => {
    const url = process.env.REDIS_URL || 'redis://localhost:6379';
    return new IORedis(url, {
      maxRetriesPerRequest: null,
      enableReadyCheck: true,
    });
  },
};

