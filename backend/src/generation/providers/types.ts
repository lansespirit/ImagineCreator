export type ProviderId = 'openai' | 'google' | 'flux';

export type ModelStrategy = 'auto' | ProviderId;

export interface SafetySettings {
  level?: 'strict' | 'standard' | 'off';
  allowNSFW?: boolean;
}

export interface ReferenceImage {
  imageUrl?: string;
  imageBase64?: string;
  maskUrl?: string;
  maskBase64?: string;
}

export interface NormalizedParams {
  prompt: string;
  negativePrompt?: string;
  width: number;
  height: number;
  quality?: 'standard' | 'hd';
  count?: number;
  seed?: number;
  cfgScale?: number;
  steps?: number;
  style?: string;
  refs?: ReferenceImage[];
  safety?: SafetySettings;
  extras?: Record<string, unknown>;
}

export interface EditParams extends NormalizedParams {
  image: ReferenceImage; // source image to edit
}

export interface VariationParams extends NormalizedParams {
  image: ReferenceImage; // image to create variations from
}

export interface CostBreakdown {
  amount: number; // cost in currency units
  currency: string; // e.g. 'USD'
  units?: string; // e.g. 'image', 'Mpx'
  measured?: Record<string, number>; // e.g. { pixels: 1.024, requests: 1 }
}

export interface GeneratedImage {
  url?: string;
  base64?: string;
  metadata?: Record<string, unknown>;
}

export interface ProviderResult {
  provider: ProviderId;
  model?: string;
  prompt: string;
  images: GeneratedImage[];
  latencyMs: number;
  cost?: CostBreakdown;
  blocked?: boolean;
  warnings?: string[];
  raw?: unknown; // raw provider response for debugging/audit
}

export interface ProviderContext {
  userId?: string;
  requestId?: string;
  budgetUsdCents?: number;
  abortSignal?: AbortSignal;
  trace?: Record<string, unknown>;
}

export interface ProviderCapabilities {
  id: ProviderId;
  displayName: string;
  models: string[];
  maxSize: { width: number; height: number };
  supportsEdit: boolean;
  supportsVariations: boolean;
  supportsRefs: boolean;
  supportsSeed: boolean;
  safetyLevels: Array<SafetySettings['level']>;
  costHint?: string; // human readable pricing hint
}

