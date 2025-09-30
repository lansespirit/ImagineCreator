import { Injectable, Logger } from '@nestjs/common';
import { Queue, JobsOptions } from 'bullmq';
import { randomUUID } from 'crypto';
import { JobsEventBus } from '../events/jobs.eventbus';
import { JobStoreService } from '../store/job-store.service';
import type { GenerationJobData, GenerationJobResult } from './types';
import { chooseProvider, ProviderRegistry } from '../../provider-registry';
import type { NormalizedParams } from '../../providers/types';
import { InjectQueue } from '@nestjs/bullmq';

const DEFAULT_QUEUE = 'image-generation';

@Injectable()
export class JobQueueService {
  private readonly logger = new Logger(JobQueueService.name);
  constructor(
    private readonly bus: JobsEventBus,
    private readonly store: JobStoreService,
    private readonly registry: ProviderRegistry,
    @InjectQueue(DEFAULT_QUEUE) private readonly queue: Queue<GenerationJobData, GenerationJobResult>,
  ) {}

  

  async enqueue(data: Omit<GenerationJobData, 'jobId' | 'attempt'>, opts?: JobsOptions) {
    const jobId = randomUUID();
    await this.store.create(jobId, data.userId);
    this.bus.queued({ jobId, userId: data.userId, queuedAt: new Date().toISOString() });
    await this.queue.add('generate', { ...data, jobId }, {
      attempts: Number(process.env.QUEUE_ATTEMPTS || 2),
      removeOnComplete: true,
      removeOnFail: true,
      ...opts,
    });
    return { jobId };
  }

  async metrics() {
    const counts = await this.queue.getJobCounts(
      'active',
      'waiting',
      'completed',
      'failed',
      'delayed',
      'paused',
    );
    const workers = await this.queue.getWorkers();
    return {
      queue: this.queue.name,
      counts,
      workers: workers?.length ?? 0,
      timestamp: new Date().toISOString(),
    };
  }
}
