import { Injectable } from '@nestjs/common';
import { JobsGateway } from './jobs.gateway';
import { JobsSseService } from './jobs.sse';
import type {
  JobCompletedEvent,
  JobFailedEvent,
  JobProgressEvent,
  JobQueuedEvent,
  JobStartedEvent,
} from './jobs.events';

@Injectable()
export class JobsEventBus {
  constructor(private readonly gateway: JobsGateway, private readonly sse: JobsSseService) {}

  queued(e: JobQueuedEvent) {
    this.gateway.server.to(`job:${e.jobId}`).emit('job_queued', e);
    if (e.userId) this.gateway.server.to(`user:${e.userId}`).emit('job_queued', e);
    this.sse.broadcast(e.jobId, { event: 'job_queued', data: e });
    this.sse.broadcastUser(e.userId, { event: 'job_queued', data: e });
  }

  started(e: JobStartedEvent) {
    this.gateway.server.to(`job:${e.jobId}`).emit('job_started', e);
    if (e.userId) this.gateway.server.to(`user:${e.userId}`).emit('job_started', e);
    this.sse.broadcast(e.jobId, { event: 'job_started', data: e });
    this.sse.broadcastUser(e.userId, { event: 'job_started', data: e });
  }

  progress(e: JobProgressEvent) {
    this.gateway.server.to(`job:${e.jobId}`).emit('job_progress', e);
    if (e.userId) this.gateway.server.to(`user:${e.userId}`).emit('job_progress', e);
    this.sse.broadcast(e.jobId, { event: 'job_progress', data: e });
    this.sse.broadcastUser(e.userId, { event: 'job_progress', data: e });
  }

  failed(e: JobFailedEvent) {
    this.gateway.server.to(`job:${e.jobId}`).emit('job_failed', e);
    if (e.userId) this.gateway.server.to(`user:${e.userId}`).emit('job_failed', e);
    this.sse.broadcast(e.jobId, { event: 'job_failed', data: e });
    this.sse.broadcastUser(e.userId, { event: 'job_failed', data: e });
  }

  completed(e: JobCompletedEvent) {
    this.gateway.server.to(`job:${e.jobId}`).emit('job_completed', e);
    if (e.userId) this.gateway.server.to(`user:${e.userId}`).emit('job_completed', e);
    this.sse.broadcast(e.jobId, { event: 'job_completed', data: e });
    this.sse.broadcastUser(e.userId, { event: 'job_completed', data: e });
  }
}
