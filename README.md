# PerpGuard — Know which of your Solana perps positions gets liquidated first

**One health score for ALL your Solana perps positions** — not another trading terminal, but a
guard that tells you, in plain language, which position gets liquidated first, when, and what it
costs you every day you hold it — across venues, in one read-only dashboard.

Built during the Solana **"Perps and Prediction Markets"** hackathon (1–8 Dec 2026).
Main track ($50,000). Judges: Phoenix, World, Solflare.

> **Live demo:** https://perp-guard-eta.vercel.app · **Demo video:** https://perp-guard-eta.vercel.app/demo.mp4

## The problem

Retail perps traders don't lose money because they're wrong about direction — they lose it
because they don't notice the liquidation price creeping closer, or funding quietly eating their
margin. And their positions are scattered across venues that each only show their own.

## What it does

- **Paste any wallet address** (or try the seeded demo portfolio) — no wallet connect, no signing,
  no private keys, no custody. Read-only.
- **Cross-venue positions** (Velocity + Jupiter Perps), sorted most-dangerous-first, with entry /
  mark / liquidation price / leverage / PnL per position.
- **Health Score 0–100 + distance to liquidation** in % AND in $ of price move.
- **Funding/borrow bleed meter** ($/day) + projection of how fast the liquidation price drifts
  toward the mark price if price stays flat.
- **Pre-trade risk calculator** — position size from equity, risk budget and stop distance.
- **De-risk checklist** — for each critical position: add $X collateral → distance becomes Y%,
  cut size 50%, set a stop — with numbers, plus a deep-link to act on the venue.
- **Personal liquidation heatmap** — liquidation clusters from *your own* positions only
  (honestly labelled; never claimed to be global market data).
- **Alerts** in-app (distance <10% / <5%) + optional browser notifications.
- **"How it's calculated"** — every formula and assumption, stated honestly; estimates are
  labelled as estimates.

## Data sources (all live, no mocks in the main path)

| Source | Use |
|---|---|
| Velocity program `vELoC1audYbSYVRXn1vPaV8Axoa9oU6BYmNGZZBDZ1P` via `@velocity-exchange/sdk` 0.26.0 | Positions, account health, liquidation price, funding rate (SDK methods) |
| Jupiter Perps REST `perps-api.jup.ag/v1/positions` | Positions, liquidation price, PnL, borrow fees (authoritative from the API) |
| Jupiter Price API v3 `api.jup.ag/price/v3` | Live SOL/ETH/BTC/USDC/USDT prices |
| Solana RPC `api.mainnet-beta.solana.com` | On-chain account reads |

**Note on Drift:** the old Drift program (`dRiftyHA39…`) has been **paused since 1 Apr 2026** and its
oracles are frozen at that date — it is deliberately NOT used. Velocity is Drift's live successor
and is what the dashboard reads. See `BUILD.md` for the full verification story.

## Run it

```bash
cd app
npm install
npm run dev     # http://localhost:3100
# or production:
npm run build && npm start
```

No API keys, no accounts, no environment variables needed.

## Deploy

```bash
cd app
vercel        # or: vercel --prod
```

`vercel.json` pins the Node.js runtime and `serverExternalPackages` keeps the Velocity SDK
(which bundles native modules) out of the Turbopack bundle. Any Node host works too
(`npm run build && npm start`).

## Project layout

```
.
├── RESEARCH.md            # Hackathon rules, judge-criteria mapping, competitors, wedge
├── DESIGN.md              # Coordinator decisions (stack, venue order, MVP, out of scope)
├── BUILD.md               # What was verified, test wallets, cross-checks, what's missing
├── DEMO-PLAN.md           # 60–90s demo video script
├── SUBMIT-CHECKLIST.md    # Submit steps (Septian owns the repo + the submit click)
└── app/                   # Next.js app (this is what gets deployed / pushed to GitHub)
    ├── app/page.tsx       # Landing (one-sentence wedge) + dashboard
    ├── app/api/positions/route.ts
    ├── lib/               # velocity.ts, jupiter.ts, prices.ts, risk.ts, demo.ts, types.ts
    └── components/Dashboard.tsx
```

## Status & caveats

- Phoenix Perps is **not** integrated yet: the Rise SDK works, but no Phoenix trader with a
  verifiable open position was found in the time available (private beta). Cut deliberately —
  see `BUILD.md`.
- Jupiter's `/v1/positions` response carries no JLP-vs-Beta market-type field; the liquidation
  price shown comes straight from the API, so it is correct per position either way.
- De-risk numbers use a simple isolated-margin model and are labelled "estimated" in the UI.
- Not financial advice.

## License

MIT — see `LICENSE`.
