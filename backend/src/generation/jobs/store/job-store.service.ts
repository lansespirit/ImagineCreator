import { Inject, Injectable } from '@nestjs/common';
import type { GenerationJobResult, JobStatus } from '../queue/types';
import type IORedis from 'ioredis';
import { REDIS_TOKEN } from '../infra/redis.provider';

export interface JobState {
  jobId: string;
  userId?: string;
  status: JobStatus;
  percent: number;
  stage: string;
  provider?: string;
  attempt?: number;
  result?: GenerationJobResult;
  error?: { code: string; message: string; retryable?: boolean };
  createdAt: string;
  updatedAt: string;
  cancelled?: boolean;
}

@Injectable()
export class JobStoreService {
  private ttlSec = Number(process.env.JOB_TTL_SEC || 3600);

  constructor(@Inject(REDIS_TOKEN) private readonly redis: IORedis) {}

  private key(jobId: string) {
    return `job:state:${jobId}`;
  }

  async create(jobId: string, userId?: string) {
    const now = new Date().toISOString();
    const state: JobState = {
      jobId,
      userId,
      status: 'queued',
      percent: 0,
      stage: 'queued',
      createdAt: now,
      updatedAt: now,
    } as JobState;
    await this.redis.set(this.key(jobId), JSON.stringify(state), 'EX', this.ttlSec);
    return state;
  }

  async get(jobId: string) {
    const raw = await this.redis.get(this.key(jobId));
    return raw ? (JSON.parse(raw) as JobState) : undefined;
  }

  async update(jobId: string, patch: Partial<JobState>) {
    const cur = await this.get(jobId);
    if (!cur) return;
    const next = { ...cur, ...patch, updatedAt: new Date().toISOString() } as JobState;
    await this.redis.set(this.key(jobId), JSON.stringify(next), 'EX', this.ttlSec);
    return next;
  }

  async cancel(jobId: string) {
    return this.update(jobId, { cancelled: true, status: 'cancelled', stage: 'cancelled', percent: 100 });
  }
}
