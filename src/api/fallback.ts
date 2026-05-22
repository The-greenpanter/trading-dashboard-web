// Hardcoded fallback data — used when the backend is not reachable so the
// dashboard always renders something coherent (matches the latest manual
// report: balance $98.44, WR 35%, 5 active bots).
//
// Numbers are kept as strings to mirror BigDecimal wire format.

import type {
  AlertDto,
  BalanceSummaryDto,
  ConfigChangeDto,
  ConfigDto,
  EquityPointDto,
  Page,
  SystemHealthDto,
  TradeDto,
  WrCellDto,
} from './types';

const SYMBOLS = ['EURUSD', 'GBPUSD', 'AUDUSD', 'USDJPY', 'USDCAD'];

export const FALLBACK_BALANCE: BalanceSummaryDto = {
  asOf: new Date().toISOString(),
  balance: '98.44',
  equity: '98.44',
  floatingPl: '0.00',
  openPositions: 0,
  dailyPnl: '-1.56',
};

function genTrades(): TradeDto[] {
  // 12 representative trades — WR ~35%, mix of WIN/LOSS/OPEN.
  const now = Date.now();
  const rows: TradeDto[] = [];
  const seed = [
    { sym: 'GBPUSD', dir: 'SHORT', pnl: '0.42', res: 'WIN' as const, score: '6' },
    { sym: 'GBPUSD', dir: 'SHORT', pnl: '-0.28', res: 'LOSS' as const, score: '3' },
    { sym: 'EURUSD', dir: 'LONG', pnl: '0.31', res: 'WIN' as const, score: '6' },
    { sym: 'USDJPY', dir: 'SHORT', pnl: '-0.45', res: 'LOSS' as const, score: '3' },
    { sym: 'AUDUSD', dir: 'LONG', pnl: '-0.22', res: 'LOSS' as const, score: '3' },
    { sym: 'USDCAD', dir: 'SHORT', pnl: '0.18', res: 'WIN' as const, score: '5' },
    { sym: 'EURUSD', dir: 'SHORT', pnl: '-0.33', res: 'LOSS' as const, score: '3' },
    { sym: 'GBPUSD', dir: 'LONG', pnl: '-0.51', res: 'LOSS' as const, score: '3' },
    { sym: 'USDJPY', dir: 'LONG', pnl: '0.27', res: 'WIN' as const, score: '6' },
    { sym: 'AUDUSD', dir: 'SHORT', pnl: '-0.19', res: 'LOSS' as const, score: '3' },
    { sym: 'EURUSD', dir: 'LONG', pnl: '-0.30', res: 'LOSS' as const, score: '3' },
    { sym: 'GBPUSD', dir: 'SHORT', pnl: null, res: 'OPEN' as const, score: '6' },
  ];
  seed.forEach((s, i) => {
    const entryTime = new Date(now - (i + 1) * 3_600_000).toISOString();
    const exitTime = s.res === 'OPEN' ? null : new Date(now - (i + 1) * 3_600_000 + 1_200_000).toISOString();
    rows.push({
      id: 1000 + i,
      alertId: 5000 + i,
      brokerTicket: `T${100000 + i}`,
      symbol: s.sym,
      direction: s.dir,
      score: s.score,
      entryTime,
      entryPrice: '1.23450',
      sl: '1.23200',
      tp: '1.23800',
      exitTime,
      exitPrice: s.res === 'OPEN' ? null : '1.23500',
      exitReason: s.res === 'OPEN' ? null : s.res === 'WIN' ? 'TP' : 'SL',
      pips: s.res === 'WIN' ? '12.0' : s.res === 'LOSS' ? '-8.0' : null,
      profitUsd: s.pnl,
      lots: '0.01',
      result: s.res,
    });
  });
  return rows;
}

export function fallbackTradesPage(): Page<TradeDto> {
  const content = genTrades();
  return {
    content,
    totalElements: content.length,
    totalPages: 1,
    number: 0,
    size: content.length,
    first: true,
    last: true,
    empty: false,
  };
}

export function fallbackAlertsPage(): Page<AlertDto> {
  const content: AlertDto[] = SYMBOLS.flatMap((sym, idx) =>
    [0, 1].map((j) => ({
      id: 9000 + idx * 2 + j,
      generatedAt: new Date(Date.now() - (idx * 2 + j) * 1_800_000).toISOString(),
      symbol: sym,
      direction: j === 0 ? 'LONG' : 'SHORT',
      score: j === 0 ? '6' : '3',
      session: ['LONDON', 'NEW_YORK', 'TOKYO', 'SYDNEY', 'LONDON'][idx] || 'UNKNOWN',
      hourUtc: 10 + idx,
      queueStatus: j === 0 ? 'EXECUTED' : 'BLOCKED',
      blockReason: j === 0 ? null : 'COOLDOWN',
      virtualOutcome: j === 0 ? null : 'LOSS',
      virtualPips: j === 0 ? null : '-6.0',
    })),
  );
  return {
    content,
    totalElements: content.length,
    totalPages: 1,
    number: 0,
    size: content.length,
    first: true,
    last: true,
    empty: false,
  };
}

export function fallbackWr(groupBy = 'symbol'): WrCellDto[] {
  if (groupBy.includes('direction')) {
    return SYMBOLS.flatMap((s) => [
      { dims: { symbol: s, direction: 'BUY' }, n: 8, wins: 3, wrPct: 37.5 },
      { dims: { symbol: s, direction: 'SELL' }, n: 7, wins: 2, wrPct: 28.57 },
    ]);
  }
  return SYMBOLS.map((s, i) => ({
    dims: { symbol: s },
    n: 12 + i,
    wins: Math.round((12 + i) * 0.35),
    wrPct: 35 + i * 0.5,
  }));
}

export function fallbackEquityHistory(days = 7): EquityPointDto[] {
  const out: EquityPointDto[] = [];
  const start = 100;
  let bal = start;
  const points = Math.max(2, days * 6);
  for (let i = 0; i < points; i++) {
    bal += (Math.random() - 0.55) * 0.4;
    const ts = new Date(Date.now() - (points - i) * 3_600_000).toISOString();
    out.push({
      ts,
      balance: bal.toFixed(2),
      equity: bal.toFixed(2),
      floatingPl: '0.00',
      drawdown: Math.max(0, ((start - bal) / start) * 100).toFixed(2),
      source: 'fallback',
    });
  }
  // Force last point to match FALLBACK_BALANCE
  if (out.length > 0) {
    out[out.length - 1].balance = '98.44';
    out[out.length - 1].equity = '98.44';
  }
  return out;
}

export const FALLBACK_CONFIG: ConfigDto = {
  snapshotId: 1,
  capturedAt: new Date().toISOString(),
  gitCommit: 'fallback',
  sha256: 'n/a',
  yamlText:
    'symbols:\n  - EURUSD\n  - GBPUSD\n  - AUDUSD\n  - USDJPY\n  - USDCAD\nscoring:\n  min_score: 3\n  confirmed_score: 6\nrisk:\n  max_lots: 0.01\n  daily_dd_pct: 5\n',
  parsed: {
    symbols: ['EURUSD', 'GBPUSD', 'AUDUSD', 'USDJPY', 'USDCAD'],
    scoring: { min_score: 3, confirmed_score: 6 },
    risk: { max_lots: 0.01, daily_dd_pct: 5 },
  },
};

export const FALLBACK_CONFIG_CHANGES: ConfigChangeDto[] = [
  {
    id: 1,
    snapshotId: 1,
    prevSnapshotId: null,
    summary: 'Initial snapshot (fallback)',
    diffText: null,
    changedAt: new Date(Date.now() - 24 * 3600_000).toISOString(),
  },
];

export const FALLBACK_HEALTH: SystemHealthDto = {
  status: 'DEGRADED',
  version: 'fallback',
  uptime: '0d 00h 00m 00s',
  db: { ok: false },
  timestamp: new Date().toISOString(),
};
