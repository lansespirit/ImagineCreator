import { Injectable } from '@nestjs/common';
import { ensureDefaults } from '../../util/mapping';
import type { ModelStrategy, NormalizedParams } from '../../providers/types';
import { JobQueueService } from './queue/job-queue.service';
import { JobStoreService } from './store/job-store.service';
import { IdempotencyService } from './services/idempotency.service';
import { QuotaService } from './services/quota.service';
import { measuredMPx } from '../../util/mapping';

export interface CreateJobInput {
  userId?: string;
  strategy: ModelStrategy;
  params: Partial<NormalizedParams> & { prompt: string };
  budgetUsdCents?: number;
  idempotencyKey?: string;
}

@Injectable()
export class JobsService {
  constructor(
    private readonly queue: JobQueueService,
    private readonly store: JobStoreService,
    private readonly idem: IdempotencyService,
    private readonly quota: QuotaService,
  ) {}

  async createJob(input: CreateJobInput) {
    const normalized = ensureDefaults(input.params);

    // Quota checks (per minute)
    const userKey = input.userId || 'anon';
    const maxImgs = Number(process.env.QUOTA_MAX_IMAGES_PER_MINUTE || 0);
    const maxMpx = Number(process.env.QUOTA_MAX_MPX_PER_MINUTE || 0);
    if (maxImgs > 0) {
      const okImgs = await this.quota.consumeImages(userKey, normalized.count ?? 1, maxImgs);
      if (!okImgs) throw new Error('Image quota exceeded');
    }
    if (maxMpx > 0) {
      const mpx = measuredMPx(normalized.width, normalized.height, normalized.count ?? 1);
      const okMpx = await this.quota.consumeMPx(userKey, mpx, maxMpx);
      if (!okMpx) throw new Error('Pixel quota exceeded');
    }

    // Idempotency: return existing job if present
    if (input.idempotencyKey) {
      const existing = await this.idem.get(userKey, input.idempotencyKey);
      if (existing) return { jobId: existing };
    }

    const { jobId } = await this.queue.enqueue({
      userId: input.userId,
      strategy: input.strategy,
      params: normalized,
      mode: 'generate',
      budgetUsdCents: input.budgetUsdCents,
      idempotencyKey: input.idempotencyKey,
    });

    // Bind idempotency after enqueue
    if (input.idempotencyKey) {
      const ttl = Number(process.env.IDEMPOTENCY_TTL_SEC || 24 * 3600);
      await this.idem.setIfAbsent(userKey, input.idempotencyKey, jobId, ttl);
    }

    return { jobId };
  }

  async createEditJob(input: CreateJobInput & { image: { imageUrl?: string; imageBase64?: string; maskUrl?: string; maskBase64?: string } }) {
    const normalized = ensureDefaults(input.params);
    const userKey = input.userId || 'anon';

    // Quotas
    const maxImgs = Number(process.env.QUOTA_MAX_IMAGES_PER_MINUTE || 0);
    const maxMpx = Number(process.env.QUOTA_MAX_MPX_PER_MINUTE || 0);
    if (maxImgs > 0) {
      const okImgs = await this.quota.consumeImages(userKey, normalized.count ?? 1, maxImgs);
      if (!okImgs) throw new Error('Image quota exceeded');
    }
    if (maxMpx > 0) {
      const mpx = measuredMPx(normalized.width, normalized.height, normalized.count ?? 1);
      const okMpx = await this.quota.consumeMPx(userKey, mpx, maxMpx);
      if (!okMpx) throw new Error('Pixel quota exceeded');
    }

    if (input.idempotencyKey) {
      const existing = await this.idem.get(userKey, input.idempotencyKey);
      if (existing) return { jobId: existing };
    }

    const { jobId } = await this.queue.enqueue({
      userId: input.userId,
      strategy: input.strategy,
      params: normalized,
      mode: 'edit',
      image: input.image,
      budgetUsdCents: input.budgetUsdCents,
      idempotencyKey: input.idempotencyKey,
    });
    if (input.idempotencyKey) {
      const ttl = Number(process.env.IDEMPOTENCY_TTL_SEC || 24 * 3600);
      await this.idem.setIfAbsent(userKey, input.idempotencyKey, jobId, ttl);
    }
    return { jobId };
  }

  async createVariationJob(input: CreateJobInput & { image: { imageUrl?: string; imageBase64?: string } }) {
    const normalized = ensureDefaults(input.params);
    const userKey = input.userId || 'anon';

    const maxImgs = Number(process.env.QUOTA_MAX_IMAGES_PER_MINUTE || 0);
    const maxMpx = Number(process.env.QUOTA_MAX_MPX_PER_MINUTE || 0);
    if (maxImgs > 0) {
      const okImgs = await this.quota.consumeImages(userKey, normalized.count ?? 1, maxImgs);
      if (!okImgs) throw new Error('Image quota exceeded');
    }
    if (maxMpx > 0) {
      const mpx = measuredMPx(normalized.width, normalized.height, normalized.count ?? 1);
      const okMpx = await this.quota.consumeMPx(userKey, mpx, maxMpx);
      if (!okMpx) throw new Error('Pixel quota exceeded');
    }

    if (input.idempotencyKey) {
      const existing = await this.idem.get(userKey, input.idempotencyKey);
      if (existing) return { jobId: existing };
    }

    const { jobId } = await this.queue.enqueue({
      userId: input.userId,
      strategy: input.strategy,
      params: normalized,
      mode: 'variation',
      image: input.image,
      budgetUsdCents: input.budgetUsdCents,
      idempotencyKey: input.idempotencyKey,
    });
    if (input.idempotencyKey) {
      const ttl = Number(process.env.IDEMPOTENCY_TTL_SEC || 24 * 3600);
      await this.idem.setIfAbsent(userKey, input.idempotencyKey, jobId, ttl);
    }
    return { jobId };
  }

  getJob(jobId: string) {
    return this.store.get(jobId);
  }

  cancelJob(jobId: string) {
    return this.store.cancel(jobId);
  }

  async queueMetrics() {
    return this.queue.metrics();
  }
}
