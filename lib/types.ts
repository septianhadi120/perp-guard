// PerpGuard — shared types. All money values in USD, prices in USD,
// sizes in base tokens, unless noted otherwise.

export type Venue = 'Velocity' | 'Jupiter' | 'Phoenix' | 'Drift';
export type Side = 'long' | 'short';
export type Rulebook = 'Velocity' | 'Jupiter JLP' | 'Jupiter Beta' | 'Phoenix' | 'Drift (paused)';
export type HealthStatus = 'healthy' | 'watch' | 'critical' | 'liquidatable';

export interface Position {
  id: string;
  venue: Venue;
  rulebook: Rulebook;
  market: string; // e.g. "SOL-PERP"
  baseSymbol: string; // e.g. "SOL"
  side: Side;
  /** signed size in base tokens (negative = short) */
  sizeBase: number;
  /** notional USD value of the position */
  notionalUsd: number;
  entryPrice: number;
  markPrice: number;
  /** liquidation price from the venue (authoritative where provided). null = none / cannot be liquidated this way */
  liqPrice: number | null;
  leverage: number;
  /** collateral backing this position, USD (cross-margin: account collateral) */
  collateralUsd: number;
  unrealizedPnlUsd: number;
  /** funding/borrow rate per hour as a fraction (e.g. 0.002 = 0.2%/hr). null = unknown */
  fundingRatePerHour: number | null;
  /** accumulated funding/borrow fees paid so far, USD (Jupiter) */
  accruedFeesUsd: number | null;
  /** age of the position in hours (Jupiter). null = unknown */
  ageHours: number | null;
  /** bleed: estimated cost of holding, USD/day. null = cannot estimate */
  bleedUsdPerDay: number | null;
  /** how bleed was derived, shown in UI */
  bleedBasis: string | null;
  /** distance to liquidation, % of mark price (positive = safe). null if no liq price */
  distancePct: number | null;
  /** distance to liquidation in $ of price move */
  distanceUsd: number | null;
  /** 0-100 health score for THIS position (distance-based, see lib/risk.ts) */
  healthScore: number;
  status: HealthStatus;
  /** deep link to manage the position on its venue */
  venueUrl: string;
  /** free-form note for the UI, e.g. data caveats */
  note?: string;
  /** true when a number in this row is an estimate, not venue-provided */
  estimated?: boolean;
}

export interface AccountSummary {
  venue: Venue;
  /** account-level health 0-100 from the venue SDK (Velocity). null when the venue has no account health */
  health: number | null;
  totalCollateralUsd: number | null;
  marginRequirementUsd: number | null;
  freeCollateralUsd: number | null;
  unrealizedPnlUsd: number | null;
  leverage: number | null;
}

export interface VenueResult {
  venue: Venue;
  /** 'ok' | 'empty' (wallet has no account/positions here) | 'error' (venue could not be loaded) | 'unavailable' (venue known-down, not attempted) */
  status: 'ok' | 'empty' | 'error' | 'unavailable';
  positions: Position[];
  account: AccountSummary | null;
  /** honest human-readable note, e.g. why a venue is empty or failed */
  note: string | null;
  fetchedAt: string;
}

export interface Prices {
  [symbol: string]: { usd: number; change24h: number | null };
}

export interface PositionsResponse {
  wallet: string;
  fetchedAt: string;
  /** seconds since fetch at response time */
  stale: boolean;
  prices: Prices;
  venues: VenueResult[];
  errors: string[];
}
