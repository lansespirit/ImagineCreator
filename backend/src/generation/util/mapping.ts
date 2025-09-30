import type { NormalizedParams } from '../providers/types';

export function ensureDefaults(p: Partial<NormalizedParams>): NormalizedParams {
  const width = clamp(Math.round(p.width ?? 1024), 256, 2048);
  const height = clamp(Math.round(p.height ?? 1024), 256, 2048);
  return {
    prompt: p.prompt ?? '',
    negativePrompt: p.negativePrompt,
    width,
    height,
    quality: p.quality ?? 'standard',
    count: clamp(Math.round(p.count ?? 1), 1, 8),
    seed: p.seed,
    cfgScale: p.cfgScale,
    steps: p.steps,
    style: p.style,
    refs: p.refs ?? [],
    safety: p.safety,
    extras: p.extras ?? {},
  };
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function toSizeString(width: number, height: number): string {
  return `${width}x${height}`;
}

export function pickNearestOpenAIImageSize(width: number, height: number): string {
  // OpenAI images historically support square sizes and two portrait/landscape options.
  const allowed = [
    [256, 256],
    [512, 512],
    [1024, 1024],
    [1024, 1792],
    [1792, 1024],
  ];
  let best = allowed[2];
  let bestScore = Number.POSITIVE_INFINITY;
  for (const [w, h] of allowed) {
    const s = Math.hypot(w - width, h - height);
    if (s < bestScore) {
      best = [w, h];
      bestScore = s;
    }
  }
  return toSizeString(best[0], best[1]);
}

export function normalizeSteps(val: number | undefined, min = 4, max = 50, def = 28): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return def;
  return clamp(Math.round(val), min, max);
}

export function normalizeCfg(val: number | undefined, min = 0, max = 20, def = 7): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return def;
  return clamp(val, min, max);
}

export function measuredMPx(width: number, height: number, count = 1): number {
  return (width * height * Math.max(1, count)) / 1_000_000;
}

