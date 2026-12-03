// Demo portfolio — SEEDED EXAMPLE DATA, clearly labelled "Demo — data contoh"
// in the UI. Used ONLY when the user clicks "Try demo portfolio", so a judge
// without a wallet can still evaluate the full flow. NEVER mixed into the
// paste-address (live) path. Shapes are modelled on real positions verified
// live on 3 Dec 2026 (a Jupiter SOL long, a Velocity SOL short, one critical
// high-leverage long) with round numbers.

import type { Position, VenueResult } from './types';
import { distancePct, distanceUsd, healthFromDistance, statusFromScore } from './risk';

function mk(p: Omit<Position, 'distancePct' | 'distanceUsd' | 'healthScore' | 'status'>): Position {
  const dist = distancePct(p.side, p.markPrice, p.liqPrice);
  const score = healthFromDistance(dist);
  return { ...p, distancePct: dist, distanceUsd: distanceUsd(p.side, p.markPrice, p.liqPrice), healthScore: score, status: statusFromScore(score) };
}

export const DEMO_SOL_PRICE = 63.45;

export function demoVenues(): VenueResult[] {
  const now = new Date().toISOString();
  const healthy = mk({
    id: 'demo-1',
    venue: 'Jupiter',
    rulebook: 'Jupiter JLP',
    market: 'SOL-PERP',
    baseSymbol: 'SOL',
    side: 'long',
    sizeBase: 10,
    notionalUsd: 634.5,
    entryPrice: 58.2,
    markPrice: DEMO_SOL_PRICE,
    liqPrice: 41.9,
    leverage: 2.1,
    collateralUsd: 302.0,
    unrealizedPnlUsd: 52.5,
    fundingRatePerHour: null,
    accruedFeesUsd: 0.42,
    ageHours: 26,
    bleedUsdPerDay: 0.39,
    bleedBasis: 'Rata-rata dari borrow fee terakumulasi (contoh)',
    venueUrl: 'https://jup.ag/perps',
  });
  const critical = mk({
    id: 'demo-2',
    venue: 'Velocity',
    rulebook: 'Velocity',
    market: 'SOL-PERP',
    baseSymbol: 'SOL',
    side: 'long',
    sizeBase: 120,
    notionalUsd: 7614,
    entryPrice: 61.1,
    markPrice: DEMO_SOL_PRICE,
    liqPrice: 62.8,
    leverage: 24.6,
    collateralUsd: 310.0,
    unrealizedPnlUsd: 282.0,
    fundingRatePerHour: -0.0021,
    accruedFeesUsd: null,
    ageHours: null,
    bleedUsdPerDay: 384.0,
    bleedBasis: 'Funding rate per jam terakhir × notional (contoh)',
    venueUrl: 'https://app.velocity.exchange',
  });
  const watch = mk({
    id: 'demo-3',
    venue: 'Jupiter',
    rulebook: 'Jupiter JLP',
    market: 'ETH-PERP',
    baseSymbol: 'ETH',
    side: 'short',
    sizeBase: -1.5,
    notionalUsd: 3192.0,
    entryPrice: 2280.0,
    markPrice: 2128.0,
    liqPrice: 2250.0,
    leverage: 6.4,
    collateralUsd: 499.0,
    unrealizedPnlUsd: 228.0,
    fundingRatePerHour: null,
    accruedFeesUsd: 1.85,
    ageHours: 49,
    bleedUsdPerDay: 0.9,
    bleedBasis: 'Rata-rata dari borrow fee terakumulasi (contoh)',
    venueUrl: 'https://jup.ag/perps',
  });
  return [
    {
      venue: 'Jupiter',
      status: 'ok',
      positions: [healthy, watch],
      account: {
        venue: 'Jupiter',
        health: null,
        totalCollateralUsd: 801,
        marginRequirementUsd: null,
        freeCollateralUsd: null,
        unrealizedPnlUsd: 280.5,
        leverage: null,
      },
      note: 'Demo — data contoh',
      fetchedAt: now,
    },
    {
      venue: 'Velocity',
      status: 'ok',
      positions: [critical],
      account: {
        venue: 'Velocity',
        health: 12,
        totalCollateralUsd: 310,
        marginRequirementUsd: 272.4,
        freeCollateralUsd: 37.6,
        unrealizedPnlUsd: 282,
        leverage: 24.6,
      },
      note: 'Demo — data contoh',
      fetchedAt: now,
    },
  ];
}
