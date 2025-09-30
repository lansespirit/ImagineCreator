import { measuredMPx } from './mapping';
import type { CostBreakdown } from '../providers/types';

export interface CostConfig {
  priceUsdPerMPx?: number; // e.g. 0.04 = $0.04 per MPx
  priceUsdPerImage?: number; // alternative flat price per image
  currency?: string; // default USD
}

export function computeCost(
  provider: string,
  width: number,
  height: number,
  count: number | undefined,
  cfg: CostConfig
): CostBreakdown | undefined {
  const currency = cfg.currency ?? 'USD';
  const cnt = Math.max(1, count ?? 1);
  const mpx = measuredMPx(width, height, cnt);

  if (typeof cfg.priceUsdPerImage === 'number') {
    const amount = round2(cfg.priceUsdPerImage * cnt);
    return { amount, currency, units: 'image', measured: { images: cnt } };
  }

  if (typeof cfg.priceUsdPerMPx === 'number') {
    const amount = round2(cfg.priceUsdPerMPx * mpx);
    return { amount, currency, units: 'Mpx', measured: { mpx } };
  }

  return { amount: 0, currency, units: 'unknown', measured: { mpx } };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

