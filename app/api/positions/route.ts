// GET /api/positions?wallet=<base58>
// Live read-only fetch: Jupiter Perps REST + Velocity SDK + Jupiter Price v3.
// No private keys, no transactions, no signing. 5s in-memory cache per wallet.
import { NextResponse } from 'next/server';
import { PublicKey } from '@solana/web3.js';
import { fetchJupiter } from '@/lib/jupiter';
import { fetchVelocity } from '@/lib/velocity';
import { fetchPrices } from '@/lib/prices';
import type { PositionsResponse } from '@/lib/types';

export const maxDuration = 60;

const cache = new Map<string, { at: number; data: PositionsResponse }>();

export async function GET(req: Request) {
  const url = new URL(req.url);
  const wallet = (url.searchParams.get('wallet') || '').trim();
  if (!wallet) {
    return NextResponse.json({ error: 'wallet address is required' }, { status: 400 });
  }
  try {
    new PublicKey(wallet);
  } catch {
    return NextResponse.json({ error: 'invalid Solana wallet address' }, { status: 400 });
  }

  const hit = cache.get(wallet);
  if (hit && Date.now() - hit.at < 5000) {
    return NextResponse.json({ ...hit.data, stale: false });
  }

  const fetchedAt = new Date().toISOString();
  const [jupiter, velocity, prices] = await Promise.allSettled([
    fetchJupiter(wallet),
    fetchVelocity(wallet),
    fetchPrices(),
  ]);
  const errors: string[] = [];
  const jup = jupiter.status === 'fulfilled' ? jupiter.value : null;
  const vel = velocity.status === 'fulfilled' ? velocity.value : null;
  if (jupiter.status === 'rejected') errors.push(`Jupiter: ${String(jupiter.reason)}`);
  if (velocity.status === 'rejected') errors.push(`Velocity: ${String(velocity.reason)}`);
  const priceData = prices.status === 'fulfilled' ? prices.value : {};
  if (prices.status === 'rejected') errors.push(`Prices: ${String(prices.reason)}`);

  const data: PositionsResponse = {
    wallet,
    fetchedAt,
    stale: false,
    prices: priceData,
    venues: [
      vel ?? {
        venue: 'Velocity',
        status: 'error',
        positions: [],
        account: null,
        note: 'Data Velocity belum termuat.',
        fetchedAt,
      },
      jup ?? {
        venue: 'Jupiter',
        status: 'error',
        positions: [],
        account: null,
        note: 'Data Jupiter belum termuat.',
        fetchedAt,
      },
    ],
    errors,
  };
  cache.set(wallet, { at: Date.now(), data });
  return NextResponse.json(data);
}
