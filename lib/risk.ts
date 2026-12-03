// PerpGuard — risk math (display-layer only).
// Venue-authoritative numbers (liq price, health, funding rate) always come
// from the venue SDK/API. Everything here is derived FROM those numbers
// and is labelled "estimated" in the UI where it is an approximation.

import type { HealthStatus, Position } from './types';

/** Distance to liquidation, % of mark price. Positive = safe. */
export function distancePct(side: 'long' | 'short', mark: number, liq: number | null): number | null {
  if (liq === null || liq <= 0 || mark <= 0) return null;
  if (side === 'long') return ((mark - liq) / mark) * 100;
  return ((liq - mark) / mark) * 100;
}

/** Distance to liquidation in $ of price move (always >= 0 when safe). */
export function distanceUsd(side: 'long' | 'short', mark: number, liq: number | null): number | null {
  if (liq === null || mark <= 0) return null;
  return side === 'long' ? mark - liq : liq - mark;
}

/**
 * Per-position health score 0-100, from distance-to-liquidation only.
 * score = 100 * (1 - 5/(dist+5)): dist 1% -> 17, 5% -> 50, 10% -> 67,
 * 20% -> 80, 50% -> 92. Documented in "How it's calculated".
 * A position with no liquidation price (cannot be liquidated) scores 100.
 */
export function healthFromDistance(distPct: number | null): number {
  if (distPct === null) return 100;
  if (distPct <= 0) return 0;
  return Math.round(100 * (1 - 5 / (distPct + 5)));
}

export function statusFromScore(score: number): HealthStatus {
  if (score <= 0) return 'liquidatable';
  if (score < 40) return 'critical';
  if (score < 70) return 'watch';
  return 'healthy';
}

export function statusLabel(s: HealthStatus): string {
  return s === 'healthy' ? 'Sehat' : s === 'watch' ? 'Waspada' : s === 'critical' ? 'Kritis' : 'Terlikuidasi';
}

/** Sort: most dangerous first (lowest health, then largest notional). */
export function sortByDanger(a: Position, b: Position): number {
  if (a.healthScore !== b.healthScore) return a.healthScore - b.healthScore;
  return b.notionalUsd - a.notionalUsd;
}

/** Account-level health = worst position health (a chain is only as strong as its weakest link). */
export function accountHealth(positions: Position[]): number | null {
  if (positions.length === 0) return null;
  return Math.min(...positions.map((p) => p.healthScore));
}

// ---------------------------------------------------------------------------
// De-risk actions (isolated-margin approximation, labelled "estimated").
// Adding collateral C shifts the liq price by C / |size| in price terms.
// Reducing size by Z% scales the distance by 1/(1-Z) in the simple model.
// ---------------------------------------------------------------------------

export interface DeriskAction {
  kind: 'add-collateral' | 'reduce-size' | 'set-stop';
  title: string;
  detail: string;
  /** new distance % after the action (null if not computable) */
  newDistancePct: number | null;
  /** new liq price after the action (null if not computable) */
  newLiqPrice: number | null;
}

export function deriskActions(p: Position): DeriskAction[] {
  const out: DeriskAction[] = [];
  const sizeAbs = Math.abs(p.sizeBase);
  if (p.liqPrice === null || p.distancePct === null || sizeAbs <= 0) return out;

  // 1) Add collateral: target = double the current distance (or +10pp, whichever is larger)
  const targetDist = Math.max(p.distancePct * 2, p.distancePct + 10);
  const distUsdMove = (targetDist / 100) * p.markPrice - (p.distancePct / 100) * p.markPrice;
  const addCollateral = Math.max(0, distUsdMove * sizeAbs);
  if (addCollateral > 0) {
    const newLiq = p.side === 'long' ? p.liqPrice - distUsdMove : p.liqPrice + distUsdMove;
    out.push({
      kind: 'add-collateral',
      title: `Tambah collateral ~$${fmtUsd(addCollateral)}`,
      detail: `Jarak likuidasi ${fmtPct(p.distancePct)} → ~${fmtPct(targetDist)} (estimasi)`,
      newDistancePct: targetDist,
      newLiqPrice: newLiq,
    });
  }

  // 2) Reduce size by 50% -> distance roughly doubles in the simple model
  const newDist50 = p.distancePct / 0.5;
  const newLiq50 =
    p.side === 'long' ? p.markPrice - (p.markPrice - p.liqPrice) / 0.5 : p.markPrice + (p.liqPrice - p.markPrice) / 0.5;
  out.push({
    kind: 'reduce-size',
    title: 'Kurangi ukuran 50%',
    detail: `Jarak likuidasi ${fmtPct(p.distancePct)} → ~${fmtPct(newDist50)} (estimasi)`,
    newDistancePct: newDist50,
    newLiqPrice: newLiq50,
  });

  // 3) Stop-loss halfway to liquidation
  const stopPrice = p.side === 'long' ? p.markPrice - (p.markPrice - p.liqPrice) / 2 : p.markPrice + (p.liqPrice - p.markPrice) / 2;
  const lossAtStop = Math.abs(p.markPrice - stopPrice) * sizeAbs;
  out.push({
    kind: 'set-stop',
    title: `Pasang stop di $${fmtPrice(stopPrice)}`,
    detail: `Setengah jalan ke likuidasi — rugi di stop ~$${fmtUsd(lossAtStop)} (sebelum fee)`,
    newDistancePct: p.distancePct / 2,
    newLiqPrice: null,
  });
  return out;
}

/** Days until the liq price drifts onto the mark price if price stays flat and bleed continues. */
export function daysUntilLiqDrift(freeCollateralUsd: number | null, bleedUsdPerDay: number | null): number | null {
  if (freeCollateralUsd === null || bleedUsdPerDay === null || bleedUsdPerDay <= 0) return null;
  return freeCollateralUsd / bleedUsdPerDay;
}

// ---------------------------------------------------------------------------
// Formatting helpers
// ---------------------------------------------------------------------------

export function fmtUsd(n: number | null | undefined): string {
  if (n === null || n === undefined || !isFinite(n)) return '—';
  const abs = Math.abs(n);
  const v = abs >= 1000 ? n.toLocaleString('en-US', { maximumFractionDigits: 0 }) : n.toFixed(2);
  return (n < 0 ? '-' : '') + '$' + v.replace('-', '');
}

export function fmtPrice(n: number | null | undefined): string {
  if (n === null || n === undefined || !isFinite(n)) return '—';
  if (n >= 1000) return n.toLocaleString('en-US', { maximumFractionDigits: 2 });
  if (n >= 10) return n.toFixed(2);
  return n.toFixed(4);
}

export function fmtPct(n: number | null | undefined, digits = 1): string {
  if (n === null || n === undefined || !isFinite(n)) return '—';
  return `${n.toFixed(digits)}%`;
}

export function fmtSignedUsd(n: number | null | undefined): string {
  if (n === null || n === undefined || !isFinite(n)) return '—';
  return (n >= 0 ? '+' : '-') + fmtUsd(Math.abs(n));
}

export function timeAgo(iso: string): string {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 5) return 'baru saja';
  if (s < 60) return `${Math.floor(s)} dtk lalu`;
  return `${Math.floor(s / 60)} mnt lalu`;
}
