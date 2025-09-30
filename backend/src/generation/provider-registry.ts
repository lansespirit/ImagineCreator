import type { ImageGenerationProvider } from './providers/interface';
import type { ModelStrategy, NormalizedParams, ProviderContext, ProviderId } from './providers/types';

export class ProviderRegistry {
  private providers: Map<ProviderId, ImageGenerationProvider> = new Map();

  register(provider: ImageGenerationProvider): void {
    this.providers.set(provider.id, provider);
  }

  get(id: ProviderId): ImageGenerationProvider | undefined {
    return this.providers.get(id);
  }

  list(): ImageGenerationProvider[] {
    return Array.from(this.providers.values());
  }

  resolve(strategy: ModelStrategy): ImageGenerationProvider | undefined {
    if (strategy === 'auto') {
      // 简单示例：按注册顺序优先选第一个
      return this.list()[0];
    }
    return this.get(strategy);
  }
}

export function chooseProvider(
  registry: ProviderRegistry,
  strategy: ModelStrategy,
  _params: NormalizedParams,
  _ctx?: ProviderContext
): ImageGenerationProvider | undefined {
  // 预留：可在此加入根据质量/尺寸/预算/SLO 的路由逻辑
  return registry.resolve(strategy);
}

