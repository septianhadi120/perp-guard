// Jupiter Perpetuals — REST API (perps-api.jup.ag), no key.
// Schema verified live 3 Dec 2026 against wallets with open positions
// (see BUILD.md): /v1/positions returns liquidationPrice, entryPrice,
// markPrice, leverage, collateralUsd (raw, /1e6), pnlAfterFeesUsd,
// borrowFeesUsd (accumulated), side, size (USD notional), createdTime.
// The liquidation price comes FROM the API (authoritative) — we never
// re-derive it from a guessed formula. JLP vs Beta: the response carries
// no market-type field, so positions are labelled "Jupiter Perps" and the
// bleed model (borrow fees) is stated in "How it's calculated".

import type { Position, VenueResult } from './types';
import { distancePct, distanceUsd, healthFromDistance, statusFromScore } from './risk';

const BASE = 'https://perps-api.jup.ag/v1';

// Jupiter perps markets (verified via /v1/jlp-info custodies + API enum errors)
const MARKET_BY_MINT: Record<string, { symbol: string; market: string }> = {
  So11111111111111111111111111111111111111112: { symbol: 'SOL', market: 'SOL-PERP' },
  '7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs': { symbol: 'ETH', market: 'ETH-PERP' },
  '3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh': { symbol: 'WBTC', market: 'BTC-PERP' },
};

interface JupPosition {
  borrowFeesUsd: string;
  collateral: string;
  collateralUsd: string;
  collateralMint: string;
  createdTime: number;
  entryPrice: string;
  leverage: string;
  liquidationPrice: string;
  marketMint: string;
  markPrice: string;
  pnlAfterFeesUsd: string;
  positionPubkey: string;
  side: 'long' | 'short';
  size: string;
  sizeUsdDelta: string;
  totalFeesUsd: string;
  updatedTime: number;
  value: string;
}

async function getJson<T>(url: string): Promise<T> {
  const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`Jupiter Perps HTTP ${res.status} on ${url}`);
  return (await res.json()) as T;
}

export async function fetchJupiter(wallet: string): Promise<VenueResult> {
  const fetchedAt = new Date().toISOString();
  try {
    const data = await getJson<{ dataList: JupPosition[]; count: number }>(
      `${BASE}/positions?walletAddress=${encodeURIComponent(wallet)}`,
    );
    const list = data.dataList ?? [];
    if (list.length === 0) {
      return {
        venue: 'Jupiter',
        status: 'empty',
        positions: [],
        account: null,
        note: 'Tidak ada posisi Jupiter Perps terbuka untuk wallet ini.',
        fetchedAt,
      };
    }
    const nowSec = Date.now() / 1000;
    const positions: Position[] = list.map((p) => {
      const m = MARKET_BY_MINT[p.marketMint] ?? {
        symbol: p.marketMint.slice(0, 4),
        market: p.marketMint.slice(0, 4) + '-PERP',
      };
      const mark = parseFloat(p.markPrice);
      const liq = parseFloat(p.liquidationPrice);
      const entry = parseFloat(p.entryPrice);
      const notional = parseFloat(p.size); // "size" is USD notional
      const collateralUsd = parseFloat(p.collateralUsd) / 1e6;
      const pnl = parseFloat(p.pnlAfterFeesUsd);
      const lev = parseFloat(p.leverage);
      const side = p.side === 'short' ? 'short' : 'long';
      const sizeBase = (side === 'short' ? -1 : 1) * (notional / (entry > 0 ? entry : mark));
      const ageHours = Math.max(0, (nowSec - p.createdTime) / 3600);
      const accruedBorrow = parseFloat(p.borrowFeesUsd);
      // Bleed: average borrow cost from accumulated fees over the position's life.
      const bleed = ageHours > 0.25 ? (accruedBorrow / ageHours) * 24 : null;
      const dist = distancePct(side, mark, liq);
      const score = healthFromDistance(dist);
      return {
        id: `jup-${p.positionPubkey}`,
        venue: 'Jupiter',
        rulebook: 'Jupiter JLP',
        market: m.market,
        baseSymbol: m.symbol,
        side,
        sizeBase,
        notionalUsd: notional,
        entryPrice: entry,
        markPrice: mark,
        liqPrice: liq > 0 ? liq : null,
        leverage: lev,
        collateralUsd,
        unrealizedPnlUsd: pnl,
        fundingRatePerHour: null, // API gives accumulated borrow fees, not a live rate
        accruedFeesUsd: accruedBorrow,
        ageHours,
        bleedUsdPerDay: bleed,
        bleedBasis: 'Rata-rata dari borrow fee terakumulasi sejak posisi dibuka',
        distancePct: dist,
        distanceUsd: distanceUsd(side, mark, liq),
        healthScore: score,
        status: statusFromScore(score),
        venueUrl: 'https://jup.ag/perps',
        estimated: false,
      };
    });
    const totalColl = positions.reduce((s, p) => s + p.collateralUsd, 0);
    return {
      venue: 'Jupiter',
      status: 'ok',
      positions,
      account: {
        venue: 'Jupiter',
        health: null, // Jupiter API has no account-level health; per-position scores are shown
        totalCollateralUsd: totalColl,
        marginRequirementUsd: null,
        freeCollateralUsd: null,
        unrealizedPnlUsd: positions.reduce((s, p) => s + p.unrealizedPnlUsd, 0),
        leverage: null,
      },
      note: null,
      fetchedAt,
    };
  } catch (e) {
    return {
      venue: 'Jupiter',
      status: 'error',
      positions: [],
      account: null,
      note: `Data Jupiter belum termuat: ${e instanceof Error ? e.message : 'unknown error'}`,
      fetchedAt,
    };
  }
}
