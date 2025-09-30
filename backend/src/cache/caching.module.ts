import { Global, Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Global()
@Module({
  imports: [
    ConfigModule,
    CacheModule.registerAsync({
      isGlobal: true,
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => {
        const redisEnabled = config.get<boolean>('app.cache.redis.enabled', false);
        const ttl = config.get<number>('app.cache.ttl', 300);
        const max = config.get<number>('app.cache.max', 1000);

        if (redisEnabled) {
          const { redisStore } = await import('cache-manager-ioredis-yet');
          return {
            store: redisStore as any,
            ttl: ttl * 1000, // ms
            max,
            host: config.get<string>('app.cache.redis.host', 'localhost'),
            port: config.get<number>('app.cache.redis.port', 6379),
            password: config.get<string>('app.cache.redis.password'),
            db: config.get<number>('app.cache.redis.db', 0),
          } as any;
        }

        // In-memory
        return {
          ttl: ttl * 1000, // ms
          max,
        };
      },
    }),
  ],
})
export class CachingModule {}

