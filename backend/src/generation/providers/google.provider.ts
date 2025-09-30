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
import { ensureDefaults, normalizeCfg, normalizeSteps } from '../util/mapping';
import { computeCost } from '../util/cost';
import { GoogleAuth } from 'google-auth-library';
import { fetch } from 'undici';
import { Buffer } from 'node:buffer';

export class GoogleImagenProvider implements ImageGenerationProvider {
  public readonly id = 'google' as const;

  getCapabilities(): ProviderCapabilities {
    return {
      id: this.id,
      displayName: 'Google Imagen',
      models: ['imagen-3', 'imagen-4'],
      maxSize: { width: 2048, height: 2048 },
      supportsEdit: true,
      supportsVariations: true,
      supportsRefs: true,
      supportsSeed: false,
      safetyLevels: ['strict', 'standard'],
      costHint: 'Vertex AI 计费（区域、像素、请求数）',
    };
  }

  async generate(params: NormalizedParams, ctx?: ProviderContext): Promise<ProviderResult> {
    const started = Date.now();
    const p = ensureDefaults(params);

    const costCfg = {
      priceUsdPerMPx: envNumber('GOOGLE_IMAGEN_PRICE_USD_PER_MPX'),
      priceUsdPerImage: envNumber('GOOGLE_IMAGEN_PRICE_USD_PER_IMAGE'),
      currency: process.env.CURRENCY || 'USD',
    } as const;
    const predictedCost = computeCost(this.id, p.width, p.height, p.count, costCfg);
    if (ctx?.budgetUsdCents && predictedCost?.amount) {
      if (predictedCost.amount * 100 > ctx.budgetUsdCents) {
        throw new BudgetExceededError('Predicted cost exceeds budget', { predictedCost });
      }
    }

    const project = process.env.GOOGLE_PROJECT_ID;
    const location = process.env.GOOGLE_LOCATION || 'us-central1';
    const modelId = process.env.GOOGLE_IMAGEN_MODEL || 'imagen-3.0-fast';
    const overrideEndpoint = process.env.GOOGLE_VERTEX_IMAGE_ENDPOINT; // 可覆盖完整URL
    if (!project) throw new ProviderError('GOOGLE_PROJECT_ID not configured', 'CONFIG');

    // 鉴权
    const auth = new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/cloud-platform'] });
    const client = await auth.getClient();
    const token = await client.getAccessToken();
    if (!token.token) throw new ProviderError('Google access token unavailable', 'AUTH');

    const endpoint =
      overrideEndpoint ||
      `https://${location}-aiplatform.googleapis.com/v1/projects/${project}/locations/${location}/publishers/google/models/${modelId}:generateImages`;

    // 参考参数：不同Imagen版本字段可能不同，这里采用常见生成字段。
    const body = {
      instances: [
        {
          prompt: p.prompt,
          negative_prompt: p.negativePrompt,
          width: p.width,
          height: p.height,
          // 某些版本可能使用 'sampleCount' 或 'images'
          number_of_images: p.count ?? 1,
          // 可选：步骤与cfg并非所有版本都支持
          steps: normalizeSteps(p.steps),
          guidance_scale: normalizeCfg(p.cfgScale),
        },
      ],
      parameters: {
        // 安全/质量
        safetyFilterLevel: p.safety?.level ?? 'standard',
        quality: p.quality === 'hd' ? 'hires' : 'standard',
      },
    };

    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.token}`,
        },
        body: JSON.stringify(body),
      } as any);

      if (!resp.ok) {
        const txt = await resp.text();
        const { retryable, safety } = classifyGoogleError(resp.status, txt);
        if (safety) throw new SafetyBlockedError('Safety blocked by Google Imagen', { status: resp.status });
        throw new ProviderError(`Google Imagen error: ${txt}`, `HTTP_${resp.status}`, retryable);
      }
      const json = (await resp.json()) as any;

      // 常见形态：predictions 数组，含 base64 bytes 或 URL
      const predictions = json?.predictions || json?.candidates || [];
      const images = predictions.map((p: any) => ({
        url: p?.imageUri || p?.contentUrl,
        base64: p?.bytesBase64Encoded || p?.b64_json,
        metadata: p?.safetyAttributes || p?.metadata,
      }));

      return {
        provider: this.id,
        model: modelId,
        prompt: params.prompt,
        images,
        latencyMs: Date.now() - started,
        cost: predictedCost,
        raw: json,
      };
    } catch (err: any) {
      throw new ProviderError(err.message || 'Google Imagen error', 'GOOGLE_IMAGEN_ERROR', isRetryableNetwork(err));
    }
  }

  async edit(params: EditParams, ctx?: ProviderContext): Promise<ProviderResult> {
    const started = Date.now();
    const p = ensureDefaults(params);
    // Convert input image/mask to base64 (if provided)
    const imageBase64 = await toBase64FromRef(params.image);
    const maskBase64 = params.image.maskBase64 || (params.image.maskUrl ? await toBase64FromUrl(params.image.maskUrl) : undefined);

    const project = process.env.GOOGLE_PROJECT_ID;
    const location = process.env.GOOGLE_LOCATION || 'us-central1';
    const modelId = process.env.GOOGLE_IMAGEN_MODEL || 'imagen-3.0-fast';
    if (!project) throw new ProviderError('GOOGLE_PROJECT_ID not configured', 'CONFIG');

    const auth = new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/cloud-platform'] });
    const client = await auth.getClient();
    const token = await client.getAccessToken();
    if (!token.token) throw new ProviderError('Google access token unavailable', 'AUTH');

    const endpoint = `https://${location}-aiplatform.googleapis.com/v1/projects/${project}/locations/${location}/publishers/google/models/${modelId}:generateImages`;

    const body = {
      instances: [
        {
          prompt: p.prompt,
          image: imageBase64 ? { bytesBase64Encoded: imageBase64 } : undefined,
          mask: maskBase64 ? { bytesBase64Encoded: maskBase64 } : undefined,
          width: p.width,
          height: p.height,
          number_of_images: p.count ?? 1,
          steps: normalizeSteps(p.steps),
          guidance_scale: normalizeCfg(p.cfgScale),
        },
      ],
      parameters: {
        safetyFilterLevel: p.safety?.level ?? 'standard',
        quality: p.quality === 'hd' ? 'hires' : 'standard',
      },
    };

    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token.token}`,
        },
        body: JSON.stringify(body),
      } as any);
      if (!resp.ok) {
        const txt = await resp.text();
        const { retryable, safety } = classifyGoogleError(resp.status, txt);
        if (safety) throw new SafetyBlockedError('Safety blocked by Google Imagen', { status: resp.status });
        throw new ProviderError(`Google edit error: ${txt}`, `HTTP_${resp.status}`, retryable);
      }
      const json = (await resp.json()) as any;
      const predictions = json?.predictions || json?.candidates || [];
      const images = predictions.map((p: any) => ({ url: p?.imageUri || p?.contentUrl, base64: p?.bytesBase64Encoded }));
      return {
        provider: this.id,
        model: modelId,
        prompt: params.prompt,
        images,
        latencyMs: Date.now() - started,
        raw: json,
      };
    } catch (err: any) {
      throw new ProviderError(err.message || 'Google edit error', 'GOOGLE_IMAGEN_ERROR', isRetryableNetwork(err));
    }
  }

  async variations(params: VariationParams, ctx?: ProviderContext): Promise<ProviderResult> {
    const started = Date.now();
    // Variations: reuse edit without prompt change (or include prompt as hint)
    return this.edit({ ...params, image: params.image }, ctx);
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

function classifyGoogleError(status: number, body: string): { retryable: boolean; safety: boolean } {
  if (status === 429 || (status >= 500 && status <= 599)) return { retryable: true, safety: false };
  const lower = body.toLowerCase();
  if (lower.includes('safety') || lower.includes('blocked') || lower.includes('policy')) {
    return { retryable: false, safety: true };
  }
  return { retryable: false, safety: false };
}

async function toBase64FromRef(ref: { imageBase64?: string; imageUrl?: string }): Promise<string | undefined> {
  if (ref.imageBase64) return ref.imageBase64;
  if (ref.imageUrl) return toBase64FromUrl(ref.imageUrl);
  return undefined;
}

async function toBase64FromUrl(url: string): Promise<string> {
  const r = await fetch(url);
  const ab = await r.arrayBuffer();
  const buf = Buffer.from(ab);
  return buf.toString('base64');
}
