import { Processor, WorkerHost, OnWorkerEvent, InjectQueue } from '@nestjs/bullmq';
import { Queue, Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import type { GenerationJobData, GenerationJobResult } from '../queue/types';
import { JobsEventBus } from '../events/jobs.eventbus';
import { JobStoreService } from '../store/job-store.service';
import { ProviderRegistry, chooseProvider } from '../../provider-registry';
import type { NormalizedParams } from '../../providers/types';

const QUEUE = 'image-generation';

@Processor(QUEUE)
export class ImageGenerationProcessor extends WorkerHost {
  private readonly logger = new Logger(ImageGenerationProcessor.name);

  constructor(
    private readonly bus: JobsEventBus,
    private readonly store: JobStoreService,
    private readonly registry: ProviderRegistry,
    @InjectQueue(QUEUE) private readonly queue: Queue<GenerationJobData, GenerationJobResult>,
  ) {
    super();
  }

  async process(job: Job<GenerationJobData, GenerationJobResult>): Promise<GenerationJobResult> {
    const data = job.data as GenerationJobData;
    const { jobId, userId, params, strategy, budgetUsdCents, mode, image } = data;
    const attempt = (job.attemptsMade ?? 0) + 1;
    await this.store.update(jobId, { status: 'running', stage: 'running', percent: 1, attempt });
    this.bus.started({ jobId, userId, attempt, provider: undefined, startedAt: new Date().toISOString() });

    const provider = chooseProvider(this.registry, strategy, params);
    if (!provider) throw new Error('No provider available');

    await this.store.update(jobId, { stage: 'generating', provider: provider.id, percent: 5 });
    this.bus.progress({ jobId, userId, stage: 'generating', percent: 5, provider: provider.id, attempt });

    const state = await this.store.get(jobId);
    if (state?.cancelled) {
      await this.store.update(jobId, { status: 'cancelled', stage: 'cancelled', percent: 100 });
      return { provider: provider.id, images: [], latencyMs: 0 };
    }

    const abort = new AbortController();
    const started = Date.now();
    try {
      let res;
      const ctx = { userId, budgetUsdCents, requestId: jobId, abortSignal: abort.signal } as const;
      if (mode === 'generate') {
        res = await provider.generate(params as NormalizedParams, ctx);
      } else if (mode === 'edit') {
        res = await (provider.edit ? provider.edit({ ...(params as any), image: image! }, ctx) : provider.generate(params as NormalizedParams, ctx));
      } else if (mode === 'variation') {
        res = await (provider.variations ? provider.variations({ ...(params as any), image: image! }, ctx) : provider.generate(params as NormalizedParams, ctx));
      } else {
        res = await provider.generate(params as NormalizedParams, ctx);
      }
      const result: GenerationJobResult = {
        provider: provider.id,
        latencyMs: Date.now() - started,
        images: res.images,
        cost: res.cost,
      };
      return result;
    } catch (err: any) {
      const code = err?.code || 'GENERATION_ERROR';
      const retryable = !!err?.retryable || false;
      const msg = err?.message || 'Unknown error';
      await this.store.update(jobId, { status: 'failed', stage: 'failed', percent: 100, error: { code, message: msg, retryable } });
      this.bus.failed({ jobId, userId, code, reason: msg, retryable, provider: provider.id, attempt });
      throw err;
    }
  }

  @OnWorkerEvent('completed')
  async onCompleted({ jobId, returnvalue }: { jobId: string; returnvalue: GenerationJobResult }) {
    try {
      const state = await this.queue.getJob(jobId);
      const data = (state as any)?.data as GenerationJobData | undefined;
      if (!data) return;
      await this.store.update(data.jobId, { status: 'succeeded', stage: 'succeeded', percent: 100, result: returnvalue });
      this.bus.completed({ jobId: data.jobId, userId: data.userId, provider: returnvalue?.provider, latencyMs: returnvalue?.latencyMs ?? 0, images: returnvalue?.images ?? [], cost: returnvalue?.cost });
    } catch {}
  }
}
