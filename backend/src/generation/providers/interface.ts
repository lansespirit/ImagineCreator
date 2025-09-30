import type {
  EditParams,
  NormalizedParams,
  ProviderCapabilities,
  ProviderContext,
  ProviderId,
  ProviderResult,
  VariationParams,
} from './types';

export interface ImageGenerationProvider {
  readonly id: ProviderId;

  getCapabilities(): ProviderCapabilities;

  generate(params: NormalizedParams, ctx?: ProviderContext): Promise<ProviderResult>;

  edit?(params: EditParams, ctx?: ProviderContext): Promise<ProviderResult>;

  variations?(params: VariationParams, ctx?: ProviderContext): Promise<ProviderResult>;
}

