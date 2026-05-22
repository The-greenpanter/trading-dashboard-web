// TypeScript mirrors of the Spring Boot DTOs at
// spring-dashboard/api/src/main/java/com/thegreenpanter/trading/dashboard/api/dto
//
// All numeric fields are typed as `string | number` because Spring serialises
// BigDecimal as a JSON string by default (preserves precision). The frontend
// coerces them via `toNum()` only when displaying.

export type Decimal = string | number | null;
export type Iso = string; // OffsetDateTime serialised as ISO-8601

export type TradeResult = 'WIN' | 'LOSS' | 'BE' | 'OPEN' | 'UNKNOWN';
export type Direction = 'BUY' | 'SELL' | 'LONG' | 'SHORT';

export interface TradeDto {
  id: number;
  alertId: number | null;
  brokerTicket: string | null;
  symbol: string;
  direction: Direction | string;
  score: Decimal;
  entryTime: Iso;
  entryPrice: Decimal;
  sl: Decimal;
  tp: Decimal;
  exitTime: Iso | null;
  exitPrice: Decimal;
  exitReason: string | null;
  pips: Decimal;
  profitUsd: Decimal;
  lots: Decimal;
  result: TradeResult;
}

export interface AlertDto {
  id: number;
  generatedAt: Iso;
  symbol: string;
  direction: string;
  score: Decimal;
  session: string | null;
  hourUtc: number | null;
  queueStatus: string | null; // EXECUTED|BLOCKED|TIMEOUT
  blockReason: string | null;
  virtualOutcome: string | null;
  virtualPips: Decimal;
}

export interface WrCellDto {
  dims: Record<string, string>;
  n: number;
  wins: number;
  wrPct: number;
}

export interface EquityPointDto {
  ts: Iso;
  balance: Decimal;
  equity: Decimal;
  floatingPl: Decimal;
  drawdown: Decimal;
  source: string | null;
}

export interface BalanceSummaryDto {
  asOf: Iso;
  balance: Decimal;
  equity: Decimal;
  floatingPl: Decimal;
  openPositions: number;
  dailyPnl: Decimal;
}

export interface ConfigDto {
  snapshotId: number | null;
  capturedAt: Iso | null;
  gitCommit: string | null;
  sha256: string | null;
  yamlText: string | null;
  parsed: Record<string, unknown>;
}

export interface ConfigChangeDto {
  id: number;
  snapshotId: number;
  prevSnapshotId: number | null;
  summary: string | null;
  diffText: string | null;
  changedAt: Iso;
}

export interface SystemHealthDto {
  status: 'UP' | 'DEGRADED' | 'DOWN' | string;
  version: string;
  uptime: string;
  db: { ok: boolean };
  timestamp: Iso;
}

// Spring Data Page<T> envelope
export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number; // current page index, 0-based
  size: number;
  first: boolean;
  last: boolean;
  empty: boolean;
}

// Filter shape used across stores
export interface TradeFilters {
  symbol?: string;
  direction?: string;
  result?: TradeResult;
  from?: string;
  to?: string;
  page?: number;
  size?: number;
}

export interface AlertFilters {
  symbol?: string;
  score?: number;
  queueStatus?: string;
  from?: string;
  to?: string;
  page?: number;
  size?: number;
}

// ---- Helpers --------------------------------------------------------------

export function toNum(v: Decimal | undefined): number {
  if (v === null || v === undefined || v === '') return 0;
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

export function fmtUsd(v: Decimal | undefined, digits = 2): string {
  const n = toNum(v);
  const sign = n > 0 ? '+' : n < 0 ? '-' : '';
  return `${sign}$${Math.abs(n).toFixed(digits)}`;
}

export function fmtPct(v: number | Decimal | undefined, digits = 2): string {
  const n = typeof v === 'number' ? v : toNum(v);
  return `${n.toFixed(digits)}%`;
}
