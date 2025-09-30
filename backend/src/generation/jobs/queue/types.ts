import type { ModelStrategy, NormalizedParams, ProviderResult, ReferenceImage } from '../../providers/types';

export type JobStatus =
  | 'queued'
  | 'running'
  | 'generating'
  | 'postprocessing'
  | 'uploading'
  | 'safety_check'
  | 'succeeded'
  | 'failed'
  | 'cancelled';

export type Operation = 'generate' | 'edit' | 'variation';

export interface GenerationJobData {
  jobId: string;
  userId?: string;
  strategy: ModelStrategy;
  params: NormalizedParams;
  mode: Operation;
  image?: ReferenceImage; // required for edit/variation
  budgetUsdCents?: number;
  idempotencyKey?: string;
  attempt?: number;
}

export interface GenerationJobResult {
  provider: string;
  latencyMs: number;
  images: ProviderResult['images'];
  cost?: ProviderResult['cost'];
}
