import { safeGet } from './client';
import type { Page, TradeDto, TradeFilters } from './types';

function clean(f: TradeFilters): Record<string, unknown> {
  const o: Record<string, unknown> = {};
  if (f.symbol) o.symbol = f.symbol;
  if (f.direction) o.direction = f.direction;
  if (f.result) o.result = f.result;
  if (f.from) o.from = f.from;
  if (f.to) o.to = f.to;
  if (typeof f.page === 'number') o.page = f.page;
  if (typeof f.size === 'number') o.size = f.size;
  return o;
}

export function listTrades(filters: TradeFilters = {}): Promise<Page<TradeDto> | null> {
  return safeGet<Page<TradeDto>>('/api/trades', clean(filters));
}

export function getTrade(id: number): Promise<TradeDto | null> {
  return safeGet<TradeDto>(`/api/trades/${id}`);
}
