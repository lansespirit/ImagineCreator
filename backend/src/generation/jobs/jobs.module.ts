import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { JobsController } from './jobs.controller';
import { JobsService } from './jobs.service';
import { JobsGateway } from './events/jobs.gateway';
import { JobsEventBus } from './events/jobs.eventbus';
import { JobsSseService } from './events/jobs.sse';
import { JobQueueService } from './queue/job-queue.service';
import { JobStoreService } from './store/job-store.service';
import { ProviderRegistry } from '../provider-registry';
import { OpenAIProvider } from '../providers/openai.provider';
import { GoogleImagenProvider } from '../providers/google.provider';
import { FluxProvider } from '../providers/flux.provider';
import { RedisProvider } from './infra/redis.provider';
import { IdempotencyService } from './services/idempotency.service';
import { QuotaService } from './services/quota.service';
import { ImageGenerationProcessor } from './processors/image-generation.processor';

@Module({
  imports: [
    BullModule.forRoot({
      connection: { url: process.env.REDIS_URL || 'redis://localhost:6379' },
    }),
    BullModule.registerQueue({ name: 'image-generation' }),
  ],
  controllers: [JobsController],
  providers: [
    JobsService,
    JobsGateway,
    JobsEventBus,
    JobsSseService,
    JobQueueService,
    JobStoreService,
    RedisProvider,
    IdempotencyService,
    QuotaService,
    ImageGenerationProcessor,
    // Provider registry & providers
    {
      provide: OpenAIProvider,
      useFactory: () => new OpenAIProvider(),
    },
    {
      provide: GoogleImagenProvider,
      useFactory: () => new GoogleImagenProvider(),
    },
    {
      provide: FluxProvider,
      useFactory: () => new FluxProvider(),
    },
    {
      provide: ProviderRegistry,
      useFactory: (openai: OpenAIProvider, google: GoogleImagenProvider, flux: FluxProvider) => {
        const reg = new ProviderRegistry();
        reg.register(openai);
        reg.register(google);
        reg.register(flux);
        return reg;
      },
      inject: [OpenAIProvider, GoogleImagenProvider, FluxProvider],
    },
  ],
})
export class JobsModule {}
