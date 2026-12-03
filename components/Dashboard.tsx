'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Position, PositionsResponse, VenueResult } from '@/lib/types';
import { demoVenues } from '@/lib/demo';
import {
  accountHealth,
  daysUntilLiqDrift,
  deriskActions,
  fmtPct,
  fmtPrice,
  fmtSignedUsd,
  fmtUsd,
  sortByDanger,
  statusLabel,
  timeAgo,
} from '@/lib/risk';

export const DEFAULT_WALLET = 'EJPzmdVUJMm46b2wvqLJcqn8foCLqsUjd4VyphaSs8ia';

type Mode = 'live' | 'demo';

const STATUS_STYLE: Record<string, string> = {
  healthy: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  watch: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  critical: 'bg-red-500/15 text-red-300 border-red-500/30',
  liquidatable: 'bg-red-600 text-white border-red-600',
};

function HealthBar({ score }: { score: number }) {
  const color = score >= 70 ? 'bg-emerald-400' : score >= 40 ? 'bg-amber-400' : 'bg-red-500';
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 w-20 overflow-hidden rounded-full bg-zinc-700">
        <div className={`h-full ${color}`} style={{ width: `${Math.max(2, Math.min(100, score))}%` }} />
      </div>
      <span className="font-mono text-sm font-bold">{score}</span>
    </div>
  );
}

export default function Dashboard() {
  const [address, setAddress] = useState(DEFAULT_WALLET);
  const [mode, setMode] = useState<Mode>('live');
  const [data, setData] = useState<PositionsResponse | null>(null);
  const [demoData, setDemoData] = useState<VenueResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Position | null>(null);
  const [showHow, setShowHow] = useState(false);
  const [notified, setNotified] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  // Stale-response guards (4s polling race): an in-flight fetch for the old
  // wallet must never overwrite the new wallet's data. `loadSeq` = latest
  // manual load id; `activeWallet` = wallet currently requested/shown.
  const loadSeq = useRef(0);
  const activeWallet = useRef<string | null>(null);

  const load = useCallback(async (wallet: string) => {
    const seq = ++loadSeq.current;
    activeWallet.current = wallet;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/positions?wallet=${encodeURIComponent(wallet)}`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
      // Stale: the wallet was switched (a newer load is running) — drop this response.
      if (seq !== loadSeq.current) return;
      activeWallet.current = (json as PositionsResponse).wallet;
      setData(json as PositionsResponse);
      setMode('live');
      setDemoData(null);
    } catch (e) {
      if (seq !== loadSeq.current) return;
      setError(e instanceof Error ? e.message : 'Failed to load data');
    } finally {
      if (seq === loadSeq.current) setLoading(false);
    }
  }, []);

  const loadDemo = useCallback(() => {
    // Invalidate (ignore) all in-flight live fetches.
    loadSeq.current++;
    activeWallet.current = null;
    setLoading(false);
    setDemoData(demoVenues());
    setMode('demo');
    setData(null);
    setError(null);
    setSelected(null);
  }, []);

  // Poll live data every 4s while a wallet is loaded.
  useEffect(() => {
    if (mode !== 'live' || !data) return;
    timer.current = setInterval(() => {
      fetch(`/api/positions?wallet=${encodeURIComponent(data.wallet)}`)
        .then((r) => r.json())
        .then((j) => {
          // Stale: response for the old wallet (user already switched) — drop it.
          if ((j as PositionsResponse).wallet !== activeWallet.current) return;
          setData(j as PositionsResponse);
        })
        .catch(() => undefined);
    }, 4000);
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, [mode, data?.wallet]);

  const venues: VenueResult[] = useMemo(
    () => (mode === 'demo' ? demoData ?? [] : data?.venues ?? []),
    [mode, demoData, data],
  );
  const positions = useMemo(() => venues.flatMap((v) => v.positions).sort(sortByDanger), [venues]);
  const totalNotional = positions.reduce((s, p) => s + p.notionalUsd, 0);
  const totalPnl = positions.reduce((s, p) => s + p.unrealizedPnlUsd, 0);
  const totalBleed = positions.reduce((s, p) => s + (p.bleedUsdPerDay ?? 0), 0);
  const worst = positions[0] ?? null;
  const accHealth = accountHealth(positions);
  const fetchedAt = mode === 'demo' ? demoData?.[0]?.fetchedAt : data?.fetchedAt;
  const dangers = positions.filter((p) => (p.distancePct ?? 100) < 10);
  const criticals = positions.filter((p) => (p.distancePct ?? 100) < 5);

  // In-app alert + optional browser notification when a position enters the danger zone.
  useEffect(() => {
    if (criticals.length > 0 && !notified && typeof window !== 'undefined' && 'Notification' in window) {
      setNotified(true);
      if (Notification.permission === 'granted') {
        new Notification('PerpGuard: position close to liquidation!', {
          body: `${criticals[0].market} ${criticals[0].venue} — liquidation distance ${fmtPct(criticals[0].distancePct)}`,
        });
      }
    }
    if (criticals.length === 0) setNotified(false);
  }, [criticals.length]);

  const askNotify = () => {
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-3 pb-16 sm:px-6">
      {/* ---- Address bar ---- */}
      <section className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
        <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Wallet address (read-only — no connect, no signing)
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input
            value={address}
            onChange={(e) => setAddress(e.target.value.trim())}
            placeholder="Paste a Solana address / .SOL"
            spellCheck={false}
            className="min-w-0 flex-1 rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none sm:text-sm"
          />
          <div className="flex gap-2">
            <button
              onClick={() => load(address)}
              disabled={loading || address.length < 32}
              className="flex-1 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-emerald-950 hover:bg-emerald-400 disabled:opacity-40 sm:flex-none"
            >
              {loading ? 'Loading…' : 'Check Risk'}
            </button>
            <button
              onClick={loadDemo}
              className="flex-1 rounded-xl border border-amber-500/50 bg-amber-500/10 px-4 py-2.5 text-sm font-bold text-amber-300 hover:bg-amber-500/20 sm:flex-none"
            >
              Try demo portfolio
            </button>
          </div>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-zinc-500">
          Prefilled with the product owner&apos;s wallet. PerpGuard only reads public on-chain data — it never asks
          for a private key / seed phrase and cannot move funds.
        </p>
        {mode === 'demo' && (
          <p className="mt-2 inline-block rounded-lg border border-amber-500/40 bg-amber-500/10 px-2 py-1 text-xs font-bold text-amber-300">
            DEMO — sample data (not live positions)
          </p>
        )}
      </section>

      {error && (
        <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300">
          Failed to load: {error}. Try again — stale data is never shown as fresh data.
        </div>
      )}

      {/* ---- Venue status / empty state ---- */}
      {mode === 'live' && data && positions.length === 0 && (
        <section className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 text-center">
          <p className="text-lg font-bold">No open perps positions</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-zinc-400">
            This wallet has no open positions on Velocity or Jupiter Perps right now. That&apos;s good news — nothing
            can get liquidated. Try the <button className="font-bold text-amber-300 underline" onClick={loadDemo}>demo portfolio</button> to
            see what the dashboard looks like with positions.
          </p>
          <ul className="mx-auto mt-4 max-w-md space-y-1 text-left text-xs text-zinc-500">
            {venues.map((v) => (
              <li key={v.venue} className="flex justify-between gap-2 border-b border-zinc-800 pb-1">
                <span>{v.venue}</span>
                <span className={v.status === 'error' ? 'text-red-400' : 'text-zinc-400'}>
                  {v.status === 'error' ? `not loaded — ${v.note ?? ''}` : v.note ?? v.status}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {positions.length > 0 && (
        <>
          {/* ---- Alerts ---- */}
          {dangers.length > 0 && (
            <section
              className={`mt-4 rounded-2xl border p-4 ${
                criticals.length > 0 ? 'border-red-500/50 bg-red-500/10' : 'border-amber-500/50 bg-amber-500/10'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-bold">
                  {criticals.length > 0 ? '🚨 ' : '⚠️ '}
                  {criticals.length > 0
                    ? `${criticals.length} ${criticals.length === 1 ? 'position' : 'positions'} within 5% of liquidation`
                    : `${dangers.length} ${dangers.length === 1 ? 'position' : 'positions'} within 10% of liquidation`}
                </p>
                <button onClick={askNotify} className="rounded-lg border border-zinc-600 px-2 py-1 text-xs text-zinc-300">
                  Enable browser notifications
                </button>
              </div>
              <ul className="mt-2 space-y-1 text-sm">
                {dangers.map((p) => (
                  <li key={p.id}>
                    <button className="text-left underline decoration-dotted" onClick={() => setSelected(p)}>
                      {p.market} · {p.venue} {p.side} — distance {fmtPct(p.distancePct)} (
                      {p.side === 'long' ? 'price down' : 'price up'} {fmtUsd(p.distanceUsd)} more → liquidation)
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* ---- Summary ---- */}
          <section className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
              <p className="text-xs uppercase tracking-wider text-zinc-400">Worst health</p>
              <p className="mt-1 text-3xl font-black">{accHealth ?? '—'}</p>
              <p className="text-xs text-zinc-500">
                {worst ? `${worst.market} · ${worst.venue}` : '—'} ·{' '}
                {accHealth !== null ? statusLabel(worst?.status ?? 'healthy') : ''}
              </p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
              <p className="text-xs uppercase tracking-wider text-zinc-400">Total notional</p>
              <p className="mt-1 text-3xl font-black">{fmtUsd(totalNotional)}</p>
              <p className="text-xs text-zinc-500">{positions.length} {positions.length === 1 ? 'position' : 'positions'} · 2 venues</p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
              <p className="text-xs uppercase tracking-wider text-zinc-400">Unrealized PnL</p>
              <p className={`mt-1 text-3xl font-black ${totalPnl >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {fmtSignedUsd(totalPnl)}
              </p>
              <p className="text-xs text-zinc-500">across all open positions</p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
              <p className="text-xs uppercase tracking-wider text-zinc-400">Funding / borrow bleed</p>
              <p className="mt-1 text-3xl font-black text-amber-300">{fmtUsd(totalBleed)}/day</p>
              <p className="text-xs text-zinc-500">silent daily cost (estimated)</p>
            </div>
          </section>

          <p className="mt-3 text-xs text-zinc-500">
            Data updated {fetchedAt ? timeAgo(fetchedAt) : '—'} · auto-refresh every ~4 sec · Prices:{' '}
            {data?.prices?.SOL ? `SOL $${fmtPrice(data.prices.SOL.usd)}` : mode === 'demo' ? 'SOL $63.45 (sample)' : '—'} ·{' '}
            <button className="underline" onClick={() => setShowHow(!showHow)}>
              How it&apos;s calculated
            </button>
          </p>

          {/* ---- Positions table ---- */}
          <section className="mt-4 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/70">
            <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
              <h2 className="font-bold">Positions — most dangerous first</h2>
              <span className="text-xs text-zinc-500">click a row for de-risk actions</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead>
                  <tr className="border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-400">
                    <th className="px-4 py-2">Position</th>
                    <th className="px-3 py-2">Size / Entry</th>
                    <th className="px-3 py-2">Mark / Liq</th>
                    <th className="px-3 py-2">Liquidation distance</th>
                    <th className="px-3 py-2">Health</th>
                    <th className="px-3 py-2">PnL</th>
                    <th className="px-3 py-2">Bleed/day</th>
                  </tr>
                </thead>
                <tbody>
                  {positions.map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => setSelected(p)}
                      className={`cursor-pointer border-b border-zinc-800/60 hover:bg-zinc-800/50 ${
                        selected?.id === p.id ? 'bg-zinc-800/70' : ''
                      }`}
                    >
                      <td className="px-4 py-3">
                        <span className={`mr-1 rounded border px-1.5 py-0.5 text-[11px] font-bold ${STATUS_STYLE[p.status]}`}>
                          {statusLabel(p.status)}
                        </span>
                        <span className="font-bold">{p.market}</span>{' '}
                        <span className={p.side === 'long' ? 'text-emerald-400' : 'text-red-400'}>{p.side}</span>
                        <span className="block text-xs text-zinc-500">
                          {p.venue} · {p.rulebook} · {p.leverage.toFixed(1)}x
                        </span>
                      </td>
                      <td className="px-3 py-3 font-mono text-xs">
                        {Math.abs(p.sizeBase).toLocaleString('en-US', { maximumFractionDigits: 2 })} {p.baseSymbol}
                        <span className="block text-zinc-500">${fmtPrice(p.entryPrice)}</span>
                      </td>
                      <td className="px-3 py-3 font-mono text-xs">
                        ${fmtPrice(p.markPrice)}
                        <span className="block text-red-300/90">liq ${p.liqPrice ? fmtPrice(p.liqPrice) : '—'}</span>
                      </td>
                      <td className="px-3 py-3">
                        <span className="font-bold">{fmtPct(p.distancePct)}</span>
                        <span className="block text-xs text-zinc-500">
                          {p.side === 'long' ? '↓' : '↑'} {fmtUsd(p.distanceUsd)} to go
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <HealthBar score={p.healthScore} />
                      </td>
                      <td className={`px-3 py-3 font-mono ${p.unrealizedPnlUsd >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {fmtSignedUsd(p.unrealizedPnlUsd)}
                      </td>
                      <td className="px-3 py-3 font-mono text-amber-300">
                        {p.bleedUsdPerDay !== null ? `${fmtUsd(p.bleedUsdPerDay)}/day` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* ---- De-risk checklist ---- */}
          {selected && (
            <section className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-bold">
                  De-risk: {selected.market} · {selected.venue} {selected.side} {Math.abs(selected.sizeBase)}{' '}
                  {selected.baseSymbol}
                </h2>
                <button onClick={() => setSelected(null)} className="text-zinc-400 hover:text-zinc-100">
                  ✕
                </button>
              </div>
              <p className="mt-1 text-sm text-zinc-400">
                Liquidation price ${selected.liqPrice ? fmtPrice(selected.liqPrice) : '—'} — distance{' '}
                {fmtPct(selected.distancePct)} ({fmtUsd(selected.distanceUsd)}). The three actions below use a simple
                margin model and are labelled <em>estimated</em> — execution stays on the venue.
              </p>
              <ul className="mt-3 space-y-2">
                {deriskActions(selected).map((a) => (
                  <li key={a.kind} className="rounded-xl border border-zinc-700 bg-zinc-950 p-3">
                    <p className="text-sm font-bold">{a.title}</p>
                    <p className="text-xs text-zinc-400">{a.detail}</p>
                  </li>
                ))}
              </ul>
              <a
                href={selected.venueUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-block rounded-xl bg-emerald-500 px-4 py-2 text-sm font-bold text-emerald-950 hover:bg-emerald-400"
              >
                Open on {selected.venue} →
              </a>
            </section>
          )}

          {/* ---- Bleed + drift ---- */}
          <section className="mt-4 grid gap-3 lg:grid-cols-2">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
              <h2 className="font-bold">Funding / borrow bleed</h2>
              <p className="mt-1 text-sm text-zinc-400">
                The cost that eats your margin even when the price doesn&apos;t move. Total {fmtUsd(totalBleed)}/day
                across all positions.
              </p>
              <ul className="mt-3 space-y-2 text-sm">
                {positions.map((p) => (
                  <li key={p.id} className="flex justify-between gap-2 border-b border-zinc-800/60 pb-2">
                    <span>
                      {p.market} · {p.venue}
                      <span className="block text-xs text-zinc-500">{p.bleedBasis ?? '—'}</span>
                    </span>
                    <span className="font-mono text-amber-300">
                      {p.bleedUsdPerDay !== null ? `${p.bleedUsdPerDay >= 0 ? '-' : '+'}${fmtUsd(Math.abs(p.bleedUsdPerDay))}/day` : '—'}
                    </span>
                  </li>
                ))}
              </ul>
              {(() => {
                const vel = venues.find((v) => v.venue === 'Velocity');
                const days = daysUntilLiqDrift(vel?.account?.freeCollateralUsd ?? null, totalBleed);
                return days !== null ? (
                  <p className="mt-3 text-sm text-amber-200">
                    If the price stays flat and the bleed continues, Velocity free collateral runs out in ~
                    {days.toFixed(1)} days — the liquidation price creeps closer every hour. (Estimated.)
                  </p>
                ) : null;
              })()}
            </div>

            {/* ---- Personal liquidation heatmap ---- */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
              <h2 className="font-bold">Liquidation heatmap — this wallet&apos;s positions</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Not global market data: these are liquidation-price clusters from this wallet&apos;s own positions. How
                much $ in positions gets liquidated if the price moves:
              </p>
              <div className="mt-3 space-y-2">
                {(['SOL', 'ETH', 'BTC'] as const).map((sym) => {
                  const rows = positions.filter((p) => p.baseSymbol === sym || (sym === 'BTC' && p.baseSymbol === 'WBTC'));
                  if (rows.length === 0) return null;
                  const mark = rows[0].markPrice;
                  return (
                    <div key={sym}>
                      <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                        {sym} · mark ${fmtPrice(mark)}
                      </p>
                      {[
                        { label: '±1%', pct: 1 },
                        { label: '±2%', pct: 2 },
                        { label: '±5%', pct: 5 },
                        { label: '±10%', pct: 10 },
                      ].map((b) => {
                        const hit = rows.filter((p) => (p.distancePct ?? 999) <= b.pct);
                        const usd = hit.reduce((s, p) => s + p.notionalUsd, 0);
                        const total = rows.reduce((s, p) => s + p.notionalUsd, 0);
                        const w = total > 0 ? Math.min(100, (usd / total) * 100) : 0;
                        return (
                          <div key={b.label} className="mt-1 flex items-center gap-2 text-xs">
                            <span className="w-10 font-mono text-zinc-400">{b.label}</span>
                            <div className="h-3 flex-1 overflow-hidden rounded bg-zinc-800">
                              <div className="h-full bg-red-500/80" style={{ width: `${w}%` }} />
                            </div>
                            <span className="w-20 text-right font-mono">{usd > 0 ? fmtUsd(usd) : '—'}</span>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ---- Calculator ---- */}
          <Calculator />

          {/* ---- Venue status ---- */}
          <section className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 text-xs text-zinc-400">
            <h2 className="font-bold text-zinc-200">Venue status & data sources</h2>
            <ul className="mt-2 space-y-1">
              {venues.map((v) => (
                <li key={v.venue} className="flex justify-between gap-2">
                  <span>{v.venue}</span>
                  <span className={v.status === 'error' ? 'text-red-400' : ''}>
                    {v.status === 'ok'
                      ? `${v.positions.length} ${v.positions.length === 1 ? 'position' : 'positions'} · ${v.note ?? 'live'}`
                      : v.status === 'empty'
                        ? v.note ?? 'empty'
                        : `not loaded — ${v.note ?? ''}`}
                  </span>
                </li>
              ))}
              <li className="flex justify-between gap-2">
                <span>Live prices</span>
                <span>Jupiter Price API v3 (SOL ${data?.prices?.SOL ? fmtPrice(data.prices.SOL.usd) : '—'})</span>
              </li>
              <li className="flex justify-between gap-2">
                <span>Drift (old program)</span>
                <span className="text-amber-300">Not used — program paused since Apr 1, 2026, oracle frozen</span>
              </li>
              <li className="flex justify-between gap-2">
                <span>Jupiter Beta (GUM)</span>
                <span className="text-amber-300">
                  Not supported yet — Beta markets (SPCX, HYPE, ZEC, SNDK, SKHYNIX, JUP) are not shown: Jupiter does
                  not provide a public API for positions in those markets
                </span>
              </li>
            </ul>
          </section>

          {/* ---- How it's calculated ---- */}
          {showHow && <HowCalculated onClose={() => setShowHow(false)} />}
        </>
      )}

      {!showHow && positions.length > 0 && (
        <button
          onClick={() => setShowHow(true)}
          className="mt-4 rounded-xl border border-zinc-700 px-4 py-2 text-sm text-zinc-300 hover:bg-zinc-800"
        >
          How it&apos;s calculated — formulas & model assumptions
        </button>
      )}
      {showHow && positions.length === 0 && <HowCalculated onClose={() => setShowHow(false)} />}
    </div>
  );
}

function Calculator() {
  const [equity, setEquity] = useState(1000);
  const [riskPct, setRiskPct] = useState(1);
  const [stopPct, setStopPct] = useState(5);
  const [entry, setEntry] = useState(63.45);
  const [feePct, setFeePct] = useState(0.2);
  const riskUsd = (equity * riskPct) / 100;
  const stopMove = entry * (stopPct / 100);
  const size = stopMove > 0 ? riskUsd / stopMove : 0;
  const notional = size * entry;
  const fee = (notional * feePct) / 100;
  const lossAtStop = riskUsd + fee;
  const margin = notional > 0 ? Math.min(equity, notional / 10) : 0;
  return (
    <section className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
      <h2 className="font-bold">Pre-trade risk calculator</h2>
      <p className="mt-1 text-sm text-zinc-400">
        How large a position is safe to open, from your risk budget — not from gut feeling.
      </p>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { label: 'Equity ($)', value: equity, set: setEquity },
          { label: 'Risk/trade (%)', value: riskPct, set: setRiskPct },
          { label: 'Stop distance (%)', value: stopPct, set: setStopPct },
          { label: 'Entry price ($)', value: entry, set: setEntry },
          { label: 'Fee + slippage (%)', value: feePct, set: setFeePct },
        ].map((f) => (
          <label key={f.label} className="text-xs text-zinc-400">
            {f.label}
            <input
              type="number"
              value={f.value}
              min={0}
              step="any"
              onChange={(e) => f.set(parseFloat(e.target.value) || 0)}
              className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-2 font-mono text-sm text-zinc-100 focus:border-emerald-500 focus:outline-none"
            />
          </label>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <div className="rounded-xl bg-zinc-950 p-3">
          <p className="text-xs text-zinc-500">Max size</p>
          <p className="font-mono text-lg font-bold">{size.toFixed(2)} token</p>
        </div>
        <div className="rounded-xl bg-zinc-950 p-3">
          <p className="text-xs text-zinc-500">Notional</p>
          <p className="font-mono text-lg font-bold">{fmtUsd(notional)}</p>
        </div>
        <div className="rounded-xl bg-zinc-950 p-3">
          <p className="text-xs text-zinc-500">Margin (10x)</p>
          <p className="font-mono text-lg font-bold">{fmtUsd(margin)}</p>
        </div>
        <div className="rounded-xl bg-zinc-950 p-3">
          <p className="text-xs text-zinc-500">Loss if stopped out</p>
          <p className="font-mono text-lg font-bold text-red-400">-{fmtUsd(lossAtStop)}</p>
        </div>
      </div>
      <p className="mt-2 text-xs text-zinc-500">
        Risk {fmtUsd(riskUsd)} + fees/slippage ~{fmtUsd(fee)}. Not financial advice — recalculate before opening a
        position.
      </p>
    </section>
  );
}

function HowCalculated({ onClose }: { onClose: () => void }) {
  return (
    <section className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4 text-sm leading-relaxed text-zinc-300">
      <div className="flex items-start justify-between gap-2">
        <h2 className="font-bold text-zinc-100">How it&apos;s calculated — formulas & assumptions (honest)</h2>
        <button onClick={onClose} className="text-zinc-400 hover:text-zinc-100">
          ✕
        </button>
      </div>
      <ul className="mt-2 list-disc space-y-2 pl-5">
        <li>
          <b>Velocity:</b> positions, account health (0–100), liquidation price, and funding rate are read from the
          Velocity program via <code>@velocity-exchange/sdk</code> — the SDK&apos;s own methods (<code>getHealth</code>
          , <code>liquidationPrice</code>, <code>getUnrealizedPNL</code>). We don&apos;t re-implement Velocity&apos;s
          margin math. Mark price = Velocity oracle (verified live, &lt;0.5% off Jupiter Price v3).
        </li>
        <li>
          <b>Jupiter Perps:</b> liquidation price, entry, mark, leverage, and PnL come straight from the{' '}
          <code>perps-api.jup.ag/v1/positions</code> response — authoritative numbers from the API, not from our
          formulas.
        </li>
        <li>
          <b>Position health score (0–100):</b> from liquidation distance: score = 100 × (1 − 5/(distance% + 5)).
          Distance 1% → 17, 5% → 50, 10% → 67, 20% → 80. Status: ≥70 Healthy, 40–70 Watch, &lt;40 Critical, ≤0
          Liquidatable. This is our display score, not the venue&apos;s score.
        </li>
        <li>
          <b>Bleed:</b> Jupiter = accumulated borrow fees ÷ position age (average $/day). Velocity = last hour&apos;s
          funding rate × notional × 24 (estimated; funding changes every hour).
        </li>
        <li>
          <b>De-risk checklist:</b> simple margin model (isolated) — adding collateral moves the liquidation price
          by collateral ÷ position size; cutting size by 50% ≈ 2x distance. Labelled <em>estimated</em>; execution
          stays on the venue via deep link.
        </li>
        <li>
          <b>Heatmap:</b> only from this wallet&apos;s positions — not global market data, not an exchange model.
        </li>
        <li>
          <b>Drift (old program) is not used:</b> the <code>dRiftyHA39…</code> program was paused on Apr 1, 2026 and
          its oracle is frozen at that day&apos;s price. Showing it as live data would be misleading — so this venue
          is deliberately not loaded.
        </li>
      </ul>
    </section>
  );
}
