// Velocity (formerly Drift) — live perps venue via @velocity-exchange/sdk 0.26.0.
// Program: vELoC1audYbSYVRXn1vPaV8Axoa9oU6BYmNGZZBDZ1P (verified on-chain).
// The OLD Drift program dRiftyHA39... is PAUSED since 1 Apr 2026 (oracles
// frozen at that date) and is deliberately NOT used here — see BUILD.md.
//
// Two-phase fetch (keeps RPC cheap and avoids the 429 storm of subscribing
// to all 85 markets): (A) decode the User PDA accounts directly to learn
// which perp/spot markets the wallet actually uses; (B) subscribe a
// VelocityClient to ONLY those markets, then read health / liq price /
// funding from the SDK's own methods. No formula is re-implemented.

import { Connection, PublicKey } from '@solana/web3.js';
import { createRequire } from 'module';
// IMPORTANT: import the SDK's NODE build explicitly. The package's `module`
// field points at the browser build, which throws "AnchorProvider is not
// supported in the browser build" when VelocityClient is constructed — even
// inside a Next.js route handler (Turbopack resolves `module` first).
const require = createRequire(import.meta.url);
// eslint-disable-next-line @typescript-eslint/no-require-imports
const vel = require('@velocity-exchange/sdk/lib/node/index.js') as typeof import('@velocity-exchange/sdk');
import type { Position, VenueResult } from './types';
import { distancePct, distanceUsd, healthFromDistance, statusFromScore } from './risk';

const PROGRAM_ID = new PublicKey('vELoC1audYbSYVRXn1vPaV8Axoa9oU6BYmNGZZBDZ1P');
const RPC_URL = 'https://api.mainnet-beta.solana.com';
const QUOTE = 1e6;
const BASE = 1e9;
const FUNDING_PRECISION = 1e9; // FUNDING_RATE_PRECISION (1e9), per-hour rate

const SYMBOL_BY_INDEX: Record<number, string> = { 0: 'SOL', 1: 'BTC', 2: 'ETH', 3: 'HYPE', 4: 'ZEC' };

function bnToNum(v: unknown): number {
  if (v === null || v === undefined) return NaN;
  if (typeof v === 'number') return v;
  // BN.js instances stringify as decimal via toString()
  return Number((v as { toString(): string }).toString());
}

function withTimeout<T>(p: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    p,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms)),
  ]);
}

export async function fetchVelocity(wallet: string): Promise<VenueResult> {
  const fetchedAt = new Date().toISOString();
  let connection: Connection | null = null;
  let client: unknown = null;
  try {
    const authority = new PublicKey(wallet);
    connection = new Connection(RPC_URL, 'processed');
    const coder = vel.VelocityCore.coder();

    // ---- Phase A: which markets does this wallet use? ----
    const pdas = [0, 1, 2].map((sub) =>
      vel.VelocityCore.pdas.getUserAccountPublicKeySync(PROGRAM_ID, authority, sub),
    );
    const infos = await withTimeout(
      connection.getMultipleAccountsInfo(pdas),
      15000,
      'Velocity user lookup',
    );
    const perpIdx = new Set<number>();
    const spotIdx = new Set<number>([0]); // USDT quote market always needed
    let hasAccount = false;
    for (const info of infos) {
      if (!info) continue;
      hasAccount = true;
      const u = coder.accounts.decode('User', info.data as Buffer) as {
        perp_positions: Array<{ market_index: number; base_asset_amount: unknown; scaled_balance?: unknown }>;
        spot_positions: Array<{ market_index: number; scaled_balance: unknown }>;
      };
      for (const p of u.perp_positions ?? []) {
        if (bnToNum(p.base_asset_amount) !== 0) perpIdx.add(p.market_index);
      }
      for (const s of u.spot_positions ?? []) {
        if (bnToNum(s.scaled_balance) !== 0) spotIdx.add(s.market_index);
      }
    }
    if (!hasAccount) {
      return {
        venue: 'Velocity',
        status: 'empty',
        positions: [],
        account: null,
        note: 'This wallet has never opened a Velocity account (the Drift successor).',
        fetchedAt,
      };
    }
    if (perpIdx.size === 0) {
      return {
        venue: 'Velocity',
        status: 'empty',
        positions: [],
        account: null,
        note: 'Velocity account exists, but there are no open perps positions right now.',
        fetchedAt,
      };
    }

    // ---- Phase B: subscribe only to the markets in use ----
    const perpCfgs = (vel.MainnetPerpMarkets as Array<{ marketIndex: number }>).filter((m) =>
      perpIdx.has(m.marketIndex),
    );
    const spotCfgs = (vel.MainnetSpotMarkets as Array<{ marketIndex: number }>).filter((m) =>
      spotIdx.has(m.marketIndex),
    );
    const { perpMarketIndexes, spotMarketIndexes, oracleInfos } = vel.getMarketsAndOraclesForSubscription(
      'mainnet-beta',
      perpCfgs as never,
      spotCfgs as never,
    );
    const vc = new vel.VelocityClient({
      connection: connection as never,
      wallet: { publicKey: authority } as never,
      programID: PROGRAM_ID,
      env: 'mainnet-beta',
      perpMarketIndexes,
      spotMarketIndexes,
      oracleInfos,
      accountSubscription: {
        type: 'polling',
        accountLoader: new vel.BulkAccountLoader(connection as never, 'processed', 1000),
      },
    }) as {
      subscribe(): Promise<boolean>;
      unsubscribe(): Promise<void>;
      getUserAccountsForAuthority(a: PublicKey): Promise<Array<{ sub_account_id?: number; subAccountId?: number }>>;
      addUser(sub: number): Promise<unknown>;
      getUser(sub: number): {
        getHealth(): number;
        getLeverage(): unknown;
        getUnrealizedPNL(withFunding: boolean, marketIndex?: number): unknown;
        getTotalCollateral(c: string): unknown;
        getMarginRequirement(c: string): unknown;
        getFreeCollateral(c: string): unknown;
        getPerpPosition(mi: number): {
          baseAssetAmount: unknown;
          quoteEntryAmount: unknown;
          quoteAssetAmount: unknown;
        } | null;
        liquidationPrice(mi: number): unknown;
      };
      getOracleDataForPerpMarket(mi: number): { price: unknown; slot: unknown };
      getPerpMarketAccount(mi: number): { lastFundingRate?: unknown; name?: number[] } | null;
    };
    client = vc;
    const ok = await withTimeout(vc.subscribe(), 25000, 'Velocity subscribe');
    if (!ok) throw new Error('Velocity subscribe tidak berhasil (data market tidak lengkap)');

    const users = await vc.getUserAccountsForAuthority(authority);
    const positions: Position[] = [];
    let account: VenueResult['account'] = null;
    for (const acc of users) {
      const sub = acc.sub_account_id ?? acc.subAccountId ?? 0;
      await vc.addUser(sub);
      const user = vc.getUser(sub);
      const health = user.getHealth();
      const lev = bnToNum(user.getLeverage()) / 1e4;
      const totalColl = bnToNum(user.getTotalCollateral('Maintenance')) / QUOTE;
      const marginReq = bnToNum(user.getMarginRequirement('Maintenance')) / QUOTE;
      const freeColl = bnToNum(user.getFreeCollateral('Maintenance')) / QUOTE;
      const unrl = bnToNum(user.getUnrealizedPNL(true)) / QUOTE;
      if (!account) {
        account = {
          venue: 'Velocity',
          health,
          totalCollateralUsd: totalColl,
          marginRequirementUsd: marginReq,
          freeCollateralUsd: freeColl,
          unrealizedPnlUsd: unrl,
          leverage: lev,
        };
      }
      for (const mi of perpMarketIndexes) {
        const pos = user.getPerpPosition(mi);
        if (!pos || bnToNum(pos.baseAssetAmount) === 0) continue;
        const oracle = vc.getOracleDataForPerpMarket(mi);
        const mark = bnToNum(oracle.price) / QUOTE;
        const mkt = vc.getPerpMarketAccount(mi);
        const base = bnToNum(pos.baseAssetAmount) / BASE;
        const entry = bnToNum(pos.quoteEntryAmount) / QUOTE / (base !== 0 ? base : 1);
        const liqRaw = bnToNum(user.liquidationPrice(mi)) / QUOTE;
        const liq = liqRaw > 0 ? liqRaw : null;
        const side = base >= 0 ? 'long' : 'short';
        const notional = Math.abs(base) * mark;
        // Funding: lastFundingRate is per-hour, /1e9. Positive rate = longs pay shorts.
        const ratePerHour = mkt?.lastFundingRate !== undefined ? bnToNum(mkt.lastFundingRate) / FUNDING_PRECISION : null;
        const bleedPerDay =
          ratePerHour === null ? null : (side === 'long' ? ratePerHour : -ratePerHour) * notional * 24;
        const dist = distancePct(side, mark, liq);
        const score = healthFromDistance(dist);
        const sym = SYMBOL_BY_INDEX[mi] ?? `M${mi}`;
        // Per-position unrealized PnL from the SDK (includes funding); fall back to quote diff.
        let pnlUsd = NaN;
        try {
          pnlUsd = bnToNum(user.getUnrealizedPNL(true, mi)) / QUOTE;
        } catch {
          pnlUsd = (bnToNum(pos.quoteAssetAmount) - bnToNum(pos.quoteEntryAmount)) / QUOTE;
        }
        positions.push({
          id: `vel-${wallet.slice(0, 6)}-${sub}-${mi}`,
          venue: 'Velocity',
          rulebook: 'Velocity',
          market: `${sym}-PERP`,
          baseSymbol: sym,
          side,
          sizeBase: base,
          notionalUsd: notional,
          entryPrice: Math.abs(entry),
          markPrice: mark,
          liqPrice: liq,
          leverage: lev,
          collateralUsd: totalColl,
          unrealizedPnlUsd: pnlUsd,
          fundingRatePerHour: ratePerHour,
          accruedFeesUsd: null,
          ageHours: null,
          bleedUsdPerDay: bleedPerDay,
          bleedBasis: 'Last hour funding rate × notional (estimated)',
          distancePct: dist,
          distanceUsd: distanceUsd(side, mark, liq),
          healthScore: score,
          status: statusFromScore(score),
          venueUrl: 'https://app.velocity.exchange',
          estimated: false,
        });
      }
    }
    return { venue: 'Velocity', status: positions.length ? 'ok' : 'empty', positions, account, note: null, fetchedAt };
  } catch (e) {
    return {
      venue: 'Velocity',
      status: 'error',
      positions: [],
      account: null,
      note: `Velocity data failed to load: ${e instanceof Error ? e.message : 'unknown error'}`,
      fetchedAt,
    };
  } finally {
    try {
      await (client as { unsubscribe?: () => Promise<void> } | null)?.unsubscribe?.();
    } catch {
      /* ignore */
    }
  }
}
