// Live prices from Jupiter Price API v3 (verified 200 on 3 Dec 2026).
// DO NOT use v2 / price.jup.ag/v6 — dead. Pyth Hermes is NOT in the
// critical path (401 verified).

import type { Prices } from './types';

export const MINTS: Record<string, string> = {
  SOL: 'So11111111111111111111111111111111111111112',
  ETH: '7vfCXTUXx5WJV5JADk17DUJ4ksgau7utNKj4b963voxs',
  WBTC: '3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh',
  BTC: '3NZ9JMVBmGAqocybic2c7LQCJScmgsAZ6vQqTDzcqmJh',
  USDC: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
  USDT: 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB',
};

const SYMBOLS = ['SOL', 'ETH', 'WBTC', 'USDC', 'USDT'];

export async function fetchPrices(): Promise<Prices> {
  const ids = SYMBOLS.map((s) => MINTS[s]).join(',');
  const res = await fetch(`https://api.jup.ag/price/v3?ids=${ids}`, {
    headers: { Accept: 'application/json' },
    next: { revalidate: 0 },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Jupiter Price v3 HTTP ${res.status}`);
  const json = (await res.json()) as Record<string, { usdPrice: number; priceChange24h?: number }>;
  const out: Prices = {};
  for (const sym of SYMBOLS) {
    const row = json[MINTS[sym]];
    if (row) out[sym] = { usd: row.usdPrice, change24h: row.priceChange24h ?? null };
  }
  out['BTC'] = out['WBTC'];
  return out;
}
