import type {
  EditParams,
  NormalizedParams,
  ProviderCapabilities,
  ProviderContext,
  ProviderResult,
  VariationParams,
} from './types';
import type { ImageGenerationProvider } from './interface';
import { ensureDefaults, normalizeCfg, normalizeSteps } from '../util/mapping';
import { computeCost } from '../util/cost';
import { ProviderError, SafetyBlockedError, BudgetExceededError } from './errors';
import { fetch } from 'undici';

export class FluxProvider implements ImageGenerationProvider {
  public readonly id = 'flux' as const;

  getCapabilities(): ProviderCapabilities {
    return {
      id: this.id,
      displayName: 'FLUX (Black Forest Labs)',
      models: ['flux.1-dev', 'flux.1-schnell', 'flux.1-pro'],
      maxSize: { width: 2048, height: 2048 },
      supportsEdit: true,
      supportsVariations: true,
      supportsRefs: true,
      supportsSeed: true,
      safetyLevels: ['standard', 'off'],
      costHint: '第三方推理/自托成本（GPU与平台费用）',
    };
  }

  async generate(params: NormalizedParams, ctx?: ProviderContext): Promise<ProviderResult> {
    const started = Date.now();
    const p = ensureDefaults(params);

    const costCfg = {
      priceUsdPerMPx: envNumber('FLUX_PRICE_USD_PER_MPX'),
      priceUsdPerImage: envNumber('FLUX_PRICE_USD_PER_IMAGE'),
      currency: process.env.CURRENCY || 'USD',
    } as const;
    const predictedCost = computeCost(this.id, p.width, p.height, p.count, costCfg);
    if (ctx?.budgetUsdCents && predictedCost?.amount) {
      if (predictedCost.amount * 100 > ctx.budgetUsdCents) {
        throw new BudgetExceededError('Predicted cost exceeds budget', { predictedCost });
      }
    }

    const apiType = (process.env.FLUX_API_TYPE || 'generic').toLowerCase();
    const baseUrl = process.env.FLUX_API_URL; // e.g. self-hosted endpoint
    const apiKey = process.env.FLUX_API_KEY;
    if (!baseUrl) throw new ProviderError('FLUX_API_URL not configured', 'CONFIG');

    const body = {
      prompt: p.prompt,
      negative_prompt: p.negativePrompt,
      width: p.width,
      height: p.height,
      num_images: p.count ?? 1,
      steps: normalizeSteps(p.steps, 4, 50, 28),
      guidance_scale: normalizeCfg(p.cfgScale, 0, 20, 7),
      seed: p.seed,
      refs: p.refs,
      quality: p.quality,
    };

    try {
      const resp = await fetch(`${baseUrl.replace(/\/$/, '')}/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
        },
        body: JSON.stringify(body),
      } as any);

      if (!resp.ok) {
        const txt = await resp.text();
        const { retryable, safety } = classifyFluxError(resp.status, txt);
        if (safety) throw new SafetyBlockedError('Safety blocked by FLUX backend', { status: resp.status });
        throw new ProviderError(`FLUX error: ${txt}`, `HTTP_${resp.status}`, retryable);
      }
      const json = (await resp.json()) as any;
      const images = (json.images || json.output || []).map((x: any) => ({
        url: x.url,
        base64: x.base64 || x.b64_json,
        metadata: x.metadata,
      }));

      return {
        provider: this.id,
        model: json?.model || 'flux.1-dev',
        prompt: p.prompt,
        images,
        latencyMs: Date.now() - started,
        cost: predictedCost,
        raw: json,
      };
    } catch (err: any) {
      throw new ProviderError(err.message || 'FLUX error', 'FLUX_ERROR', isRetryableNetwork(err));
    }
  }

  async edit(params: EditParams, ctx?: ProviderContext): Promise<ProviderResult> {
    const started = Date.now();
    return {
      provider: this.id,
      model: 'flux.1-dev',
      prompt: params.prompt,
      images: [],
      latencyMs: Date.now() - started,
      warnings: ['stub: edit not implemented'],
    };
  }

  async variations(params: VariationParams, ctx?: ProviderContext): Promise<ProviderResult> {
    const started = Date.now();
    return {
      provider: this.id,
      model: 'flux.1-dev',
      prompt: params.prompt,
      images: [],
      latencyMs: Date.now() - started,
      warnings: ['stub: variations not implemented'],
    };
  }
}

function envNumber(k: string): number | undefined {
  const v = process.env[k];
  if (v == null || v === '') return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

function isRetryableNetwork(err: any): boolean {
  const msg = (err?.message || '').toLowerCase();
  return msg.includes('timeout') || msg.includes('ecconnreset') || msg.includes('econnrefused');
}

function classifyFluxError(status: number, body: string): { retryable: boolean; safety: boolean } {
  if (status === 429 || (status >= 500 && status <= 599)) return { retryable: true, safety: false };
  const lower = body.toLowerCase();
  if (lower.includes('nsfw') || lower.includes('safety') || lower.includes('blocked')) {
    return { retryable: false, safety: true };
  }
  return { retryable: false, safety: false };
}
