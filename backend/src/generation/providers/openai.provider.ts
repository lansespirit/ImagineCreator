import { ProviderError, SafetyBlockedError, BudgetExceededError } from './errors';
import type {
  EditParams,
  NormalizedParams,
  ProviderCapabilities,
  ProviderContext,
  ProviderResult,
  VariationParams,
} from './types';
import type { ImageGenerationProvider } from './interface';
import { ensureDefaults, pickNearestOpenAIImageSize } from '../util/mapping';
import { computeCost } from '../util/cost';
import OpenAI from 'openai';
import { fetch, FormData, File } from 'undici';
import { Buffer } from 'node:buffer';

export class OpenAIProvider implements ImageGenerationProvider {
  public readonly id = 'openai' as const;

  getCapabilities(): ProviderCapabilities {
    return {
      id: this.id,
      displayName: 'OpenAI gpt-image-1',
      models: ['gpt-image-1'],
      maxSize: { width: 2048, height: 2048 },
      supportsEdit: true,
      supportsVariations: true,
      supportsRefs: true,
      supportsSeed: false,
      safetyLevels: ['strict', 'standard'],
      costHint: '按像素/张计费（参考OpenAI定价）',
    };
  }

  async generate(params: NormalizedParams, ctx?: ProviderContext): Promise<ProviderResult> {
    const started = Date.now();
    const p = ensureDefaults(params);

    // 预算校验（按Mpx或每张计价）
    const costCfg = {
      priceUsdPerMPx: envNumber('OPENAI_PRICE_USD_PER_MPX'),
      priceUsdPerImage: envNumber('OPENAI_PRICE_USD_PER_IMAGE'),
      currency: process.env.CURRENCY || 'USD',
    } as const;
    const predictedCost = computeCost(this.id, p.width, p.height, p.count, costCfg);
    if (ctx?.budgetUsdCents && predictedCost?.amount) {
      if (predictedCost.amount * 100 > ctx.budgetUsdCents) {
        throw new BudgetExceededError('Predicted cost exceeds budget', { predictedCost });
      }
    }

    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    if (!client.apiKey) throw new ProviderError('OPENAI_API_KEY not configured', 'CONFIG', false);

    const size = pickNearestOpenAIImageSize(p.width, p.height);
    const quality = p.quality === 'hd' ? 'hd' : 'standard';
    const n = p.count ?? 1;

    try {
      const resp = await client.images.generate({
        model: 'gpt-image-1',
        prompt: p.prompt,
        size: size as any,
        quality,
        n,
        // response_format: 'b64_json', // 若需base64
      });

      const images = (resp.data ?? []).map((it: any) => ({
        url: it.url,
        base64: it.b64_json,
        metadata: { revised_prompt: resp.data?.[0]?.revised_prompt },
      }));

      return {
        provider: this.id,
        model: 'gpt-image-1',
        prompt: p.prompt,
        images,
        latencyMs: Date.now() - started,
        cost: predictedCost,
        raw: resp,
      };
    } catch (err: any) {
      const { retryable, safety } = classifyOpenAIError(err);
      if (safety) throw new SafetyBlockedError(err.message, { code: err.code });
      throw new ProviderError(err.message || 'OpenAI error', err.code || 'OPENAI_ERROR', retryable, {
        status: err.status,
      });
    }
  }

  async edit(params: EditParams, ctx?: ProviderContext): Promise<ProviderResult> {
    const started = Date.now();
    const p = ensureDefaults(params);
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new ProviderError('OPENAI_API_KEY not configured', 'CONFIG');

    const size = pickNearestOpenAIImageSize(p.width, p.height);
    const n = p.count ?? 1;

    // Build multipart
    const form = new FormData();
    form.set('model', 'gpt-image-1');
    form.set('prompt', p.prompt);
    form.set('n', String(n));
    form.set('size', size);

    // image
    const imageFile = await refToFile(params.image, 'image.png');
    form.set('image', imageFile);
    // optional mask
    if (params.image.maskBase64 || params.image.maskUrl) {
      const maskFile = await maskRefToFile(params.image, 'mask.png');
      form.set('mask', maskFile);
    }

    try {
      const resp = await fetch('https://api.openai.com/v1/images/edits', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}` },
        body: form as any,
      } as any);
      if (!resp.ok) {
        const txt = await resp.text();
        const { retryable, safety } = classifyOpenAIError({ status: resp.status, message: txt });
        if (safety) throw new SafetyBlockedError('Safety blocked by OpenAI', { status: resp.status });
        throw new ProviderError(`OpenAI edit error: ${txt}`, `HTTP_${resp.status}`, retryable);
      }
      const json = (await resp.json()) as any;
      const images = (json.data ?? []).map((it: any) => ({ url: it.url, base64: it.b64_json }));
      return {
        provider: this.id,
        model: 'gpt-image-1',
        prompt: p.prompt,
        images,
        latencyMs: Date.now() - started,
        raw: json,
      };
    } catch (err: any) {
      const { retryable, safety } = classifyOpenAIError(err);
      if (safety) throw new SafetyBlockedError(err.message, { code: err.code });
      throw new ProviderError(err.message || 'OpenAI edit error', err.code || 'OPENAI_ERROR', retryable);
    }
  }

  async variations(params: VariationParams, ctx?: ProviderContext): Promise<ProviderResult> {
    const started = Date.now();
    const p = ensureDefaults(params);
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) throw new ProviderError('OPENAI_API_KEY not configured', 'CONFIG');

    const size = pickNearestOpenAIImageSize(p.width, p.height);
    const n = p.count ?? 1;

    const form = new FormData();
    form.set('model', 'gpt-image-1');
    form.set('n', String(n));
    form.set('size', size);
    const imageFile = await refToFile(params.image, 'image.png');
    form.set('image', imageFile);

    try {
      const resp = await fetch('https://api.openai.com/v1/images/variations', {
        method: 'POST',
        headers: { Authorization: `Bearer ${apiKey}` },
        body: form as any,
      } as any);
      if (!resp.ok) {
        const txt = await resp.text();
        const { retryable, safety } = classifyOpenAIError({ status: resp.status, message: txt });
        if (safety) throw new SafetyBlockedError('Safety blocked by OpenAI', { status: resp.status });
        throw new ProviderError(`OpenAI variations error: ${txt}`, `HTTP_${resp.status}`, retryable);
      }
      const json = (await resp.json()) as any;
      const images = (json.data ?? []).map((it: any) => ({ url: it.url, base64: it.b64_json }));
      return {
        provider: this.id,
        model: 'gpt-image-1',
        prompt: p.prompt,
        images,
        latencyMs: Date.now() - started,
        raw: json,
      };
    } catch (err: any) {
      const { retryable, safety } = classifyOpenAIError(err);
      if (safety) throw new SafetyBlockedError(err.message, { code: err.code });
      throw new ProviderError(err.message || 'OpenAI variations error', err.code || 'OPENAI_ERROR', retryable);
    }
  }
}

function envNumber(k: string): number | undefined {
  const v = process.env[k];
  if (v == null || v === '') return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
}

function classifyOpenAIError(err: any): { retryable: boolean; safety: boolean } {
  const status = err?.status ?? err?.response?.status;
  const code = err?.code ?? err?.response?.data?.error?.code;
  const msg = (err?.message || '').toLowerCase();
  if (status === 429 || (status >= 500 && status <= 599)) return { retryable: true, safety: false };
  if (code === 'content_policy_violation' || msg.includes('safety') || msg.includes('policy')) {
    return { retryable: false, safety: true };
  }
  return { retryable: false, safety: false };
}

async function refToFile(ref: { imageUrl?: string; imageBase64?: string }, filename: string): Promise<File> {
  if (ref.imageBase64) {
    const buf = Buffer.from(ref.imageBase64, 'base64');
    return new File([buf], filename, { type: 'image/png' });
  }
  if (ref.imageUrl) {
    const r = await fetch(ref.imageUrl);
    const ab = await r.arrayBuffer();
    return new File([Buffer.from(ab)], filename, { type: r.headers.get('content-type') || 'image/png' });
  }
  throw new ProviderError('No image provided for edit/variation', 'BAD_REQUEST');
}

async function maskRefToFile(ref: { maskUrl?: string; maskBase64?: string }, filename: string): Promise<File> {
  if (ref.maskBase64) {
    const buf = Buffer.from(ref.maskBase64, 'base64');
    return new File([buf], filename, { type: 'image/png' });
  }
  if (ref.maskUrl) {
    const r = await fetch(ref.maskUrl);
    const ab = await r.arrayBuffer();
    return new File([Buffer.from(ab)], filename, { type: r.headers.get('content-type') || 'image/png' });
  }
  throw new ProviderError('Mask not provided', 'BAD_REQUEST');
}
