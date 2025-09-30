export type JobStage =
  | 'queued'
  | 'running'
  | 'generating'
  | 'postprocessing'
  | 'uploading'
  | 'safety_check'
  | 'succeeded'
  | 'failed'
  | 'cancelled';

export interface JobProgressEvent {
  jobId: string;
  userId?: string;
  percent: number; // 0-100
  stage: JobStage;
  provider?: string;
  attempt?: number;
  message?: string;
}

export interface JobQueuedEvent {
  jobId: string;
  userId?: string;
  queuedAt: string;
}

export interface JobStartedEvent {
  jobId: string;
  userId?: string;
  provider?: string;
  attempt?: number;
  startedAt: string;
}

export interface JobFailedEvent {
  jobId: string;
  userId?: string;
  provider?: string;
  attempt?: number;
  code: string;
  reason: string;
  retryable: boolean;
}

export interface JobCompletedEvent {
  jobId: string;
  userId?: string;
  provider?: string;
  latencyMs: number;
  images: Array<{ url?: string; base64?: string; metadata?: Record<string, unknown> }>;
  cost?: { amount: number; currency: string; units?: string; measured?: Record<string, number> };
}

